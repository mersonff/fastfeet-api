import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { describe, beforeAll, afterAll, it, expect } from 'vitest'
import { createAndAuthenticateUser } from '../utils/create-and-authenticate-user'

describe('Register Deliveryman (E2E)', () => {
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

  it('[POST] /deliverymen', async () => {
    const { accessToken } = await createAndAuthenticateUser(app, 'ADMIN')

    const newDeliverymanCpf = '98765432100' // CPF válido

    const response = await request(app.getHttpServer())
      .post('/deliverymen')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'New Deliveryman',
        cpf: newDeliverymanCpf,
        password: '123456',
      })

    expect(response.statusCode).toBe(201)

    const userOnDatabase = await prisma.user.findUnique({
      where: {
        cpf: newDeliverymanCpf,
      },
    })

    expect(userOnDatabase).toBeTruthy()
    expect(userOnDatabase?.role).toBe('DELIVERYMAN')
  })
})
