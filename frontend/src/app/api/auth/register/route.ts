import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const { email, password, photoUrl, scheduledStartTime } = await request.json()

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ message: 'User already exists' }, { status: 400 })
    }

    const hash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { email, password: hash, photoUrl, scheduledStartTime }
    })

    return NextResponse.json({ id: user.id, email: user.email })
  } catch (error) {
    return NextResponse.json({ message: 'Internal error' }, { status: 500 })
  }
}
