import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  NotFoundException,
  Post,
  UsePipes,
} from '@nestjs/common'
import { z } from 'zod'
import { CreateOrderUseCase } from '@/domain/fastfeet/application/use-cases/create-order'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import { Roles } from '@/infra/auth/roles.decorator'
import { UserRole } from '@/domain/fastfeet/enterprise/entities/user'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'

const createOrderBodySchema = z.object({
  recipientId: z.string().uuid(),
})

type CreateOrderBodySchema = z.infer<typeof createOrderBodySchema>

@Controller('/orders')
@Roles(UserRole.ADMIN)
export class CreateOrderController {
  constructor(private createOrder: CreateOrderUseCase) {}

  @Post()
  @HttpCode(201)
  @UsePipes(new ZodValidationPipe(createOrderBodySchema))
  async handle(@Body() body: CreateOrderBodySchema) {
    const { recipientId } = body

    const result = await this.createOrder.execute({
      recipientId,
    })

    if (result.isLeft()) {
      const error = result.value

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message)
        default:
          throw new BadRequestException(error.message)
      }
    }

    return { message: 'Order created successfully' }
  }
}
