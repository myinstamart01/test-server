import { PrismaClient } from '@prisma/client'
import { VercelRequest, VercelResponse } from '@vercel/node'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

interface CreateUserRequest {
  name: string
  email: string
  password: string
  phone: string
  address?: string
  gender: string
  terms_accepted: boolean
  role: string
}

interface LoginRequest {
  email: string
  password: string
  role: string
}

interface JwtPayload {
  id: number
  email: string
  role: string
}

const generateJwtToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_KEY || 'fallback_secret', {
    expiresIn: '1d'
  })
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // Handle user registration
  if (req.method === 'POST' && req.url === '/api/auth/register') {
    try {
      const { 
        name, email, password, phone, 
        address, gender, terms_accepted, role 
      }: CreateUserRequest = req.body

      if (!name || !email || !password || !phone || !gender || !role || terms_accepted === undefined) {
        return res.status(400).json({
          error: 'Name, email, password, phone, gender, role and terms_accepted are required!'
        })
      }

      const isUser = await prisma.users.findFirst({
        where: {
          OR: [
            { email },
            { phone }
          ]
        }
      })

      if (isUser) {
        return res.status(409).json({
          error: 'User with this email or phone is already registered!'
        })
      }

      const salt = await bcrypt.genSalt(10)
      const hashPassword = await bcrypt.hash(password, salt)

      const createdUser = await prisma.users.create({
        data: {
          name,
          email,
          password: hashPassword,
          phone,
          address,
          gender,
          terms_accepted,
          role
        }
      })

      return res.status(201).json({
        message: 'User created successfully!',
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          phone: createdUser.phone,
          address: createdUser.address,
          gender: createdUser.gender,
          role: createdUser.role,
          terms_accepted: createdUser.terms_accepted
        }
      })
    } catch (error) {
      console.error('User registration error:', error)
      return res.status(500).json({
        error: 'Internal Server Error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  // Handle user login
  if (req.method === 'POST' && req.url === '/api/auth/login') {
    try {
      const { email, password, role }: LoginRequest = req.body

      if (!email || !password || !role) {
        return res.status(400).json({
          error: 'Email, password and role are required!'
        })
      }

      const user = await prisma.users.findFirst({
        where: { email }
      })

      if (!user || role !== user.role) {
        return res.status(401).json({
          error: 'Invalid credentials!'
        })
      }

      const isValidPassword = await bcrypt.compare(password, user.password)
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Invalid credentials!'
        })
      }

      const token = generateJwtToken({
        id: user.id,
        email: user.email,
        role: user.role
      })

      return res.status(200).json({
        message: 'Login Success!',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      })

    } catch (error) {
      console.error('Login error:', error)
      return res.status(500).json({
        error: 'Internal server error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}