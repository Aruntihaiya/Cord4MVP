import { loginUser } from './src/services/auth.service';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function debug() {
    console.log('Testing loginUser logic...');
    try {
        const result = await loginUser('ops@demo.com', 'ops123');
        console.log('Result:', result);
    } catch (err) {
        console.error('Login error:', err);
    }
}

debug();
