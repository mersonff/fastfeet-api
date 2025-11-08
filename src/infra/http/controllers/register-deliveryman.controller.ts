import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Post,
  UsePipes,
} from '@nestjs/common'
import { z } from 'zod'
import { RegisterDeliverymanUseCase } from '@/domain/fastfeet/application/use-cases/register-deliveryman'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import { UserAlreadyExistsError } from '@/domain/fastfeet/application/use-cases/errors/user-already-exists-error'
import { Roles } from '@/infra/auth/roles.decorator'
import { UserRole } from '@/domain/fastfeet/enterprise/entities/user'
import { InvalidCPFError } from '@/domain/fastfeet/application/use-cases/errors/invalid-cpf-error'

const registerDeliverymanBodySchema = z.object({
  name: z.string(),
  cpf: z.string(),
  password: z.string().min(6),
})

type RegisterDeliverymanBodySchema = z.infer<
  typeof registerDeliverymanBodySchema
>

@Controller('/deliverymen')
@Roles(UserRole.ADMIN)
export class RegisterDeliverymanController {
  constructor(private registerDeliveryman: RegisterDeliverymanUseCase) {}

  @Post()
  @UsePipes(new ZodValidationPipe(registerDeliverymanBodySchema))
  async handle(@Body() body: RegisterDeliverymanBodySchema) {
    const { name, cpf, password } = body

    const result = await this.registerDeliveryman.execute({
      name,
      cpf,
      password,
    })

    if (result.isLeft()) {
      const error = result.value

      switch (error.constructor) {
        case UserAlreadyExistsError:
          throw new ConflictException(error.message)
        case InvalidCPFError:
          throw new BadRequestException(error.message)
        default:
          throw new BadRequestException(error.message)
      }
    }

    return { message: 'Deliveryman registered successfully' }
  }
}
