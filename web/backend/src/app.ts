import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import compression from 'compression'
import morgan from 'morgan'
import swaggerUi from 'swagger-ui-express'

import authRoutes from './routes/auth'
import userRoutes from './routes/users'
import bookingRoutes from './routes/bookings'
import itineraryRoutes from './routes/itinerary'
import reviewRoutes from './routes/reviews'
import destinationRoutes from './routes/destinations'
import monumentRoutes from './routes/monuments'
import hotelRoutes from './routes/hotels'
import transportRoutes from './routes/transport'
import guideRoutes from './routes/guides'
import notificationRoutes from './routes/notifications'
import trackingRoutes from './routes/tracking'
import analyticsRoutes from './routes/analytics'
import searchRoutes from './routes/search'
import systemRoutes from './routes/system'

import { errorHandler, notFound } from './middleware/errorHandler'
import { swaggerSpec } from './config/swagger'
import { morganStream } from './utils/logger'

const app = express()

// ─── Security ─────────────────────────────────────────────────────────────────
app.use(helmet())
app.disable('x-powered-by')
app.set('trust proxy', 1)

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (
  process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174'
).split(',').map(o => o.trim())

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true)
    else cb(new Error(`CORS: origin ${origin} not allowed`))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}))

// ─── Rate limiting ─────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500, standardHeaders: true, legacyHeaders: false })
const analyticsLimiter = rateLimit({ windowMs: 60 * 1000, max: 200 })

app.use('/api/v1', globalLimiter)
app.use(compression())
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))

// ─── HTTP Logging ─────────────────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', { stream: morganStream }))

// ─── Swagger API Docs ─────────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'ExploreWorld API Docs' }))
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec))

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() }))
app.get('/api/v1/health', (_req, res) => {
  // lazy import to avoid circular reference at module evaluation time
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { getIO } = require('./sockets') as typeof import('./sockets')
  const io = getIO()
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    socketConnections: io ? (io.engine as any)?.clientsCount ?? 0 : 0,
    environment: process.env.NODE_ENV || 'development',
  })
})

// ─── API v1 Routes ────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/bookings', bookingRoutes)
app.use('/api/v1/itineraries', itineraryRoutes)
app.use('/api/v1/reviews', reviewRoutes)
app.use('/api/v1/destinations', destinationRoutes)
app.use('/api/v1/monuments', monumentRoutes)
app.use('/api/v1/hotels', hotelRoutes)
app.use('/api/v1/transport', transportRoutes)
app.use('/api/v1/guides', guideRoutes)
app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/tracking', trackingRoutes)
app.use('/api/v1/analytics', analyticsLimiter, analyticsRoutes)
app.use('/api/v1/search', searchRoutes)
app.use('/api/v1/system', systemRoutes)

// ─── Legacy aliases (backward compatibility) ──────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/itineraries', itineraryRoutes)
app.use('/api/reviews', reviewRoutes)

// ─── 404 + Global error handler ───────────────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

export default app
