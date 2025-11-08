import { Either, right } from '@/core/types/either'
import { Injectable } from '@nestjs/common'
import { Recipient } from '../../enterprise/entities/recipient'
import { RecipientsRepository } from '../repositories/recipients-repository'
import { Address } from '../../enterprise/value-objects/address'
import { Coordinates } from '../../enterprise/value-objects/coordinates'

interface CreateRecipientUseCaseRequest {
  name: string
  email: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
  zipCode: string
  latitude: number
  longitude: number
}

type CreateRecipientUseCaseResponse = Either<
  null,
  {
    recipient: Recipient
  }
>

@Injectable()
export class CreateRecipientUseCase {
  constructor(private recipientsRepository: RecipientsRepository) {}

  async execute(
    data: CreateRecipientUseCaseRequest,
  ): Promise<CreateRecipientUseCaseResponse> {
    const address = Address.create({
      street: data.street,
      number: data.number,
      complement: data.complement,
      neighborhood: data.neighborhood,
      city: data.city,
      state: data.state,
      zipCode: data.zipCode,
      coordinates: Coordinates.create(data.latitude, data.longitude),
    })

    const recipient = Recipient.create({
      name: data.name,
      email: data.email,
      address,
    })

    await this.recipientsRepository.create(recipient)

    return right({
      recipient,
    })
  }
}
