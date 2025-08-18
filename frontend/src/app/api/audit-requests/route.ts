import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'changeme'

function verifyAuth(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Unauthorized')
  }

  const token = authHeader.substring(7)
  return jwt.verify(token, JWT_SECRET) as any
}

// POST - Criar solicitação de auditoria
export async function POST(request: NextRequest) {
  try {
    const user = verifyAuth(request)
    const { activityId, reason, message, attachments } = await request.json()

    // Verificar se a atividade pertence ao usuário
    const activity = await prisma.activity.findFirst({
      where: {
        id: activityId,
        userId: user.sub
      }
    })

    if (!activity) {
      return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
    }

    // Verificar se já existe solicitação pendente para esta atividade
    const existingRequest = await prisma.auditRequest.findFirst({
      where: {
        activityId,
        status: 'PENDING'
      }
    })

    if (existingRequest) {
      return NextResponse.json({ error: 'Já existe uma solicitação pendente para esta atividade' }, { status: 409 })
    }

    const auditRequest = await prisma.auditRequest.create({
      data: {
        activityId,
        userId: user.sub,
        reason: reason,
        message: message || '',
        attachments: attachments || [],
        status: 'PENDING'
      }
    })

    return NextResponse.json(auditRequest, { status: 201 })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error creating audit request:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

// GET - Listar solicitações (admin ou do usuário)
export async function GET(request: NextRequest) {
  try {
    const user = verifyAuth(request)
    
    let auditRequests

    if (user.role === 'ADMIN') {
      // Admin vê todas as solicitações
      auditRequests = await prisma.auditRequest.findMany({
        include: {
          user: {
            select: {
              id: true,
              email: true
            }
          },
          activity: {
            select: {
              id: true,
              timestamp: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    } else {
      // Usuário vê apenas suas solicitações
      auditRequests = await prisma.auditRequest.findMany({
        where: { userId: user.sub },
        include: {
          activity: {
            select: {
              id: true,
              timestamp: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    }

    return NextResponse.json(auditRequests)
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error listing audit requests:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
