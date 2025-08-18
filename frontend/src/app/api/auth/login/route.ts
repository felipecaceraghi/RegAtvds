import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'changeme'
const APP_ENV = process.env.APP_ENV || 'production'

// Função para verificar se estamos em ambiente de teste
const isTestEnv = () => APP_ENV === 'test' || APP_ENV === 'development'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    const clientIP = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     '127.0.0.1'
    const userAgent = request.headers.get('user-agent') || ''

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    // Normalizar IP para uso consistente
    const normalizedIP = clientIP.includes('::ffff:') ? clientIP.replace('::ffff:', '') : clientIP

    // Verificar se é dispositivo touch (apenas em produção)
    if (!isTestEnv()) {
      const isTouchDevice = /Android|iPhone|iPad|iPod|BlackBerry|Windows Phone/i.test(userAgent)
      if (isTouchDevice) {
        return NextResponse.json({ error: 'Touch devices are not allowed' }, { status: 403 })
      }
    }

    // Verificar whitelist de IPs (apenas em produção)
    if (!isTestEnv()) {
      const allowedIPs = ['127.0.0.1', '::1', 'localhost']
      
      if (!allowedIPs.includes(normalizedIP) && !allowedIPs.includes(clientIP)) {
        return NextResponse.json({ error: 'IP not whitelisted' }, { status: 403 })
      }
    }

    // Verificar limites diários (apenas em produção)
    if (!isTestEnv()) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      // Verificar se já existe registro hoje para este usuário
      const existingUserActivity = await prisma.activity.findFirst({
        where: {
          userId: user.id,
          timestamp: {
            gte: today,
            lt: tomorrow
          },
          status: { not: 'REVOKED' }
        }
      })

      if (existingUserActivity) {
        return NextResponse.json({ error: 'User already registered today' }, { status: 409 })
      }

      // Verificar se já existe registro hoje para este IP
      const existingIPActivity = await prisma.activity.findFirst({
        where: {
          ip: normalizedIP,
          timestamp: {
            gte: today,
            lt: tomorrow
          },
          status: { not: 'REVOKED' }
        }
      })

      if (existingIPActivity) {
        return NextResponse.json({ error: 'IP already registered today' }, { status: 409 })
      }
    }

    // Criar registro de atividade no momento do login
    const activity = await prisma.activity.create({
      data: {
        userId: user.id,
        ip: normalizedIP,
        timestamp: new Date(),
        txHash: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        status: 'ON_TIME'
      }
    })

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '8h' }
    )

    return NextResponse.json({ 
      token, 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isAdmin: user.isAdmin
      },
      activity: {
        id: activity.id,
        timestamp: activity.timestamp,
        txHash: activity.txHash,
        message: 'Atividade registrada com sucesso!'
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
