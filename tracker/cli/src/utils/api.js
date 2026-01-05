import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:3001/api';

export const api = axios.create({
    baseURL: API_URL,
    timeout: 30000,
});

// Add response interceptor for error handling
api.interceptors.response.use(
    response => response,
    error => {
        if (error.code === 'ECONNREFUSED') {
            console.error('\n❌ Cannot connect to DSA Trainer server.');
            console.error('   Make sure the server is running: npm run dev:server\n');
            process.exit(1);
        }
        throw error;
    }
);
