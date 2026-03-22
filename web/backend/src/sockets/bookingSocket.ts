import { Namespace, Socket } from 'socket.io'
import { logger } from '../utils/logger'

export function initBookingSocket(ns: Namespace): void {
  ns.on('connection', (socket: Socket) => {
    logger.debug(`[/bookings] connected: ${socket.id}`)

    // Tourist/admin joins a specific booking room to get live updates
    socket.on('booking:join', ({ bookingId }: { bookingId: string }) => {
      if (!bookingId) return
      socket.join(`booking:${bookingId}`)
      logger.debug(`[/bookings] ${socket.id} joined room booking:${bookingId}`)
    })

    socket.on('booking:leave', ({ bookingId }: { bookingId: string }) => {
      socket.leave(`booking:${bookingId}`)
    })

    socket.on('disconnect', () => {
      logger.debug(`[/bookings] disconnected: ${socket.id}`)
    })
  })
}

/**
 * Emit a booking lifecycle event to all parties in the booking room.
 * Called from bookingsController after DB updates.
 */
export function emitBookingEvent(
  io: { of: (nsp: string) => Namespace },
  event: string,
  bookingId: string,
  data: Record<string, unknown>
): void {
  io.of('/bookings').to(`booking:${bookingId}`).emit(event, {
    ...data, bookingId, timestamp: new Date().toISOString(),
  })

  // Also push to admin namespace for live feed
  io.of('/admin').emit('booking:new', {
    ...data, bookingId, event, timestamp: new Date().toISOString(),
  })
}
