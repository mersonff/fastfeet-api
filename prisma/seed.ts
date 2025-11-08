import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Criar admin
  const adminPassword = await hash('admin123', 8)

  const admin = await prisma.user.upsert({
    where: { cpf: '00000000000' },
    update: {},
    create: {
      name: 'Admin FastFeet',
      cpf: '00000000000',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  console.log('✅ Admin created:', { id: admin.id, cpf: admin.cpf })

  // Criar um entregador de exemplo
  const deliverymanPassword = await hash('deliveryman123', 8)

  const deliveryman = await prisma.user.upsert({
    where: { cpf: '11111111111' },
    update: {},
    create: {
      name: 'João Entregador',
      cpf: '11111111111',
      password: deliverymanPassword,
      role: 'DELIVERYMAN',
    },
  })

  console.log('✅ Deliveryman created:', { id: deliveryman.id, cpf: deliveryman.cpf })

  // Criar um destinatário de exemplo
  const existingRecipient = await prisma.recipient.findFirst({
    where: { email: 'john.doe@example.com' },
  })

  const recipient = existingRecipient || await prisma.recipient.create({
    data: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      street: 'Rua Exemplo',
      number: '123',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234567',
      latitude: -23.550520,
      longitude: -46.633308,
    },
  })

  console.log('✅ Recipient created:', { id: recipient.id, email: recipient.email })

  console.log('🎉 Seed completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
