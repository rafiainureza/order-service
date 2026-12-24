import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class ProductClientService {
  private readonly logger = new Logger(ProductClientService.name);
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl =
      this.configService.get<string>('PRODUCT_SERVICE_URL') ||
      'http://localhost:3002';
  }

  async findProductById(productId: number) {
    const url = `${this.baseUrl}/products/${productId}`;
    this.logger.log(`Memanggil Product Service: GET ${url}`);
    try {
      const response = await firstValueFrom(this.httpService.get(url));
      this.logger.log(`Response ${response.status} dari Product Service`);
      return response.data?.data ?? response.data;
    } catch (error) {
      const err = error as AxiosError;
      this.logger.error(`GET gagal: ${err.response?.status ?? err.code}`);
      if (err.response?.status === 404) {
        return null;
      }
      this.handleError(err);
    }
  }

  async updateStock(productId: number, stock: number) {
    const url = `${this.baseUrl}/products/${productId}`;
    this.logger.log(`Memanggil Product Service: PUT ${url} stock=${stock}`);
    try {
      const response = await firstValueFrom(
        this.httpService.put(url, { stock }),
      );
      this.logger.log(`Response ${response.status} dari Product Service`);
    } catch (error) {
      const err = error as AxiosError;
      this.logger.error(`PUT gagal: ${err.response?.status ?? err.code}`);
      this.handleError(err);
    }
  }

  private handleError(err: AxiosError): never {
    if (err.code === 'ECONNREFUSED') {
      throw new ServiceUnavailableException(
        'Product Service sedang tidak tersedia',
      );
    }
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      throw new GatewayTimeoutException('Product Service timeout');
    }
    throw new BadGatewayException('Gagal terhubung ke Product Service');
  }
}