import { Global, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { UserClientService } from './user-client/user-client.service';
import { ProductClientService } from './product-client/product-client.service';

@Global()
@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
    }),
  ],
  providers: [UserClientService, ProductClientService],
  exports: [UserClientService, ProductClientService],
})
export class ClientsModule {}