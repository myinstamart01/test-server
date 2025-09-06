import { PrismaClient } from '@prisma/client'
import { VercelRequest, VercelResponse } from '@vercel/node'

const prisma = new PrismaClient()

interface ProductRequest {
  name: string
  description: string
  price: number
  discount_price?: number
  stock?: number
  brand?: string
  image_url?: string
  rating?: number
  num_reviews?: number
  category_id: number
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // POST - Add Product
  if (req.method === 'POST') {
    try {
      const {
        name,
        description,
        price,
        discount_price,
        stock,
        brand,
        image_url,
        rating,
        num_reviews,
        category_id
      }: ProductRequest = req.body

      if (!name || !description || !price || !category_id) {
        return res.status(400).json({
          error: 'name, description, price, and category id are required!'
        })
      }

      const isCategory = await prisma.categories.findUnique({
        where: { id: category_id }
      })

      if (!isCategory) {
        return res.status(400).json({
          error: 'Category not found!'
        })
      }

      const addedProduct = await prisma.products.create({
        data: {
          name,
          description,
          price: typeof price === 'string' ? parseFloat(price) : price,
          discount_price: discount_price ? parseFloat(discount_price.toString()) : null,
          stock,
          brand,
          image_url,
          is_available: true,
          rating: rating ? parseFloat(rating.toString()) : null,
          num_reviews,
          category_id
        }
      })

      return res.status(201).json({
        message: 'Product Added!',
        product: addedProduct
      })
    } catch (error) {
      console.error('Product creation error:', error)
      return res.status(500).json({
        error: 'Internal server error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  // GET - Get All Products
  if (req.method === 'GET' && !req.query.id) {
    try {
      const products = await prisma.products.findMany({
        include: {
          category: {
            select: {
              id: true,
              name: true
            }
          }
        }
      })

      if (products.length === 0) {
        return res.status(404).json({
          error: 'No products found!'
        })
      }

      return res.status(200).json({
        message: 'Products fetched Successfully!',
        products
      })
    } catch (error) {
      console.error('Products fetch error:', error)
      return res.status(500).json({
        error: 'Internal Server Error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  // GET - Get Product by ID
  if (req.method === 'GET' && req.query.id) {
    try {
      const productId = parseInt(req.query.id as string)

      if (!productId || isNaN(productId)) {
        return res.status(400).json({ error: 'Valid product id is required!' })
      }

      const product = await prisma.products.findUnique({
        where: { id: productId },
        include: {
          category: {
            select: {
              id: true,
              name: true
            }
          }
        }
      })

      if (!product) {
        return res.status(404).json({ error: 'Product not found!' })
      }

      return res.status(200).json({ product })
    } catch (error) {
      console.error('Product fetch error:', error)
      return res.status(500).json({
        error: 'Internal Server Error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  // PUT - Update Product
  if (req.method === 'PUT' && req.query.id) {
    try {
      const productId = parseInt(req.query.id as string)
      const {
        name,
        description,
        price,
        discount_price,
        stock,
        brand,
        image_url,
        rating,
        num_reviews,
        category_id
      }: ProductRequest = req.body

      if (!productId || isNaN(productId)) {
        return res.status(400).json({ error: 'Valid product id is required!' })
      }

      const product = await prisma.products.findUnique({
        where: { id: productId }
      })

      if (!product) {
        return res.status(404).json({ error: 'Product not found!' })
      }

      const updatedProduct = await prisma.products.update({
        where: { id: productId },
        data: {
          name,
          description,
          price: typeof price === 'string' ? parseFloat(price) : price,
          discount_price: discount_price ? parseFloat(discount_price.toString()) : null,
          stock,
          brand,
          image_url,
          is_available: true,
          rating: rating ? parseFloat(rating.toString()) : null,
          num_reviews,
          category_id
        }
      })

      return res.status(200).json({
        message: 'Product Updated!',
        product: updatedProduct
      })
    } catch (error) {
      console.error('Product update error:', error)
      return res.status(500).json({
        error: 'Internal server error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  // DELETE - Delete Product
  if (req.method === 'DELETE' && req.query.id) {
    try {
      const productId = parseInt(req.query.id as string)

      if (!productId || isNaN(productId)) {
        return res.status(400).json({ error: 'Valid product id is required!' })
      }

      const product = await prisma.products.findUnique({
        where: { id: productId }
      })

      if (!product) {
        return res.status(404).json({ error: 'Product not found!' })
      }

      await prisma.products.delete({
        where: { id: productId }
      })

      return res.status(200).json({ message: 'Product deleted successfully!' })
    } catch (error) {
      console.error('Product deletion error:', error)
      return res.status(500).json({
        error: 'Internal server error!',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    }
  }

  return res.status(405).json({ error: 'Method not allowed!' })
}