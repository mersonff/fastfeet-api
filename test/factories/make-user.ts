import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import {
  User,
  UserProps,
  UserRole,
} from '@/domain/fastfeet/enterprise/entities/user'
import { CPF } from '@/domain/fastfeet/enterprise/value-objects/cpf'
import { faker } from '@faker-js/faker'

export function makeUser(
  override: Partial<UserProps> = {},
  id?: UniqueEntityID,
) {
  const user = User.create(
    {
      name: faker.person.fullName(),
      cpf: CPF.create('11144477735')!, // CPF válido
      password: faker.internet.password(),
      role: UserRole.DELIVERYMAN,
      ...override,
    },
    id,
  )

  return user
}
