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
export class UserClientService {
  private readonly logger = new Logger(UserClientService.name);
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl =
      this.configService.get<string>('USER_SERVICE_URL') ||
      'http://localhost:3001';
  }

  async findUserById(userId: number) {
    const url = `${this.baseUrl}/users/${userId}`;
    this.logger.log(`Memanggil User Service: GET ${url}`);
    try {
      const response = await firstValueFrom(this.httpService.get(url));
      this.logger.log(`Response ${response.status} dari User Service`);
      return response.data?.data ?? response.data;
    } catch (error) {
      const err = error as AxiosError;
      this.logger.error(
        `User Service gagal: ${err.response?.status ?? err.code}`,
      );
      if (err.response?.status === 404) {
        return null;
      }
      if (err.code === 'ECONNREFUSED') {
        throw new ServiceUnavailableException(
          'User Service sedang tidak tersedia',
        );
      }
      if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
        throw new GatewayTimeoutException('User Service timeout');
      }
      throw new BadGatewayException('Gagal terhubung ke User Service');
    }
  }
}