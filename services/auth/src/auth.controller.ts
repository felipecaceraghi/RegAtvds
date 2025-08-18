import { UsersService } from './users.service'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { Request, Response } from 'express'

const users = new UsersService()
const JWT_SECRET = process.env.JWT_SECRET || 'changeme'

export async function register(req: Request, res: Response) {
  const { email, password, photoUrl, scheduledStartTime } = req.body
  if (!email || !password) return res.status(400).json({ message: 'email and password required' })
  const exists = await users.findByEmail(email)
  if (exists) return res.status(409).json({ message: 'email exists' })
  const user = await users.create(email, password, photoUrl, scheduledStartTime)
  return res.status(201).json({ id: user.id, email: user.email })
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'email and password required' })
  const user = await users.findByEmail(email)
  if (!user) return res.status(401).json({ message: 'invalid credentials' })
  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return res.status(401).json({ message: 'invalid credentials' })
  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' })
  return res.json({ access_token: token })
}

export function me(req: Request, res: Response) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ message: 'unauthorized' })
  const token = auth.replace('Bearer ', '')
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    return res.json(payload)
  } catch (e) {
    return res.status(401).json({ message: 'unauthorized' })
  }
}
