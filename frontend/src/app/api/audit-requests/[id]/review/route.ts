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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = verifyAuth(request)
    if (!user.role || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { status, adminResponse } = await request.json()
    const resolvedParams = await params
    const requestId = resolvedParams.id

    const auditRequest = await prisma.auditRequest.update({
      where: { id: requestId },
      data: {
        status,
        adminResponse,
        reviewedBy: user.sub,
        reviewedAt: new Date()
      },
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
      }
    })

    return NextResponse.json(auditRequest)
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error reviewing audit request:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
