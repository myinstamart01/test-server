import { VercelRequest, VercelResponse } from '@vercel/node'
import * as nodemailer from 'nodemailer'
import Mail from 'nodemailer/lib/mailer'

interface OTPStore {
  [key: string]: {
    otp: string
    expiry: number
  }
}

interface EmailRequest {
  email: string
}

interface OTPVerifyRequest {
  email: string
  OTP: string
}

// In-memory OTP store (Note: This will reset on each deployment)
let otpStore: OTPStore = {}

// Transporter configuration
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.GOOGLE_EMAIL,
    pass: process.env.GOOGLE_APP_PASSWORD
  }
})

// OTP Generator
const generateOTP = (length: number): string => {
  let otp = ''
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10)
  }
  return otp
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method === 'POST' && req.url === '/api/mail/send') {
    try {
      const { email }: EmailRequest = req.body

      if (!email) {
        return res.status(400).json({
          error: 'Email is required!'
        })
      }

      const otp = generateOTP(6)

      // Store OTP with 5 minute expiry
      otpStore[email] = {
        otp: otp.toString(),
        expiry: Date.now() + 5 * 60 * 1000
      }

      const mailOptions: Mail.Options = {
        from: process.env.GOOGLE_EMAIL,
        to: email,
        subject: 'Your OTP Code',
        html: `<h3>VERIFY YOUR OTP</h3><p><b>${otp}</b></p><p>Valid for 5 minutes.</p>`
      }

      const info = await transporter.sendMail(mailOptions)

      return res.status(200).json({
        message: 'Email Sent Successfully!',
        info: info
      })

    } catch (error) {
      console.error('Email sending error:', error)
      return res.status(400).json({
        error: 'Error while sending email!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  if (req.method === 'POST' && req.url === '/api/mail/verify') {
    try {
      const { email, OTP }: OTPVerifyRequest = req.body

      if (!email || !OTP) {
        return res.status(400).json({
          error: 'Email and OTP are required!'
        })
      }

      const storedData = otpStore[email]

      if (!storedData) {
        return res.status(400).json({
          error: 'No OTP found for this email!'
        })
      }

      if (Date.now() > storedData.expiry) {
        delete otpStore[email]
        return res.status(400).json({
          error: 'OTP has expired!'
        })
      }

      if (storedData.otp !== OTP) {
        return res.status(400).json({
          error: 'Invalid OTP!'
        })
      }

      // Clear OTP after successful verification
      delete otpStore[email]

      return res.status(200).json({
        message: 'OTP verified successfully!'
      })

    } catch (error) {
      console.error('OTP verification error:', error)
      return res.status(400).json({
        error: 'Error during OTP verification',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}