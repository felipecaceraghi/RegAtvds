import 'reflect-metadata'
import express from 'express'
import serverless from 'serverless-http'
import bodyParser from 'body-parser'
import ExcelJS from 'exceljs'
// require absolute to ensure runtime resolution
const { getPrisma } = require('@regatvds/common')
import { Request, Response } from 'express'

const app = express()
app.use(bodyParser.json())

app.get('/api/reports/user/:id', async (req: Request, res: Response) => {
  const { id } = req.params
  const prisma = getPrisma()
  const rows = await prisma.activity.findMany({ where: { userId: id }, orderBy: { timestamp: 'desc' } })
  return res.json(rows)
})

app.get('/api/reports/export', async (req: Request, res: Response) => {
  const { start, end } = req.query
  const prisma = getPrisma()
  const where: any = {}
  if (start || end) where.timestamp = {}
  if (start) where.timestamp.gte = new Date(String(start))
  if (end) where.timestamp.lte = new Date(String(end))
  const rows = await prisma.activity.findMany({ where, include: { user: true }, orderBy: { timestamp: 'desc' } })

  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Activities')
  sheet.columns = [
    { header: 'id', key: 'id' },
    { header: 'timestamp', key: 'timestamp' },
    { header: 'user.email', key: 'email' },
    { header: 'ip', key: 'ip' },
    { header: 'status', key: 'status' }
  ]

  rows.forEach((r: any) => sheet.addRow({ id: r.id, timestamp: r.timestamp, email: r.user?.email, ip: r.ip, status: r.status }))

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition', 'attachment; filename="activities.xlsx"')
  await workbook.xlsx.write(res)
  res.end()
})

app.get('/api/health', (req, res) => res.json({ ok: true }))

export const handler = serverless(app)

if (require.main === module) {
  const port = process.env.PORT || 3335
  app.listen(port, () => console.log(`Reports service listening on ${port}`))
}
