import { VercelRequest, VercelResponse } from '@vercel/node'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // Skip authentication for index route
  if (req.method === 'GET') {
    try {
      // Simple connection test without exposing data
      await prisma.$connect()
      
      return res.status(200).json({
        status: 'success',
        message: 'Welcome to the API',
        version: '1.0.0',
        endpoints: {
          auth: {
            register: '/api/auth/register [POST]',
            login: '/api/auth/login [POST]'
          },
          products: {
            list: '/api/products [GET]',
            create: '/api/products [POST]',
            getById: '/api/products?id={id} [GET]'
          },
          categories: {
            create: '/api/categories [POST]'
          }
        }
      })
    } catch (error) {
      console.error('Health check error:', error)
      return res.status(500).json({
        status: 'error',
        message: 'Service unavailable'
      })
    } finally {
      await prisma.$disconnect()
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}