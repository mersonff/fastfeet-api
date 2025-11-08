import { Module } from '@nestjs/common'
import { AuthenticateController } from './controllers/authenticate.controller'
import { RegisterDeliverymanController } from './controllers/register-deliveryman.controller'
import { CreateOrderController } from './controllers/create-order.controller'
import { DeliverOrderController } from './controllers/deliver-order.controller'
import { FetchNearbyOrdersController } from './controllers/fetch-nearby-orders.controller'
import { DatabaseModule } from '../database/database.module'
import { CryptographyModule } from '../cryptography/cryptography.module'
import { StorageModule } from '../storage/storage.module'
import { AuthenticateUseCase } from '@/domain/fastfeet/application/use-cases/authenticate'
import { RegisterDeliverymanUseCase } from '@/domain/fastfeet/application/use-cases/register-deliveryman'
import { CreateOrderUseCase } from '@/domain/fastfeet/application/use-cases/create-order'
import { DeliverOrderUseCase } from '@/domain/fastfeet/application/use-cases/deliver-order'
import { FetchNearbyOrdersUseCase } from '@/domain/fastfeet/application/use-cases/fetch-nearby-orders'

@Module({
  imports: [DatabaseModule, CryptographyModule, StorageModule],
  controllers: [
    AuthenticateController,
    RegisterDeliverymanController,
    CreateOrderController,
    DeliverOrderController,
    FetchNearbyOrdersController,
  ],
  providers: [
    AuthenticateUseCase,
    RegisterDeliverymanUseCase,
    CreateOrderUseCase,
    DeliverOrderUseCase,
    FetchNearbyOrdersUseCase,
  ],
})
export class HttpModule {}
