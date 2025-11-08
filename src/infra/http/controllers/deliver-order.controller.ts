import {
  BadRequestException,
  Controller,
  MaxFileSizeValidator,
  NotFoundException,
  Param,
  ParseFilePipe,
  Patch,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { DeliverOrderUseCase } from '@/domain/fastfeet/application/use-cases/deliver-order'
import { Roles } from '@/infra/auth/roles.decorator'
import { UserRole } from '@/domain/fastfeet/enterprise/entities/user'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { UserPayload } from '@/infra/auth/jwt.strategy'
import { FileInterceptor } from '@nestjs/platform-express'
import { InvalidAttachmentTypeError } from '@/domain/fastfeet/application/use-cases/errors/invalid-attachment-type-error'

@Controller('/orders/:id/deliver')
@Roles(UserRole.DELIVERYMAN)
export class DeliverOrderController {
  constructor(private deliverOrder: DeliverOrderUseCase) {}

  @Patch()
  @UseInterceptors(FileInterceptor('photo'))
  async handle(
    @Param('id') orderId: string,
    @CurrentUser() user: UserPayload,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 1024 * 1024 * 5, // 5MB
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const result = await this.deliverOrder.execute({
      orderId,
      deliverymanId: user.sub,
      fileName: file.originalname,
      fileType: file.mimetype,
      body: file.buffer,
    })

    if (result.isLeft()) {
      const error = result.value

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message)
        case NotAllowedError:
          throw new UnauthorizedException(error.message)
        case InvalidAttachmentTypeError:
          throw new BadRequestException(error.message)
        default:
          throw new BadRequestException(error.message)
      }
    }

    return { message: 'Order delivered successfully' }
  }
}
