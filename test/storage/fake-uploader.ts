import {
  UploadParams,
  Uploader,
} from '@/domain/fastfeet/application/storage/uploader'
import { randomUUID } from 'node:crypto'

interface Upload {
  fileName: string
  url: string
}

export class FakeUploader implements Uploader {
  public uploads: Upload[] = []

  async upload({ fileName }: UploadParams): Promise<{ url: string }> {
    const url = `http://localhost:3333/uploads/${randomUUID()}-${fileName}`

    this.uploads.push({
      fileName,
      url,
    })

    return { url }
  }
}
