import { Injectable, NotFoundException, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrderService {
  private readonly PRODUCT_SERVICE_URL = 'http://localhost:3001/products';

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    private httpService: HttpService,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    // Validate products and fetch product details
    const orderItems: OrderItem[] = [];
    let totalAmount = 0;

    for (const itemDto of createOrderDto.items) {
      try {
        // Fetch product from Product Service
        const productResponse = await firstValueFrom(
          this.httpService.get(`${this.PRODUCT_SERVICE_URL}/${itemDto.productId}`)
        );
        const product = productResponse.data;

        // Check stock availability
        if (product.stock < itemDto.quantity) {
          throw new HttpException(
            `Insufficient stock for product ${product.name}. Available: ${product.stock}, Requested: ${itemDto.quantity}`,
            HttpStatus.BAD_REQUEST,
          );
        }

        // Update stock in Product Service
        await firstValueFrom(
          this.httpService.patch(`${this.PRODUCT_SERVICE_URL}/${itemDto.productId}`, {
            stock: product.stock - itemDto.quantity,
          })
        );

        const itemTotal = product.price * itemDto.quantity;
        totalAmount += itemTotal;

        const orderItem = this.orderItemRepository.create({
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: itemDto.quantity,
          total: itemTotal,
        });

        orderItems.push(orderItem);
      } catch (error) {
        if (error.response?.status === 404) {
          throw new NotFoundException(`Product with ID ${itemDto.productId} not found`);
        }
        throw error;
      }
    }

    // Create order
    const order = this.orderRepository.create({
      customerName: createOrderDto.customerName,
      customerEmail: createOrderDto.customerEmail,
      totalAmount,
      items: orderItems,
    });

    return await this.orderRepository.save(order);
  }

  async findAll(): Promise<Order[]> {
    return await this.orderRepository.find({
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);
    return await this.orderRepository.save(order);
  }

  async remove(id: number): Promise<void> {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
  }

  async getOrdersWithProducts(): Promise<any[]> {
    const orders = await this.findAll();
    return orders.map((order) => ({
      id: order.id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        total: item.total,
      })),
    }));
  }
}

