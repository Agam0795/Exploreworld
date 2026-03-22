import { Namespace, Socket } from 'socket.io'
import { logger } from '../utils/logger'

interface ChatMessage {
  senderId: string
  senderName: string
  content: string
  type: 'text' | 'image' | 'file'
  timestamp?: string
}

export function initNotificationSocket(ns: Namespace): void {
  ns.on('connection', (socket: Socket) => {
    logger.debug(`[/alerts] connected: ${socket.id}`)

    // Join a chat room for tourist ↔ guide messaging (tied to a booking)
    socket.on('chat:join', ({ bookingId }: { bookingId: string }) => {
      socket.join(`chat:${bookingId}`)
    })

    socket.on('message:send', (data: ChatMessage & { bookingId: string }) => {
      const { bookingId, ...msg } = data
      if (!bookingId) return

      const payload = { ...msg, timestamp: msg.timestamp || new Date().toISOString() }

      // Broadcast to everyone in the chat room
      socket.to(`chat:${bookingId}`).emit('message:receive', payload)

      // Send delivery receipt back to sender
      socket.emit('message:delivered', { bookingId, timestamp: payload.timestamp })
    })

    socket.on('typing:start', ({ bookingId, userId }: { bookingId: string; userId: string }) => {
      socket.to(`chat:${bookingId}`).emit('typing:start', { userId })
    })

    socket.on('typing:stop', ({ bookingId, userId }: { bookingId: string; userId: string }) => {
      socket.to(`chat:${bookingId}`).emit('typing:stop', { userId })
    })

    socket.on('message:read', ({ bookingId, messageId }: { bookingId: string; messageId: string }) => {
      socket.to(`chat:${bookingId}`).emit('message:read', { messageId, timestamp: new Date().toISOString() })
    })

    socket.on('disconnect', () => {
      logger.debug(`[/alerts] disconnected: ${socket.id}`)
    })
  })
}
