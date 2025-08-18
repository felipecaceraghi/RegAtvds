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

// GET endpoint for admin to list all registrations
export async function GET(request: NextRequest) {
  try {
    const user = verifyAuth(request)
    if (!user.role || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const activities = await prisma.activity.findMany({
      include: { 
        user: { 
          select: { 
            id: true, 
            email: true, 
            name: true 
          } 
        } 
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(activities)
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error listing activities:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
