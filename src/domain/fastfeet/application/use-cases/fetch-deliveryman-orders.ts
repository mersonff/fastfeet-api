import { Either, right } from '@/core/types/either'
import { Injectable } from '@nestjs/common'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'

interface FetchDeliverymanOrdersUseCaseRequest {
  deliverymanId: string
  page: number
}

type FetchDeliverymanOrdersUseCaseResponse = Either<
  null,
  {
    orders: Order[]
  }
>

@Injectable()
export class FetchDeliverymanOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    deliverymanId,
    page,
  }: FetchDeliverymanOrdersUseCaseRequest): Promise<FetchDeliverymanOrdersUseCaseResponse> {
    const orders = await this.ordersRepository.findManyByDeliverymanId(
      deliverymanId,
      { page },
    )

    return right({
      orders,
    })
  }
}
