import { Response } from 'express'

interface ApiResponseOptions {
  success: boolean
  message: string
  data?: unknown
  error?: string
  statusCode: number
}

export function sendResponse(res: Response, opts: ApiResponseOptions): void {
  res.status(opts.statusCode).json({
    success: opts.success,
    message: opts.message,
    data: opts.data ?? null,
    error: opts.error ?? null,
    statusCode: opts.statusCode,
    timestamp: new Date().toISOString(),
  })
}

export function ok(res: Response, data: unknown, message = 'Success'): void {
  sendResponse(res, { success: true, message, data, statusCode: 200 })
}

export function created(res: Response, data: unknown, message = 'Created'): void {
  sendResponse(res, { success: true, message, data, statusCode: 201 })
}

export function badRequest(res: Response, message: string, error?: string): void {
  sendResponse(res, { success: false, message, error, statusCode: 400 })
}

export function unauthorized(res: Response, message = 'Unauthorized'): void {
  sendResponse(res, { success: false, message, statusCode: 401 })
}

export function forbidden(res: Response, message = 'Forbidden'): void {
  sendResponse(res, { success: false, message, statusCode: 403 })
}

export function notFound(res: Response, message = 'Not found'): void {
  sendResponse(res, { success: false, message, statusCode: 404 })
}

export function conflict(res: Response, message: string): void {
  sendResponse(res, { success: false, message, statusCode: 409 })
}

export function serverError(res: Response, message = 'Internal server error', error?: string): void {
  sendResponse(res, { success: false, message, error, statusCode: 500 })
}

export function paginated(
  res: Response,
  data: unknown[],
  total: number,
  page: number,
  limit: number,
  message = 'Success'
): void {
  res.status(200).json({
    success: true,
    message,
    data,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
    statusCode: 200,
    timestamp: new Date().toISOString(),
  })
}
