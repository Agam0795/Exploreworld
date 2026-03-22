import mongoose from 'mongoose'

export async function connectDB(): Promise<void> {
  let uri = process.env.MONGODB_URI!

  // In development without a real local MongoDB, use an in-process server
  if (process.env.NODE_ENV !== 'production' && uri.startsWith('mongodb://localhost')) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server')
      const mongod = await MongoMemoryServer.create({ instance: { dbName: 'exploreworld' } })
      uri = mongod.getUri() + 'exploreworld'
      console.log('📦 Dev in-process MongoDB started')
    } catch (e) {
      console.warn('⚠️  Could not start in-process MongoDB, falling back to', uri)
    }
  }

  try {
    const isLocal = uri.startsWith('mongodb://localhost')
    await mongoose.connect(uri, { 
      serverSelectionTimeoutMS: 10000,
      ...(!isLocal && { tls: true, tlsAllowInvalidCertificates: true })
    })
    console.log('✅ MongoDB connected:', mongoose.connection.host)
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`⚠️  MongoDB connection failed: ${(err as Error).message}\n   (Tip: Make sure your current IP address is whitelisted in MongoDB Atlas Network Access!)`)
      console.log('📦 Falling back to local in-process MongoDB so you can continue testing...')
      const { MongoMemoryServer } = await import('mongodb-memory-server')
      const mongod = await MongoMemoryServer.create({ instance: { dbName: 'exploreworld' } })
      await mongoose.connect(mongod.getUri() + 'exploreworld')
      console.log('✅ Fallback in-process MongoDB connected')
    } else {
      console.error('❌ MongoDB connection failed:', (err as Error).message)
      throw err
    }
  }
}

mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'))
mongoose.connection.on('reconnected', () => console.log('🔄 MongoDB reconnected'))
