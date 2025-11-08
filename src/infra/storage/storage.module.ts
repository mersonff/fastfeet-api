import { Module } from '@nestjs/common'
import { Uploader } from '@/domain/fastfeet/application/storage/uploader'
import { LocalUploader } from './local-uploader'
import { EnvModule } from '../env/env.module'

@Module({
  imports: [EnvModule],
  providers: [
    {
      provide: Uploader,
      useClass: LocalUploader,
    },
  ],
  exports: [Uploader],
})
export class StorageModule {}
