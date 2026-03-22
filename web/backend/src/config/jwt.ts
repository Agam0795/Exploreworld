import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'ew_super_secret_change_in_production'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'ew_refresh_secret_change_in_production'

export interface JwtPayload { userId: string; email: string; role: string }

export const signAccessToken = (payload: JwtPayload): string =>
  jwt.sign(payload, SECRET, { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] })

export const signRefreshToken = (payload: JwtPayload): string =>
  jwt.sign(payload, REFRESH_SECRET, { expiresIn: '30d' })

export const verifyAccessToken = (token: string): JwtPayload =>
  jwt.verify(token, SECRET) as JwtPayload

export const verifyRefreshToken = (token: string): JwtPayload =>
  jwt.verify(token, REFRESH_SECRET) as JwtPayload
