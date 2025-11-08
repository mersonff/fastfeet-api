import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { describe, beforeAll, afterAll, it, expect } from 'vitest'
import { createAndAuthenticateUser } from '../utils/create-and-authenticate-user'

describe('Deliver Order (E2E)', () => {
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

  it('[PATCH] /orders/:id/deliver', async () => {
    const { accessToken } = await createAndAuthenticateUser(app, 'DELIVERYMAN')

    // Buscar o deliveryman criado
    const deliveryman = await prisma.user.findUnique({
      where: { cpf: '11144477735' },
    })

    // Criar um destinatário
    const recipient = await prisma.recipient.create({
      data: {
        name: 'John Doe',
        email: 'john2@example.com',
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

    // Criar uma ordem e marcar como retirada
    const order = await prisma.order.create({
      data: {
        recipientId: recipient.id,
        deliverymanId: deliveryman!.id,
        status: 'WITHDRAWN',
        withdrawnAt: new Date(),
      },
    })

    // Criar uma imagem fake
    const fakeImage = Buffer.from('fake-image-content')

    const response = await request(app.getHttpServer())
      .patch(`/orders/${order.id}/deliver`)
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('photo', fakeImage, 'delivery-proof.jpg')

    if (response.statusCode !== 200) {
      console.log('Response status:', response.statusCode)
      console.log('Response body:', response.body)
    }

    expect(response.statusCode).toBe(200)

    const orderOnDatabase = await prisma.order.findUnique({
      where: { id: order.id },
    })

    expect(orderOnDatabase?.status).toBe('DELIVERED')
    expect(orderOnDatabase?.deliveredAt).toBeTruthy()
    expect(orderOnDatabase?.attachmentId).toBeTruthy()
  })
})
