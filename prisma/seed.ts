import { PrismaClient, Role, ActivityStatus, AuditStatus } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database for test environment...')

  // Clear existing data
  await prisma.auditRequest.deleteMany()
  await prisma.activity.deleteMany()
  await prisma.user.deleteMany()

  // Create users
  const hashedPassword = await bcrypt.hash('changeme', 10)

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  })

  const regularUser = await prisma.user.create({
    data: {
      email: 'user1@example.com',
      name: 'John Doe',
      password: hashedPassword,
      role: Role.USER,
    },
  })

  const regularUser2 = await prisma.user.create({
    data: {
      email: 'user2@example.com',
      name: 'Jane Smith',
      password: hashedPassword,
      role: Role.USER,
    },
  })

  // Create activities
  const activity1 = await prisma.activity.create({
    data: {
      userId: regularUser.id,
      timestamp: new Date('2025-08-18T08:00:00Z'),
      location: 'Office Building A',
      status: ActivityStatus.ACTIVE,
    },
  })

  const activity2 = await prisma.activity.create({
    data: {
      userId: regularUser2.id,
      timestamp: new Date('2025-08-18T08:15:00Z'),
      location: 'Remote Work',
      status: ActivityStatus.ACTIVE,
    },
  })

  const activity3 = await prisma.activity.create({
    data: {
      userId: regularUser.id,
      timestamp: new Date('2025-08-17T08:30:00Z'),
      location: 'Office Building B',
      status: ActivityStatus.REVOKED,
    },
  })

  // Create audit requests
  await prisma.auditRequest.create({
    data: {
      activityId: activity1.id,
      userId: regularUser.id,
      reason: 'ATESTADO_MEDICO',
      message: 'Precisei sair mais cedo para consulta médica',
      attachments: ['https://example.com/atestado.pdf'],
      status: AuditStatus.PENDING,
    },
  })

  await prisma.auditRequest.create({
    data: {
      activityId: activity3.id,
      userId: regularUser.id,
      reason: 'PROBLEMA_TECNICO',
      message: 'Sistema de ponto eletrônico estava fora do ar',
      attachments: [],
      status: AuditStatus.APPROVED,
      adminResponse: 'Solicitação aprovada - problema técnico confirmado',
      reviewedAt: new Date(),
      reviewedBy: adminUser.id,
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log('👥 Created users:')
  console.log('   - admin@example.com / changeme (Admin)')
  console.log('   - user1@example.com / changeme (User)')
  console.log('   - user2@example.com / changeme (User)')
  console.log('📝 Created sample activities and audit requests')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
