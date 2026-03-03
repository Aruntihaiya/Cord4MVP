import mongoose from 'mongoose';
import dns from 'dns';

try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
    console.warn('Unable to set custom DNS servers:', e);
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = (global as any).mongoose;

if (!cached) {
    cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
    }

    if (cached.conn) {
        console.log('Using cached database connection');
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        console.log('Creating new database connection to:', MONGODB_URI.replace(/:([^@]+)@/, ':****@'));
        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            console.log('Database connected successfully');
            return mongoose;
        }).catch(err => {
            console.error('Database connection promise failed:', err.message);
            throw err;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e: any) {
        console.error('Error awaiting database connection:', e.message);
        cached.promise = null;
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
