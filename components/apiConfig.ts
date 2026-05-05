import axios from 'axios';

// API Configuration
// For development, use your computer's local IP address or localhost
// For production, use your deployed backend URL

// Option 1: Local development (if running backend on localhost:3000)
export const API_BASE_URL = 'https://ecorenderbackend.onrender.com';

// Option 2: Use local IP address for mobile device testing
// Replace YOUR_LOCAL_IP with your computer's local IP address (e.g., 192.168.1.100)
// export const API_BASE_URL = 'http://YOUR_LOCAL_IP:3000';

// Option 3: For Android emulator (10.0.2.2 is the emulator's alias for the host machine's localhost)
// export const API_BASE_URL = 'http://10.0.2.2:3000';

// Option 4: Using a tunneling service like ngrok (for testing on physical device)
// export const API_BASE_URL = 'https://your-ngrok-url.ngrok.io';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
