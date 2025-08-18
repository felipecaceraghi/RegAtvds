// load environment from repo root .env so Prisma can find DATABASE_URL when services run separately
try { require('dotenv').config({ path: '/workspaces/RegAtvds/.env' }) } catch (e) {}

const { PrismaClient } = require('@prisma/client')

let prisma = null

function getPrisma() {
  if (!prisma) prisma = new PrismaClient()
  return prisma
}

module.exports = { getPrisma }
