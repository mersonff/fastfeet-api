import { AttachmentsRepository } from '@/domain/fastfeet/application/repositories/attachments-repository'
import { Attachment } from '@/domain/fastfeet/enterprise/entities/attachment'

export class InMemoryAttachmentsRepository implements AttachmentsRepository {
  public items: Attachment[] = []

  async findById(id: string) {
    const attachment = this.items.find((item) => item.id.toString() === id)

    if (!attachment) {
      return null
    }

    return attachment
  }

  async create(attachment: Attachment) {
    this.items.push(attachment)
  }
}
