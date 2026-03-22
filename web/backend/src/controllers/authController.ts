import { Request, Response, NextFunction } from 'express'
import { User } from '../models/User'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../config/jwt'
import { AuthRequest } from '../middleware/authenticate'
import { verifyFirebaseToken } from '../config/firebase'

function sanitizeUser(user: InstanceType<typeof User>) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, isVerified: user.isVerified, preferredLanguage: user.preferredLanguage, preferredCurrency: user.preferredCurrency }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) { res.status(400).json({ success: false, message: 'Name, email and password are required' }); return }
    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) { res.status(409).json({ success: false, message: 'Email already registered' }); return }
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password })
    const payload = { userId: String(user._id), email: user.email, role: user.role }
    const token = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)
    res.status(201).json({ success: true, data: { user: sanitizeUser(user), token, refreshToken } })
  } catch (err) { next(err) }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body
    if (!email || !password) { res.status(400).json({ success: false, message: 'Email and password are required' }); return }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
    if (!user || !(await user.comparePassword(password))) { res.status(401).json({ success: false, message: 'Invalid email or password' }); return }
    const payload = { userId: String(user._id), email: user.email, role: user.role }
    const token = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)
    res.json({ success: true, data: { user: sanitizeUser(user), token, refreshToken } })
  } catch (err) { next(err) }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.userId)
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return }
    res.json({ success: true, data: sanitizeUser(user) })
  } catch (err) { next(err) }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.json({ success: true, message: 'Logged out successfully' })
}

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken: oldToken } = req.body
    if (!oldToken) { res.status(400).json({ success: false, message: 'Refresh token required' }); return }
    const payload = verifyRefreshToken(oldToken)
    const user = await User.findById(payload.userId)
    if (!user) { res.status(401).json({ success: false, message: 'User not found' }); return }
    const newPayload = { userId: String(user._id), email: user.email, role: user.role }
    res.json({ success: true, data: { token: signAccessToken(newPayload), refreshToken: signRefreshToken(newPayload) } })
  } catch (err) { next(err) }
}

/**
 * POST /api/v1/auth/firebase
 * Mobile app sends Firebase ID token → we verify it and return our own JWT.
 * Creates a new user record if this Firebase UID has never been seen before.
 */
export async function firebaseBridge(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { idToken } = req.body
    if (!idToken) { res.status(400).json({ success: false, message: 'Firebase idToken is required' }); return }

    const decoded = await verifyFirebaseToken(idToken)
    const { uid, email, name: displayName, picture } = decoded

    if (!email) { res.status(400).json({ success: false, message: 'Firebase token has no email' }); return }

    // Find or create user
    let user = await User.findOne({ $or: [{ firebaseUid: uid }, { email: email.toLowerCase() }] })
    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        email: email.toLowerCase(),
        name: displayName || email.split('@')[0],
        avatar: picture,
        password: uid + process.env.JWT_SECRET,  // non-guessable, Firebase users don't use password login
        isVerified: decoded.email_verified || false,
        role: 'tourist',
      })
    } else if (!user.firebaseUid) {
      user.firebaseUid = uid
      await user.save()
    }

    const payload = { userId: String(user._id), email: user.email, role: user.role }
    res.json({ success: true, data: { user: sanitizeUser(user), token: signAccessToken(payload), refreshToken: signRefreshToken(payload) } })
  } catch (err) { next(err) }
}
