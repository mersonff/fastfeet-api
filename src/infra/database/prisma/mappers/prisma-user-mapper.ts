import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { User } from '@/domain/fastfeet/enterprise/entities/user'
import { CPF } from '@/domain/fastfeet/enterprise/value-objects/cpf'
import { Prisma, User as PrismaUser, UserRole as PrismaUserRole } from '@prisma/client'
import { UserRole } from '@/domain/fastfeet/enterprise/entities/user'

export class PrismaUserMapper {
  static toDomain(raw: PrismaUser): User {
    const cpf = CPF.create(raw.cpf)

    if (!cpf) {
      throw new Error('Invalid CPF')
    }

    return User.create(
      {
        name: raw.name,
        cpf,
        password: raw.password,
        role: raw.role === PrismaUserRole.ADMIN ? UserRole.ADMIN : UserRole.DELIVERYMAN,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(user: User): Prisma.UserUncheckedCreateInput {
    return {
      id: user.id.toString(),
      name: user.name,
      cpf: user.cpf.value,
      password: user.password,
      role: user.role === UserRole.ADMIN ? PrismaUserRole.ADMIN : PrismaUserRole.DELIVERYMAN,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt ?? undefined,
    }
  }
}
