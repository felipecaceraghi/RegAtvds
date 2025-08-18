import 'reflect-metadata'
import express from 'express'
import serverless from 'serverless-http'
import bodyParser from 'body-parser'
import { register, login, me } from './auth.controller'
import { Request, Response } from 'express'

const app = express()
app.use(bodyParser.json())

app.post('/api/auth/register', register)
app.post('/api/auth/login', login)
app.get('/api/auth/me', me)

// health
app.get('/api/health', (req: Request, res: Response) => res.json({ ok: true }))

export const handler = serverless(app)

// local dev
if (require.main === module) {
  const port = process.env.PORT || 3333
  app.listen(port, () => console.log(`Auth service listening on ${port}`))
}
