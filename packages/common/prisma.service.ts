import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'
import path from 'path'

// load repo root .env when running locally
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

let prisma: PrismaClient | null = null

export function getPrisma() {
  if (!prisma) prisma = new PrismaClient()
  return prisma
}
