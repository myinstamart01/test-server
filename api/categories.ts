import { PrismaClient } from '@prisma/client'
import { VercelRequest, VercelResponse } from '@vercel/node'

const prisma = new PrismaClient()

interface CategoryRequest {
  name: string
  description?: string
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { name, description }: CategoryRequest = req.body
    console.log('Incoming Data==========', req.body)
    
    if (!name) {
      return res.status(400).json({
        error: 'Category name is required'
      })
    }

    const isExist = await prisma.categories.findFirst({ 
      where: { name } 
    })

    if (isExist) {
      return res.status(400).json({
        error: 'Category name already exists!'
      })
    }

    const createdCategory = await prisma.categories.create({
      data: {
        name,
        description,
        createdAt: new Date()
      }
    })

    return res.status(201).json({
      message: 'Category created Successfully!',
      details: createdCategory
    })
  } catch (error) {
    console.error('Category creation error:', error)
    return res.status(500).json({
      error: 'Internal Server Error!',
      details: error instanceof Error ? error.message : 'Unknown error occurred'
    })
  }
}