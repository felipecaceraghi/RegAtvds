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

// GET endpoint for listing registrations (admin sees all, users see their own)
export async function GET(request: NextRequest) {
  try {
    const user = verifyAuth(request)
    
    let whereClause = {}
    if (user.role !== 'ADMIN') {
      // Regular users only see their own activities
      whereClause = { userId: user.sub }
    }

    const activities = await prisma.activity.findMany({
      where: whereClause,
      include: { 
        user: { 
          select: { 
            id: true, 
            email: true, 
            name: true 
          } 
        } 
      },
      orderBy: { timestamp: 'desc' }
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
