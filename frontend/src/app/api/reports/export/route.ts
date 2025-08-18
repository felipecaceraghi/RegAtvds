import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'
import ExcelJS from 'exceljs'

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

export async function GET(request: NextRequest) {
  try {
    const user = verifyAuth(request)
    if (!user.role || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const activities = await prisma.activity.findMany({
      include: { user: { select: { email: true, name: true } } },
      orderBy: { timestamp: 'desc' }
    })

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('Activities')

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Usuario', key: 'userName', width: 20 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Data/Hora', key: 'timestamp', width: 20 },
      { header: 'IP', key: 'ip', width: 15 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'TxHash', key: 'txHash', width: 30 },
      { header: 'Motivo Revogacao', key: 'justification', width: 30 }
    ]

    activities.forEach((activity: any) => {
      worksheet.addRow({
        id: activity.id,
        userName: activity.user.name,
        email: activity.user.email,
        timestamp: activity.timestamp.toISOString(),
        ip: activity.ip,
        status: activity.status,
        txHash: activity.txHash,
        justification: activity.justification || ''
      })
    })

    const buffer = await workbook.xlsx.writeBuffer()

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename=relatorio-atividades.xlsx'
      }
    })

  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
