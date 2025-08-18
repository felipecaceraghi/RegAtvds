import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'changeme'

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ message: 'unauthorized' })
  const token = auth.replace('Bearer ', '')
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any
    // attach to req
    ;(req as any).user = { id: payload.sub, role: payload.role }
    return next()
  } catch (e) {
    return res.status(401).json({ message: 'unauthorized' })
  }
}
