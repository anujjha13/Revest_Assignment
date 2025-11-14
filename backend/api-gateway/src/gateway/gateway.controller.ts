import { Controller, Get, Post, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { GatewayService } from './gateway.service';

@Controller('api')
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  // Product routes
  @Get('products')
  getProducts() {
    return this.gatewayService.getProducts();
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.gatewayService.getProduct(+id);
  }

  @Post('products')
  createProduct(@Body() data: any) {
    return this.gatewayService.createProduct(data);
  }

  @Delete('products/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProduct(@Param('id') id: string) {
    return this.gatewayService.deleteProduct(+id);
  }

  // Order routes
  @Get('orders')
  getOrders() {
    return this.gatewayService.getOrders();
  }

  @Get('orders/with-products')
  getOrdersWithProducts() {
    return this.gatewayService.getOrdersWithProducts();
  }

  @Get('orders/:id')
  getOrder(@Param('id') id: string) {
    return this.gatewayService.getOrder(+id);
  }

  @Post('orders')
  createOrder(@Body() data: any) {
    return this.gatewayService.createOrder(data);
  }

  @Delete('orders/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteOrder(@Param('id') id: string) {
    return this.gatewayService.deleteOrder(+id);
  }
}

