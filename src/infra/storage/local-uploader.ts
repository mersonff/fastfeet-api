import {
  UploadParams,
  Uploader,
} from '@/domain/fastfeet/application/storage/uploader'
import { Injectable } from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { EnvService } from '../env/env.service'

@Injectable()
export class LocalUploader implements Uploader {
  constructor(private envService: EnvService) {}

  async upload({ fileName, body }: UploadParams): Promise<{ url: string }> {
    const uploadFolder = this.envService.get('UPLOAD_DESTINATION')

    // Garante que a pasta existe
    await mkdir(uploadFolder, { recursive: true })

    const uniqueFileName = `${randomUUID()}-${fileName}`
    const filePath = resolve(uploadFolder, uniqueFileName)

    await writeFile(filePath, body)

    const url = `/uploads/${uniqueFileName}`

    return { url }
  }
}
