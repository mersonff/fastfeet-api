import { DomainEvents } from '@/core/events/domain-events'
import { EventHandler } from '@/core/events/event-handler'
import { OrdersRepository } from '../repositories/orders-repository'
import { OrderStatusUpdatedEvent } from '../../enterprise/events/order-status-updated-event'
import { SendNotificationUseCase } from '../use-cases/send-notification'
import { Injectable } from '@nestjs/common'
import { RecipientsRepository } from '../repositories/recipients-repository'

@Injectable()
export class OnOrderStatusUpdated implements EventHandler {
  constructor(
    private ordersRepository: OrdersRepository,
    private recipientsRepository: RecipientsRepository,
    private sendNotification: SendNotificationUseCase,
  ) {
    this.setupSubscriptions()
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.handle.bind(this),
      OrderStatusUpdatedEvent.name,
    )
  }

  async handle(event: OrderStatusUpdatedEvent): Promise<void> {
    const order = event.order

    const recipient = await this.recipientsRepository.findById(
      order.recipientId.toString(),
    )

    if (recipient) {
      const statusMessages = {
        WAITING: 'está aguardando retirada',
        WITHDRAWN: 'foi retirada para entrega',
        DELIVERED: 'foi entregue',
        RETURNED: 'foi devolvida',
      }

      await this.sendNotification.execute({
        recipientId: recipient.id.toString(),
        title: 'Status da encomenda atualizado',
        content: `Sua encomenda ${statusMessages[order.status]}.`,
      })
    }
  }
}
