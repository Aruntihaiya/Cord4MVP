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
    console.log('URI (masked):', uri.replace(/:([^@]+)@/, ':****@'));

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000
        });
        console.log('✅ SUCCESS: Connected to Atlas!');
        console.log('Database Name:', mongoose.connection.name);

        const collections = await mongoose.connection.db?.listCollections().toArray();
        console.log('Available Collections:', collections?.map(c => c.name));

        process.exit(0);
    } catch (err: any) {
        console.error('❌ CONNECTION FAILED:');
        console.error('Error Type:', err.name);
        console.error('Error Message:', err.message);
        if (err.message.includes('MongooseServerSelectionError')) {
            console.error('\nSUGGESTION:');
            console.error('1. Whitelist 0.0.0.0/0 in Atlas Network Access');
            console.error('2. Check if your ISP/Firewall blocks port 27017');
            console.error('3. Try a different network (hotspot)');
        }
        process.exit(1);
    }
}

checkConnection();
