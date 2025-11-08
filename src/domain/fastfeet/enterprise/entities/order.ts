import { AggregateRoot } from '@/core/entities/aggregate-root'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'
import { OrderStatusUpdatedEvent } from '../events/order-status-updated-event'

export enum OrderStatus {
  WAITING = 'WAITING', // Aguardando (disponível para retirada)
  WITHDRAWN = 'WITHDRAWN', // Retirada
  DELIVERED = 'DELIVERED', // Entregue
  RETURNED = 'RETURNED', // Devolvida
}

export interface OrderProps {
  recipientId: UniqueEntityID
  deliverymanId?: UniqueEntityID | null
  attachmentId?: UniqueEntityID | null
  status: OrderStatus
  postedAt?: Date | null
  withdrawnAt?: Date | null
  deliveredAt?: Date | null
  returnedAt?: Date | null
  createdAt: Date
  updatedAt?: Date | null
}

export class Order extends AggregateRoot<OrderProps> {
  get recipientId() {
    return this.props.recipientId
  }

  get deliverymanId() {
    return this.props.deliverymanId
  }

  set deliverymanId(deliverymanId: UniqueEntityID | undefined | null) {
    this.props.deliverymanId = deliverymanId
    this.touch()
  }

  get attachmentId() {
    return this.props.attachmentId
  }

  private set attachmentId(attachmentId: UniqueEntityID | undefined | null) {
    this.props.attachmentId = attachmentId
    this.touch()
  }

  get status() {
    return this.props.status
  }

  private set status(status: OrderStatus) {
    if (this.props.status !== status) {
      this.props.status = status
      this.addDomainEvent(new OrderStatusUpdatedEvent(this))
      this.touch()
    }
  }

  get postedAt() {
    return this.props.postedAt
  }

  get withdrawnAt() {
    return this.props.withdrawnAt
  }

  get deliveredAt() {
    return this.props.deliveredAt
  }

  get returnedAt() {
    return this.props.returnedAt
  }

  get createdAt() {
    return this.props.createdAt
  }

  get updatedAt() {
    return this.props.updatedAt
  }

  markAsWaiting() {
    this.status = OrderStatus.WAITING
    this.props.postedAt = new Date()
  }

  withdraw(deliverymanId: UniqueEntityID) {
    this.status = OrderStatus.WITHDRAWN
    this.deliverymanId = deliverymanId
    this.props.withdrawnAt = new Date()
  }

  deliver(attachmentId: UniqueEntityID) {
    this.status = OrderStatus.DELIVERED
    this.attachmentId = attachmentId
    this.props.deliveredAt = new Date()
  }

  return() {
    this.status = OrderStatus.RETURNED
    this.props.returnedAt = new Date()
  }

  private touch() {
    this.props.updatedAt = new Date()
  }

  static create(
    props: Optional<
      OrderProps,
      'createdAt' | 'status' | 'deliverymanId' | 'attachmentId'
    >,
    id?: UniqueEntityID,
  ) {
    const order = new Order(
      {
        ...props,
        status: props.status ?? OrderStatus.WAITING,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )

    return order
  }
}
