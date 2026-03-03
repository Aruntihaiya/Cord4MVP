import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

// Replicate the fix from db.ts
dns.setServers(['8.8.8.8', '1.1.1.1']);

dotenv.config({ path: '.env.local' });

async function checkConnection() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error('Error: MONGODB_URI not found in .env.local');
        process.exit(1);
    }

    console.log('Testing connection to Atlas (with DNS fix)...');
    console.log('URI (masked):', uri.replace(/:([^@]+)@/, ':****@'));

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000
        });
        console.log('✅ SUCCESS: Connected to Atlas!');
        process.exit(0);
    } catch (err: any) {
        console.error('❌ CONNECTION FAILED:');
        console.error('Error Name:', err.name);
        console.error('Error Message:', err.message);
        process.exit(1);
    }
}

checkConnection();
