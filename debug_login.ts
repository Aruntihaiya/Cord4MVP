import { loginUser } from './src/services/auth.service';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function debug() {
    console.log('Testing loginUser logic with full error logging...');
    try {
        const result = await loginUser('ops@demo.com', 'ops123');
        console.log('Result:', result);
    } catch (err: any) {
        console.error('Login error full detail:');
        console.error('Name:', err.name);
        console.error('Message:', err.message);
        console.error('Stack:', err.stack);
    }
    process.exit(0);
}

debug();
