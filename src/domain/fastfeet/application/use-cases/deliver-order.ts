import { Either, left, right } from '@/core/types/either'
import { Injectable } from '@nestjs/common'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { Attachment } from '../../enterprise/entities/attachment'
import { AttachmentsRepository } from '../repositories/attachments-repository'
import { Uploader } from '../storage/uploader'
import { InvalidAttachmentTypeError } from './errors/invalid-attachment-type-error'

interface DeliverOrderUseCaseRequest {
  orderId: string
  deliverymanId: string
  fileName: string
  fileType: string
  body: Buffer
}

type DeliverOrderUseCaseResponse = Either<
  ResourceNotFoundError | NotAllowedError | InvalidAttachmentTypeError,
  {
    order: Order
  }
>

@Injectable()
export class DeliverOrderUseCase {
  constructor(
    private ordersRepository: OrdersRepository,
    private attachmentsRepository: AttachmentsRepository,
    private uploader: Uploader,
  ) {}

  async execute({
    orderId,
    deliverymanId,
    fileName,
    fileType,
    body,
  }: DeliverOrderUseCaseRequest): Promise<DeliverOrderUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId)

    if (!order) {
      return left(new ResourceNotFoundError())
    }

    if (order.deliverymanId?.toString() !== deliverymanId) {
      return left(new NotAllowedError())
    }

    // Validate file type
    const validTypes = /^image\/(jpeg|jpg|png|webp)$/
    if (!validTypes.test(fileType)) {
      return left(new InvalidAttachmentTypeError(fileType))
    }

    const { url } = await this.uploader.upload({
      fileName,
      fileType,
      body,
    })

    const attachment = Attachment.create({
      title: fileName,
      url,
    })

    await this.attachmentsRepository.create(attachment)

    order.deliver(attachment.id)

    await this.ordersRepository.save(order)

    return right({
      order,
    })
  }
}
