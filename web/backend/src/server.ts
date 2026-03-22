import { createServer } from 'http'
import { Server } from 'socket.io'
import app from './app'
import { connectDB } from './config/database'
import { setIO } from './sockets'
import { initTrackingSocket } from './sockets/trackingSocket'
import { initBookingSocket } from './sockets/bookingSocket'
import { initAdminSocket } from './sockets/adminSocket'
import { initNotificationSocket } from './sockets/notificationSocket'
import { startCronJobs } from './jobs/cronJobs'
import { getFirebaseAdmin } from './config/firebase'
import { verifyAccessToken } from './config/jwt'
import { ensureDevAdminUser } from './utils/bootstrapAdmin'
import { logger } from './utils/logger'

const PORT = Number(process.env.PORT) || 5000

const allowedOrigins = (
  process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174'
).split(',').map(o => o.trim())

async function start(): Promise<void> {
  // ─── Database ──────────────────────────────────────────────────────────────
  try {
    await connectDB()
    await ensureDevAdminUser()
  } catch (err) {
    logger.warn('Starting server WITHOUT database — DB-dependent routes will return 503')
  }

  // ─── Firebase Admin (lazy, graceful) ──────────────────────────────────────
  try {
    getFirebaseAdmin()
  } catch {
    logger.warn('Firebase Admin SDK not initialised — FCM push and Firebase auth bridge are disabled')
  }

  // ─── HTTP + Socket.io ─────────────────────────────────────────────────────
  const httpServer = createServer(app)

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 30_000,
    pingInterval: 25_000,
    maxHttpBufferSize: 1e6,
  })

  // JWT socket auth middleware (applied to every namespace)
  io.use((socket, next) => {
    const token =
      (socket.handshake.auth as Record<string, string>)?.token ||
      (socket.handshake.headers.authorization as string | undefined)?.replace('Bearer ', '')

    if (!token) {
      // Allow unauthenticated for public namespaces (tracking read-only)
      socket.data.userId = null
      socket.data.role = 'guest'
      return next()
    }

    try {
      const payload = verifyAccessToken(token)
      socket.data.userId = payload.userId
      socket.data.role = payload.role
      next()
    } catch {
      next(new Error('Authentication failed: invalid or expired token'))
    }
  })

  // ─── Namespaces ───────────────────────────────────────────────────────────
  initTrackingSocket(io.of('/tracking'))
  initBookingSocket(io.of('/bookings'))
  initAdminSocket(io.of('/admin'))
  initNotificationSocket(io.of('/alerts'))

  setIO(io)

  // ─── Cron jobs ────────────────────────────────────────────────────────────
  startCronJobs()

  // ─── Listen ───────────────────────────────────────────────────────────────
  httpServer.listen(PORT, () => {
    logger.info(`🚀 ExploreWorld API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`)
    logger.info(`📖 Swagger docs at http://localhost:${PORT}/api-docs`)
    logger.info(`🔌 Socket.io ready on /tracking /bookings /admin /alerts`)
  })

  // ─── Graceful shutdown ────────────────────────────────────────────────────
  const shutdown = (signal: string) => {
    logger.info(`${signal} received — shutting down gracefully`)
    io.close()
    httpServer.close(() => {
      logger.info('HTTP server closed')
      process.exit(0)
    })
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled rejection:', reason)
    httpServer.close(() => process.exit(1))
  })
}

start().catch(err => { logger.error('Fatal startup error:', err); process.exit(1) })
