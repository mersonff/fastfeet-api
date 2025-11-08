import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common'
import { z } from 'zod'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import { FetchNearbyOrdersUseCase } from '@/domain/fastfeet/application/use-cases/fetch-nearby-orders'
import { Roles } from '@/infra/auth/roles.decorator'
import { UserRole } from '@/domain/fastfeet/enterprise/entities/user'

const pageQueryParamSchema = z
  .string()
  .optional()
  .default('1')
  .transform(Number)
  .pipe(z.number().min(1))

const latitudeQueryParamSchema = z.coerce.number().refine((value) => {
  return Math.abs(value) <= 90
})

const longitudeQueryParamSchema = z.coerce.number().refine((value) => {
  return Math.abs(value) <= 180
})

const queryValidationPipe = new ZodValidationPipe(
  z.object({
    page: pageQueryParamSchema,
    latitude: latitudeQueryParamSchema,
    longitude: longitudeQueryParamSchema,
  }),
)

type PageQueryParamSchema = z.infer<typeof pageQueryParamSchema>
type LatitudeQueryParamSchema = z.infer<typeof latitudeQueryParamSchema>
type LongitudeQueryParamSchema = z.infer<typeof longitudeQueryParamSchema>

@Controller('/nearby/orders')
@Roles(UserRole.DELIVERYMAN)
export class FetchNearbyOrdersController {
  constructor(private fetchNearbyOrders: FetchNearbyOrdersUseCase) {}

  @Get()
  async handle(@Query(queryValidationPipe) query: {
    page: PageQueryParamSchema
    latitude: LatitudeQueryParamSchema
    longitude: LongitudeQueryParamSchema
  }) {
    const { page, latitude, longitude } = query

    const result = await this.fetchNearbyOrders.execute({
      page,
      latitude,
      longitude,
    })

    if (result.isLeft()) {
      throw new BadRequestException()
    }

    const { orders } = result.value

    return {
      orders: orders.map((order) => ({
        id: order.id.toString(),
        recipientId: order.recipientId.toString(),
        status: order.status,
        createdAt: order.createdAt,
      })),
    }
  }
}
