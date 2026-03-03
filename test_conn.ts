import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: '.env.local' });

async function test() {
    const uri = process.env.MONGODB_URI;
    console.log('Connecting to (masked):', uri?.replace(/:([^@]+)@/, ':****@'));
    try {
        await mongoose.connect(uri!);
        console.log('Connected successfully!');
        const admin = mongoose.connection.db?.admin();
        const dbs = await admin?.listDatabases();
        console.log('Databases found:', dbs?.databases.map((d: any) => d.name));
        process.exit(0);
    } catch (err) {
        console.error('Connection failed:', err);
        process.exit(1);
    }
}

test();
