import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { hash } from 'bcryptjs'
import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { describe, beforeAll, afterAll, it, expect } from 'vitest'

describe('Authenticate (E2E)', () => {
  let app: INestApplication
  let prisma: PrismaService

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleRef.createNestApplication()
    prisma = moduleRef.get(PrismaService)

    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  it('[POST] /sessions', async () => {
    const testCpf = '52998224725' // CPF válido

    await prisma.user.create({
      data: {
        name: 'John Doe',
        cpf: testCpf,
        password: await hash('123456', 8),
        role: 'DELIVERYMAN',
      },
    })

    const response = await request(app.getHttpServer())
      .post('/sessions')
      .send({
        cpf: testCpf,
        password: '123456',
      })

    expect(response.statusCode).toBe(201)
    expect(response.body).toEqual({
      access_token: expect.any(String),
    })
  })
})
