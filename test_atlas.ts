import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function checkConnection() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error('Error: MONGODB_URI not found in .env.local');
        process.exit(1);
    }

    console.log('Testing connection to Atlas...');

    try {
        // Shorter timeout to fail fast if IP is blocked
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000
        });
        console.log('✅ SUCCESS: Connected to Atlas!');
        console.log('Database Name:', mongoose.connection.name);

        const collections = await mongoose.connection.db?.listCollections().toArray();
        console.log('Available Collections:', collections?.map(c => c.name));

        process.exit(0);
    } catch (err: any) {
        console.error('❌ CONNECTION FAILED:');
        if (err.message.includes('MongooseServerSelectionError')) {
            console.error('Reason: IP address block ho sakta hai. Atlas me "0.0.0.0/0" allow karke dekhein.');
        }
        console.error('Error Message:', err.message);
        process.exit(1);
    }
}

checkConnection();
