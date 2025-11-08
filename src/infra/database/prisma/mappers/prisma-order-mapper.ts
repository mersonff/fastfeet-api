import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Order, OrderStatus } from '@/domain/fastfeet/enterprise/entities/order'
import { Prisma, Order as PrismaOrder, OrderStatus as PrismaOrderStatus } from '@prisma/client'

export class PrismaOrderMapper {
  static toDomain(raw: PrismaOrder): Order {
    const statusMap = {
      [PrismaOrderStatus.WAITING]: OrderStatus.WAITING,
      [PrismaOrderStatus.WITHDRAWN]: OrderStatus.WITHDRAWN,
      [PrismaOrderStatus.DELIVERED]: OrderStatus.DELIVERED,
      [PrismaOrderStatus.RETURNED]: OrderStatus.RETURNED,
    }

    return Order.create(
      {
        recipientId: new UniqueEntityID(raw.recipientId),
        deliverymanId: raw.deliverymanId
          ? new UniqueEntityID(raw.deliverymanId)
          : null,
        attachmentId: raw.attachmentId
          ? new UniqueEntityID(raw.attachmentId)
          : null,
        status: statusMap[raw.status],
        postedAt: raw.postedAt,
        withdrawnAt: raw.withdrawnAt,
        deliveredAt: raw.deliveredAt,
        returnedAt: raw.returnedAt,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(order: Order): Prisma.OrderUncheckedCreateInput {
    const statusMap = {
      [OrderStatus.WAITING]: PrismaOrderStatus.WAITING,
      [OrderStatus.WITHDRAWN]: PrismaOrderStatus.WITHDRAWN,
      [OrderStatus.DELIVERED]: PrismaOrderStatus.DELIVERED,
      [OrderStatus.RETURNED]: PrismaOrderStatus.RETURNED,
    }

    return {
      id: order.id.toString(),
      recipientId: order.recipientId.toString(),
      deliverymanId: order.deliverymanId?.toString(),
      attachmentId: order.attachmentId?.toString(),
      status: statusMap[order.status],
      postedAt: order.postedAt,
      withdrawnAt: order.withdrawnAt,
      deliveredAt: order.deliveredAt,
      returnedAt: order.returnedAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt ?? undefined,
    }
  }
}
