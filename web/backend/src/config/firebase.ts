import * as admin from 'firebase-admin'

let initialized = false

export function getFirebaseAdmin(): admin.app.App {
  if (initialized) return admin.app()

  const projectId = process.env.FIREBASE_PROJECT_ID
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('⚠️  Firebase Admin credentials not set — push notifications and Firebase auth bridge disabled')
    // Initialize with minimal config so code doesn't crash
    admin.initializeApp({ projectId: projectId || 'demo-project' })
    initialized = true
    return admin.app()
  }

  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    projectId,
  })
  initialized = true
  console.log('✅ Firebase Admin initialized')
  return admin.app()
}

export async function verifyFirebaseToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
  const app = getFirebaseAdmin()
  return app.auth().verifyIdToken(idToken)
}

export async function sendFCMNotification(
  token: string,
  notification: { title: string; body: string },
  data?: Record<string, string>
): Promise<string | null> {
  try {
    const app = getFirebaseAdmin()
    const messageId = await app.messaging().send({
      token,
      notification,
      data: data || {},
      android: { priority: 'high', notification: { sound: 'default', channelId: 'exploreworld_default' } },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } },
    })
    return messageId
  } catch (err) {
    console.warn('FCM send failed:', (err as Error).message)
    return null
  }
}

export async function sendFCMMulticast(
  tokens: string[],
  notification: { title: string; body: string },
  data?: Record<string, string>
): Promise<{ successCount: number; failureCount: number }> {
  if (!tokens.length) return { successCount: 0, failureCount: 0 }
  try {
    const app = getFirebaseAdmin()
    const response = await app.messaging().sendEachForMulticast({
      tokens,
      notification,
      data: data || {},
      android: { priority: 'high' },
    })
    return { successCount: response.successCount, failureCount: response.failureCount }
  } catch (err) {
    console.warn('FCM multicast failed:', (err as Error).message)
    return { successCount: 0, failureCount: tokens.length }
  }
}
