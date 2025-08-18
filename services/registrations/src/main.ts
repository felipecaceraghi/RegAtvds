import 'reflect-metadata'
import express from 'express'
import serverless from 'serverless-http'
import bodyParser from 'body-parser'
// require absolute to ensure runtime resolution
const { getPrisma } = require('@regatvds/common')
import crypto from 'crypto'
import { Request, Response } from 'express'
import { authMiddleware } from './auth.middleware'

const app = express()
app.use(bodyParser.json())

const IP_WHITELIST = (process.env.IP_WHITELIST || '127.0.0.1,::1,::ffff:127.0.0.1').split(',').map(s => s.trim())

function isTouchDevice(userAgent: string | undefined) {
  if (!userAgent) return false
  const ua = userAgent.toLowerCase()
  return /touch|mobile|ipad|android/.test(ua)
}

app.post('/api/registrations', authMiddleware, async (req: Request, res: Response) => {
  // normalize IP: prefer X-Forwarded-For first entry, then req.ip or connection remoteAddress
  let ipRaw = ''
  if (req.headers['x-forwarded-for']) {
    ipRaw = String(req.headers['x-forwarded-for']).split(',')[0].trim()
  } else if (req.ip) {
    ipRaw = String(req.ip)
  } else if ((req as any).connection && (req as any).connection.remoteAddress) {
    ipRaw = String((req as any).connection.remoteAddress)
  }
  const ip = ipRaw
  const userAgent = req.headers['user-agent']

  if (!IP_WHITELIST.includes(String(ip))) return res.status(403).json({ message: 'ip not allowed' })
  if (isTouchDevice(userAgent)) return res.status(403).json({ message: 'touch devices not allowed' })

  const { userId } = req.body
  if (!userId) return res.status(400).json({ message: 'userId required' })

  const todayStart = new Date()
  todayStart.setHours(0,0,0,0)
  const todayEnd = new Date()
  todayEnd.setHours(23,59,59,999)

  // check ip
  const prisma = getPrisma()
  const ipCount = await prisma.activity.count({ where: { ip: String(ip), timestamp: { gte: todayStart, lte: todayEnd } } })
  if (ipCount > 0) return res.status(429).json({ message: 'ip already registered today' })

  // check user
  const userCount = await prisma.activity.count({ where: { userId, timestamp: { gte: todayStart, lte: todayEnd } } })
  if (userCount > 0) return res.status(429).json({ message: 'user already registered today' })

  // create txHash
  const txHash = crypto.createHash('sha256').update(userId + Date.now().toString() + String(ip)).digest('hex')

  const activity = await prisma.activity.create({ data: { userId, ip: String(ip), txHash } })
  return res.status(201).json({ id: activity.id, txHash })
})

// admin endpoints
app.get('/api/registrations', authMiddleware, async (req: Request, res: Response) => {
  const requester = (req as any).user
  if (requester.role !== 'ADMIN') return res.status(403).json({ message: 'forbidden' })
  const { start, end } = req.query
  const where: any = {}
  if (start || end) where.timestamp = {}
  if (start) where.timestamp.gte = new Date(String(start))
  if (end) where.timestamp.lte = new Date(String(end))
  const prisma = getPrisma()
  const rows = await prisma.activity.findMany({ where, include: { user: true }, orderBy: { timestamp: 'desc' } })
  return res.json(rows)
})

app.patch('/api/registrations/:id/revoke', authMiddleware, async (req: Request, res: Response) => {
  const requester = (req as any).user
  if (requester.role !== 'ADMIN') return res.status(403).json({ message: 'forbidden' })
  const { id } = req.params
  const { justification } = req.body
  const prisma = getPrisma()
  const updated = await prisma.activity.update({ where: { id }, data: { status: 'REVOKED', justification, revokedBy: requester.id, revokedAt: new Date() } })
  return res.json(updated)
})

  app.get('/api/health', (req: Request, res: Response) => res.json({ ok: true }))

export const handler = serverless(app)

if (require.main === module) {
  const port = process.env.PORT || 3334
  app.listen(port, () => console.log(`Registrations service listening on ${port}`))
}
