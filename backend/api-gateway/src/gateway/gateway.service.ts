import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GatewayService {
  private readonly PRODUCT_SERVICE_URL = 'http://localhost:3001';
  private readonly ORDER_SERVICE_URL = 'http://localhost:3002';

  constructor(private httpService: HttpService) {}

  // Product Service Proxies
  async getProducts() {
    const response = await firstValueFrom(
      this.httpService.get(`${this.PRODUCT_SERVICE_URL}/products`)
    );
    return response.data;
  }

  async getProduct(id: number) {
    const response = await firstValueFrom(
      this.httpService.get(`${this.PRODUCT_SERVICE_URL}/products/${id}`)
    );
    return response.data;
  }

  async createProduct(data: any) {
    const response = await firstValueFrom(
      this.httpService.post(`${this.PRODUCT_SERVICE_URL}/products`, data)
    );
    return response.data;
  }

  async deleteProduct(id: number) {
    const response = await firstValueFrom(
      this.httpService.delete(`${this.PRODUCT_SERVICE_URL}/products/${id}`)
    );
    return response.data;
  }

  // Order Service Proxies
  async getOrders() {
    const response = await firstValueFrom(
      this.httpService.get(`${this.ORDER_SERVICE_URL}/orders`)
    );
    return response.data;
  }

  async getOrdersWithProducts() {
    const response = await firstValueFrom(
      this.httpService.get(`${this.ORDER_SERVICE_URL}/orders/with-products`)
    );
    return response.data;
  }

  async getOrder(id: number) {
    const response = await firstValueFrom(
      this.httpService.get(`${this.ORDER_SERVICE_URL}/orders/${id}`)
    );
    return response.data;
  }

  async createOrder(data: any) {
    const response = await firstValueFrom(
      this.httpService.post(`${this.ORDER_SERVICE_URL}/orders`, data)
    );
    return response.data;
  }

  async deleteOrder(id: number) {
    const response = await firstValueFrom(
      this.httpService.delete(`${this.ORDER_SERVICE_URL}/orders/${id}`)
    );
    return response.data;
  }
}

