import nodemailer from 'nodemailer'
import { logger } from '../utils/logger'

let transporter: nodemailer.Transporter | null = null

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== 'production') {
      logger.warn('Email: SMTP not configured — emails will be logged to console only')
    }
    return null
  }

  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user, pass },
  })
  return transporter
}

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendEmail(opts: EmailOptions): Promise<boolean> {
  const t = getTransporter()
  if (!t) {
    logger.info(`[EMAIL MOCK] To: ${opts.to} | Subject: ${opts.subject}`)
    return true
  }

  try {
    await t.sendMail({
      from: `"ExploreWorld" <${process.env.SMTP_USER}>`,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    })
    logger.info(`Email sent to ${opts.to}: ${opts.subject}`)
    return true
  } catch (err) {
    logger.error(`Email failed to ${opts.to}:`, err)
    return false
  }
}

// ─── Email Templates ───────────────────────────────────────────────────────────

export function bookingConfirmedEmail(params: {
  userName: string; bookingRef: string; itemName: string; checkIn: string; totalPrice: string
}): string {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#2563eb">Booking Confirmed! 🎉</h2>
      <p>Hi ${params.userName},</p>
      <p>Your booking for <strong>${params.itemName}</strong> is confirmed.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <tr><td style="padding:8px;background:#f3f4f6">Booking Ref</td><td style="padding:8px"><strong>${params.bookingRef}</strong></td></tr>
        <tr><td style="padding:8px;background:#f3f4f6">Check-in</td><td style="padding:8px">${params.checkIn}</td></tr>
        <tr><td style="padding:8px;background:#f3f4f6">Total</td><td style="padding:8px">${params.totalPrice}</td></tr>
      </table>
      <p style="color:#6b7280;font-size:14px">Thank you for choosing ExploreWorld!</p>
    </div>`
}

export function bookingCancelledEmail(params: { userName: string; bookingRef: string; itemName: string }): string {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#dc2626">Booking Cancelled</h2>
      <p>Hi ${params.userName},</p>
      <p>Your booking <strong>${params.bookingRef}</strong> for ${params.itemName} has been cancelled.</p>
      <p>If you did not request this, please contact support immediately.</p>
    </div>`
}
