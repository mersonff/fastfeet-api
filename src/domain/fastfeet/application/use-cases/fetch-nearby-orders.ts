import { Either, right } from '@/core/types/either'
import { Injectable } from '@nestjs/common'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'
import { Coordinates } from '../../enterprise/value-objects/coordinates'

interface FetchNearbyOrdersUseCaseRequest {
  latitude: number
  longitude: number
  page: number
  maxDistance?: number // em km, padrão 10km
}

type FetchNearbyOrdersUseCaseResponse = Either<
  null,
  {
    orders: Order[]
  }
>

@Injectable()
export class FetchNearbyOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    latitude,
    longitude,
    page,
    maxDistance = 10,
  }: FetchNearbyOrdersUseCaseRequest): Promise<FetchNearbyOrdersUseCaseResponse> {
    const coordinates = Coordinates.create(latitude, longitude)

    const orders = await this.ordersRepository.findManyNearby({
      coordinates,
      maxDistance,
      page,
    })

    return right({
      orders,
    })
  }
}
