import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryOrdersRepository } from '@/test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from '@/test/repositories/in-memory-recipients-repository'
import { InMemoryAttachmentsRepository } from '@/test/repositories/in-memory-attachments-repository'
import { FakeUploader } from '@/test/storage/fake-uploader'
import { DeliverOrderUseCase } from './deliver-order'
import { makeOrder } from '@/test/factories/make-order'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { OrderStatus } from '../../enterprise/entities/order'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'

let inMemoryRecipientsRepository: InMemoryRecipientsRepository
let inMemoryOrdersRepository: InMemoryOrdersRepository
let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository
let fakeUploader: FakeUploader
let sut: DeliverOrderUseCase

describe('Deliver Order Use Case', () => {
  beforeEach(() => {
    inMemoryRecipientsRepository = new InMemoryRecipientsRepository()
    inMemoryOrdersRepository = new InMemoryOrdersRepository(
      inMemoryRecipientsRepository,
    )
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository()
    fakeUploader = new FakeUploader()
    sut = new DeliverOrderUseCase(
      inMemoryOrdersRepository,
      inMemoryAttachmentsRepository,
      fakeUploader,
    )
  })

  it('should be able to deliver an order', async () => {
    const order = makeOrder({
      status: OrderStatus.WITHDRAWN,
      deliverymanId: new UniqueEntityID('deliveryman-1'),
    })

    await inMemoryOrdersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: 'deliveryman-1',
      fileName: 'photo.jpg',
      fileType: 'image/jpeg',
      body: Buffer.from(''),
    })

    expect(result.isRight()).toBe(true)
    expect(inMemoryOrdersRepository.items[0].status).toBe(OrderStatus.DELIVERED)
    expect(inMemoryOrdersRepository.items[0].deliveredAt).toBeInstanceOf(Date)
    expect(inMemoryAttachmentsRepository.items).toHaveLength(1)
  })

  it('should not be able to deliver an order from another deliveryman', async () => {
    const order = makeOrder({
      status: OrderStatus.WITHDRAWN,
      deliverymanId: new UniqueEntityID('deliveryman-1'),
    })

    await inMemoryOrdersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: 'deliveryman-2',
      fileName: 'photo.jpg',
      fileType: 'image/jpeg',
      body: Buffer.from(''),
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(NotAllowedError)
  })

  it('should not be able to deliver without a photo', async () => {
    const order = makeOrder({
      status: OrderStatus.WITHDRAWN,
      deliverymanId: new UniqueEntityID('deliveryman-1'),
    })

    await inMemoryOrdersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: 'deliveryman-1',
      fileName: 'document.pdf',
      fileType: 'application/pdf',
      body: Buffer.from(''),
    })

    expect(result.isLeft()).toBe(true)
  })
})
