import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryUsersRepository } from '@/test/repositories/in-memory-users-repository'
import { FakeHasher } from '@/test/cryptography/fake-hasher'
import { FakeEncrypter } from '@/test/cryptography/fake-encrypter'
import { AuthenticateUseCase } from './authenticate'
import { makeUser } from '@/test/factories/make-user'
import { CPF } from '../../enterprise/value-objects/cpf'
import { UserRole } from '../../enterprise/entities/user'

let inMemoryUsersRepository: InMemoryUsersRepository
let fakeHasher: FakeHasher
let fakeEncrypter: FakeEncrypter
let sut: AuthenticateUseCase

describe('Authenticate Use Case', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository()
    fakeHasher = new FakeHasher()
    fakeEncrypter = new FakeEncrypter()
    sut = new AuthenticateUseCase(
      inMemoryUsersRepository,
      fakeHasher,
      fakeEncrypter,
    )
  })

  it('should be able to authenticate', async () => {
    const user = makeUser({
      cpf: CPF.create('11144477735')!,
      password: await fakeHasher.hash('123456'),
      role: UserRole.DELIVERYMAN,
    })

    await inMemoryUsersRepository.create(user)

    const result = await sut.execute({
      cpf: '11144477735',
      password: '123456',
    })

    expect(result.isRight()).toBe(true)
    expect(result.value).toEqual({
      accessToken: expect.any(String),
    })
  })

  it('should not be able to authenticate with wrong password', async () => {
    const user = makeUser({
      cpf: CPF.create('11144477735')!,
      password: await fakeHasher.hash('123456'),
      role: UserRole.DELIVERYMAN,
    })

    await inMemoryUsersRepository.create(user)

    const result = await sut.execute({
      cpf: '11144477735',
      password: 'wrong-password',
    })

    expect(result.isLeft()).toBe(true)
  })

  it('should not be able to authenticate with non-existing user', async () => {
    const result = await sut.execute({
      cpf: '11144477735',
      password: '123456',
    })

    expect(result.isLeft()).toBe(true)
  })
})
