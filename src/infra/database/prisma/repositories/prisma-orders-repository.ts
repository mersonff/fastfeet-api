import { Injectable } from '@nestjs/common'
import {
  FindManyNearbyParams,
  OrdersRepository,
} from '@/domain/fastfeet/application/repositories/orders-repository'
import { Order } from '@/domain/fastfeet/enterprise/entities/order'
import { PrismaService } from '../prisma.service'
import { PrismaOrderMapper } from '../mappers/prisma-order-mapper'
import { PaginationParams } from '@/core/repositories/pagination-params'
import { DomainEvents } from '@/core/events/domain-events'

@Injectable()
export class PrismaOrdersRepository implements OrdersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Order | null> {
    const order = await this.prisma.order.findUnique({
      where: { id },
    })

    if (!order) {
      return null
    }

    return PrismaOrderMapper.toDomain(order)
  }

  async findMany({ page }: PaginationParams): Promise<Order[]> {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      skip: (page - 1) * 20,
    })

    return orders.map(PrismaOrderMapper.toDomain)
  }

  async findManyByDeliverymanId(
    deliverymanId: string,
    { page }: PaginationParams,
  ): Promise<Order[]> {
    const orders = await this.prisma.order.findMany({
      where: { deliverymanId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      skip: (page - 1) * 20,
    })

    return orders.map(PrismaOrderMapper.toDomain)
  }

  async findManyNearby({
    coordinates,
    maxDistance,
    page,
  }: FindManyNearbyParams): Promise<Order[]> {
    // Usando a fórmula de Haversine no SQL para calcular distância
    // Nota: Para produção, considere usar PostGIS para melhor performance
    const lat = Number(coordinates.latitude)
    const lng = Number(coordinates.longitude)
    const maxDist = Number(maxDistance)
    const offset = (page - 1) * 20

    const orders = await this.prisma.$queryRawUnsafe<any[]>(
      `
      SELECT o.*
      FROM orders o
      INNER JOIN recipients r ON o.recipient_id = r.id
      WHERE (
        6371 * acos(
          cos(radians(${lat})) *
          cos(radians(CAST(r.latitude AS DOUBLE PRECISION))) *
          cos(radians(CAST(r.longitude AS DOUBLE PRECISION)) - radians(${lng})) +
          sin(radians(${lat})) *
          sin(radians(CAST(r.latitude AS DOUBLE PRECISION)))
        )
      ) <= ${maxDist}
      ORDER BY o.created_at DESC
      LIMIT 20 OFFSET ${offset}
    `,
    )

    return orders.map((order) => {
      return PrismaOrderMapper.toDomain({
        ...order,
        recipientId: order.recipient_id,
        deliverymanId: order.deliveryman_id,
        attachmentId: order.attachment_id,
        postedAt: order.posted_at,
        withdrawnAt: order.withdrawn_at,
        deliveredAt: order.delivered_at,
        returnedAt: order.returned_at,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
      })
    })
  }

  async create(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order)

    await this.prisma.order.create({
      data,
    })

    DomainEvents.dispatchEventsForAggregate(order.id)
  }

  async save(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order)

    await this.prisma.order.update({
      where: { id: order.id.toString() },
      data,
    })

    DomainEvents.dispatchEventsForAggregate(order.id)
  }

  async delete(order: Order): Promise<void> {
    await this.prisma.order.delete({
      where: { id: order.id.toString() },
    })
  }
}
