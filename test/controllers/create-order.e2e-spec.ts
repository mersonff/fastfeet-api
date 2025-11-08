import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { describe, beforeAll, afterAll, it, expect } from 'vitest'
import { createAndAuthenticateUser } from '../utils/create-and-authenticate-user'

describe('Create Order (E2E)', () => {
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

  it('[POST] /orders', async () => {
    const { accessToken } = await createAndAuthenticateUser(app, 'ADMIN')

    // Criar um destinatário primeiro
    const recipient = await prisma.recipient.create({
      data: {
        name: 'John Doe',
        email: 'john@example.com',
        street: 'Rua Teste',
        number: '123',
        neighborhood: 'Centro',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '12345678',
        latitude: -23.550520,
        longitude: -46.633308,
      },
    })

    const response = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        recipientId: recipient.id,
      })

    expect(response.statusCode).toBe(201)

    const orderOnDatabase = await prisma.order.findFirst({
      where: {
        recipientId: recipient.id,
      },
    })

    expect(orderOnDatabase).toBeTruthy()
    expect(orderOnDatabase?.status).toBe('WAITING')
  })
})
