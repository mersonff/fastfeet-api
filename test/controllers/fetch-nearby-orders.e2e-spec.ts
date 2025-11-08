import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { describe, beforeAll, afterAll, it, expect } from 'vitest'
import { createAndAuthenticateUser } from '../utils/create-and-authenticate-user'

describe('Fetch Nearby Orders (E2E)', () => {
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

  it('[GET] /nearby/orders', async () => {
    const { accessToken } = await createAndAuthenticateUser(app, 'DELIVERYMAN')

    // Criar um destinatário próximo (mesma localização)
    const recipient = await prisma.recipient.create({
      data: {
        name: 'John Doe',
        email: 'john3@example.com',
        street: 'Rua Teste',
        number: '123',
        neighborhood: 'Centro',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '12345678',
        latitude: -23.550520, // Mesma latitude
        longitude: -46.633308, // Mesma longitude
      },
    })

    // Criar uma ordem
    await prisma.order.create({
      data: {
        recipientId: recipient.id,
        status: 'WAITING',
      },
    })

    const response = await request(app.getHttpServer())
      .get('/nearby/orders')
      .query({
        latitude: -23.550520,
        longitude: -46.633308,
        page: 1,
      })
      .set('Authorization', `Bearer ${accessToken}`)

    expect(response.statusCode).toBe(200)
    expect(response.body.orders).toHaveLength(1)
  })
})
