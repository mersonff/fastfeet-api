import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Recipient } from '@/domain/fastfeet/enterprise/entities/recipient'
import { Address } from '@/domain/fastfeet/enterprise/value-objects/address'
import { Coordinates } from '@/domain/fastfeet/enterprise/value-objects/coordinates'
import { Prisma, Recipient as PrismaRecipient } from '@prisma/client'

export class PrismaRecipientMapper {
  static toDomain(raw: PrismaRecipient): Recipient {
    const address = Address.create({
      street: raw.street,
      number: raw.number,
      complement: raw.complement ?? undefined,
      neighborhood: raw.neighborhood,
      city: raw.city,
      state: raw.state,
      zipCode: raw.zipCode,
      coordinates: Coordinates.create(
        raw.latitude.toNumber(),
        raw.longitude.toNumber(),
      ),
    })

    return Recipient.create(
      {
        name: raw.name,
        email: raw.email,
        address,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(recipient: Recipient): Prisma.RecipientUncheckedCreateInput {
    return {
      id: recipient.id.toString(),
      name: recipient.name,
      email: recipient.email,
      street: recipient.address.street,
      number: recipient.address.number,
      complement: recipient.address.complement,
      neighborhood: recipient.address.neighborhood,
      city: recipient.address.city,
      state: recipient.address.state,
      zipCode: recipient.address.zipCode,
      latitude: recipient.address.coordinates.latitude,
      longitude: recipient.address.coordinates.longitude,
      createdAt: recipient.createdAt,
      updatedAt: recipient.updatedAt ?? undefined,
    }
  }
}
