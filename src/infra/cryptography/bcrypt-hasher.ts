import { HashComparer } from '@/domain/fastfeet/application/cryptography/hash-comparer'
import { HashGenerator } from '@/domain/fastfeet/application/cryptography/hash-generator'
import { hash, compare } from 'bcryptjs'
import { Injectable } from '@nestjs/common'

@Injectable()
export class BcryptHasher implements HashGenerator, HashComparer {
  private HASH_SALT_LENGTH = 8

  hash(plain: string): Promise<string> {
    return hash(plain, this.HASH_SALT_LENGTH)
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return compare(plain, hash)
  }
}
