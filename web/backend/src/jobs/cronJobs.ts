import cron from 'node-cron'
import { Booking } from '../models/Booking'
import { Monument } from '../models/Monument'
import { flushAnalyticsQueue } from '../services/analyticsService'
import { sendEmail, bookingConfirmedEmail } from '../services/emailService'
import { sendToUser } from '../services/pushNotification'
import { logger } from '../utils/logger'

export function startCronJobs(): void {
  // ─── Flush analytics queue every 5 minutes ──────────────────────────────────
  cron.schedule('*/5 * * * *', async () => {
    const count = await flushAnalyticsQueue()
    if (count > 0) logger.debug(`Cron: flushed ${count} analytics events`)
  })

  // ─── Check-in reminders — daily at 9:00 AM ──────────────────────────────────
  cron.schedule('0 9 * * *', async () => {
    try {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const dayStart = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate())
      const dayEnd = new Date(dayStart.getTime() + 86400000)

      const bookings = await Booking.find({
        status: 'confirmed',
        checkIn: { $gte: dayStart, $lt: dayEnd },
      }).populate('user', 'name email fcmToken')

      for (const b of bookings) {
        const user = b.user as unknown as { _id: string; name: string; email: string }
        await sendToUser(String(user._id), {
          title: 'Check-in Tomorrow! 🏨',
          body: `Your booking for ${b.itemName} is tomorrow. Get ready!`,
          type: 'booking_confirmed',
          data: { bookingId: String(b._id), bookingRef: b.bookingRef },
        })
        if (user.email) {
          await sendEmail({
            to: user.email,
            subject: `Check-in Reminder: ${b.itemName}`,
            html: bookingConfirmedEmail({
              userName: user.name,
              bookingRef: b.bookingRef,
              itemName: b.itemName,
              checkIn: b.checkIn?.toLocaleDateString() || '',
              totalPrice: `${b.currency} ${b.totalPrice}`,
            }),
          })
        }
      }
      logger.info(`Cron: sent ${bookings.length} check-in reminders`)
    } catch (err) {
      logger.error('Cron: check-in reminders error:', err)
    }
  })

  // ─── Review prompts — every hour ────────────────────────────────────────────
  cron.schedule('0 * * * *', async () => {
    try {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000)
      const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000)

      const recentlyCompleted = await Booking.find({
        status: 'completed',
        updatedAt: { $gte: threeHoursAgo, $lt: twoHoursAgo },
      }).populate('user', '_id name')

      for (const b of recentlyCompleted) {
        const user = b.user as unknown as { _id: string; name: string }
        await sendToUser(String(user._id), {
          title: 'How was your experience? ⭐',
          body: `Share a review for ${b.itemName} and earn loyalty points!`,
          type: 'review_reminder',
          data: { bookingId: String(b._id), itemId: b.itemId, itemType: b.type },
        })
      }
    } catch (err) {
      logger.error('Cron: review prompts error:', err)
    }
  })

  // ─── Reset monument current capacity at midnight ─────────────────────────────
  cron.schedule('0 0 * * *', async () => {
    try {
      await Monument.updateMany({}, { $set: { 'capacity.current': 0 } })
      logger.info('Cron: reset monument capacity counters')
    } catch (err) {
      logger.error('Cron: monument capacity reset error:', err)
    }
  })

  logger.info('⏰ Cron jobs started')
}
