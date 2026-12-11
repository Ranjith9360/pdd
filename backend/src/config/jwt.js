import jwt from 'jsonwebtoken'
import { config } from './config.js'

/**
 * Generate JWT Token
 */
export const generateToken = (userId) => {
  return jwt.sign({ userId }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRE,
  })
}

/**
 * Verify JWT Token
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.JWT_SECRET)
  } catch (error) {
    return null
  }
}

/**
 * Decode JWT Token without verification
 */
export const decodeToken = (token) => {
  return jwt.decode(token)
}

export { config }
