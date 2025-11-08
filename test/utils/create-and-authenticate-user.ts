import { INestApplication } from '@nestjs/common'
import { hash } from 'bcryptjs'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import request from 'supertest'

export async function createAndAuthenticateUser(
  app: INestApplication,
  role: 'ADMIN' | 'DELIVERYMAN' = 'ADMIN',
) {
  const prisma = app.get(PrismaService)

  const cpf = role === 'ADMIN' ? '52998224725' : '11144477735'
  const password = '123456'

  await prisma.user.create({
    data: {
      name: role === 'ADMIN' ? 'Admin Test' : 'Deliveryman Test',
      cpf,
      password: await hash(password, 8),
      role,
    },
  })

  const authResponse = await request(app.getHttpServer())
    .post('/sessions')
    .send({
      cpf,
      password,
    })

  if (authResponse.statusCode !== 201) {
    throw new Error(
      `Failed to authenticate: ${authResponse.statusCode} - ${JSON.stringify(authResponse.body)}`,
    )
  }

  const { access_token } = authResponse.body

  if (!access_token) {
    throw new Error(
      `No access token in response: ${JSON.stringify(authResponse.body)}`,
    )
  }

  return {
    accessToken: access_token,
    userId: authResponse.body.userId,
  }
}
