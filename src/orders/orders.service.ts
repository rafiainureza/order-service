import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UserClientService } from '../clients/user-client/user-client.service';
import { ProductClientService } from '../clients/product-client/product-client.service';

@Injectable()
export class OrdersService {
  private orders: any[] = [];
  private currentId = 1;

  constructor(
    private readonly userClient: UserClientService,
    private readonly productClient: ProductClientService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const user = await this.userClient.findUserById(createOrderDto.userId);
    if (!user) {
      throw new BadRequestException(
        `User dengan ID ${createOrderDto.userId} tidak ditemukan`,
      );
    }

    const product = await this.productClient.findProductById(
      createOrderDto.productId,
    );
    if (!product) {
      throw new BadRequestException(
        `Produk dengan ID ${createOrderDto.productId} tidak ditemukan`,
      );
    }

    if (product.stock < createOrderDto.quantity) {
      throw new BadRequestException(
        `Stok produk ${product.name} tidak mencukupi (tersisa: ${product.stock})`,
      );
    }

    // Kurangi stok lewat Product Service; order batal jika gagal
    await this.productClient.updateStock(
      product.id,
      product.stock - createOrderDto.quantity,
    );

    const totalPrice = product.price * createOrderDto.quantity;

    const newOrder = {
      id: this.currentId++,
      userId: user.id,
      userName: user.name,
      productId: product.id,
      productName: product.name,
      quantity: createOrderDto.quantity,
      unitPrice: product.price,
      totalPrice,
      status: 'CONFIRMED',
      createdAt: new Date(),
    };

    this.orders.push(newOrder);
    return {
      statusCode: 201,
      message: 'Order berhasil dibuat',
      data: newOrder,
    };
  }

  findAll() {
    return {
      statusCode: 200,
      message: 'Success',
      data: this.orders,
    };
  }

  findOne(id: number) {
    const order = this.orders.find((o) => o.id === id);
    if (!order) {
      throw new NotFoundException(`Order dengan ID ${id} tidak ditemukan`);
    }
    return {
      statusCode: 200,
      message: 'Success',
      data: order,
    };
  }
}