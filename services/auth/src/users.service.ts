// use relative require to common runtime prisma wrapper
const { getPrisma } = require('@regatvds/common')
import bcrypt from 'bcrypt'

export class UsersService {
  async create(email: string, password: string, photoUrl?: string, scheduledStartTime?: string) {
  const hash = await bcrypt.hash(password, 10)
  const prisma = getPrisma()
  return prisma.user.create({ data: { email, password: hash, photoUrl, scheduledStartTime } })
  }

  async findByEmail(email: string) {
  const prisma = getPrisma()
  return prisma.user.findUnique({ where: { email } })
  }

  async findById(id: string) {
  const prisma = getPrisma()
  return prisma.user.findUnique({ where: { id } })
  }
}
