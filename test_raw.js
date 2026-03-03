const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

async function run() {
    const uri = process.env.MONGODB_URI;
    console.log('Testing raw connection to:', uri.replace(/:([^@]+)@/, ':****@'));
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Successfully connected to Atlas!');
        const databases = await client.db().admin().listDatabases();
        console.log('Databases:', databases.databases.map(db => db.name));
    } catch (e) {
        console.error('Connection failed:', e);
    } finally {
        await client.close();
        process.exit();
    }
}

run();
