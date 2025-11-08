import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import {
  Recipient,
  RecipientProps,
} from '@/domain/fastfeet/enterprise/entities/recipient'
import { Address } from '@/domain/fastfeet/enterprise/value-objects/address'
import { Coordinates } from '@/domain/fastfeet/enterprise/value-objects/coordinates'
import { faker } from '@faker-js/faker'

export function makeRecipient(
  override: Partial<RecipientProps> = {},
  id?: UniqueEntityID,
) {
  const recipient = Recipient.create(
    {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      address: Address.create({
        street: faker.location.street(),
        number: faker.location.buildingNumber(),
        neighborhood: faker.location.county(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        zipCode: faker.location.zipCode(),
        coordinates: Coordinates.create(
          faker.location.latitude(),
          faker.location.longitude(),
        ),
      }),
      ...override,
    },
    id,
  )

  return recipient
}
