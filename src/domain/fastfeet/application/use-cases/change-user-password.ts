import { Either, left, right } from '@/core/types/either'
import { Injectable } from '@nestjs/common'
import { UsersRepository } from '../repositories/users-repository'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { HashGenerator } from '../cryptography/hash-generator'

interface ChangeUserPasswordUseCaseRequest {
  userId: string
  newPassword: string
}

type ChangeUserPasswordUseCaseResponse = Either<ResourceNotFoundError, object>

@Injectable()
export class ChangeUserPasswordUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    userId,
    newPassword,
  }: ChangeUserPasswordUseCaseRequest): Promise<ChangeUserPasswordUseCaseResponse> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      return left(new ResourceNotFoundError())
    }

    const hashedPassword = await this.hashGenerator.hash(newPassword)

    user.password = hashedPassword

    await this.usersRepository.save(user)

    return right({})
  }
}
