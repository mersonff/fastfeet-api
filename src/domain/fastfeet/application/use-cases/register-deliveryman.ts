import { Either, left, right } from '@/core/types/either'
import { Injectable } from '@nestjs/common'
import { User, UserRole } from '../../enterprise/entities/user'
import { UsersRepository } from '../repositories/users-repository'
import { HashGenerator } from '../cryptography/hash-generator'
import { UserAlreadyExistsError } from './errors/user-already-exists-error'
import { CPF } from '../../enterprise/value-objects/cpf'
import { InvalidCPFError } from './errors/invalid-cpf-error'

interface RegisterDeliverymanUseCaseRequest {
  name: string
  cpf: string
  password: string
}

type RegisterDeliverymanUseCaseResponse = Either<
  UserAlreadyExistsError | InvalidCPFError,
  {
    user: User
  }
>

@Injectable()
export class RegisterDeliverymanUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    name,
    cpf,
    password,
  }: RegisterDeliverymanUseCaseRequest): Promise<RegisterDeliverymanUseCaseResponse> {
    const cpfVO = CPF.create(cpf)

    if (!cpfVO) {
      return left(new InvalidCPFError())
    }

    const userWithSameCPF = await this.usersRepository.findByCPF(cpfVO.value)

    if (userWithSameCPF) {
      return left(new UserAlreadyExistsError(cpf))
    }

    const hashedPassword = await this.hashGenerator.hash(password)

    const user = User.create({
      name,
      cpf: cpfVO,
      password: hashedPassword,
      role: UserRole.DELIVERYMAN,
    })

    await this.usersRepository.create(user)

    return right({
      user,
    })
  }
}
