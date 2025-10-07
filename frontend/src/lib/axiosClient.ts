import axios from 'axios';

export const axiosClient = axios.create({
    baseURL: '/',
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// No manual Authorization header; rely on httpOnly cookies
axiosClient.interceptors.request.use((config) => {
    console.log('Request interceptor - URL:', config.url);
    return config;
});

// Response interceptor for better error handling
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.response?.data || error.message);
        console.error('Request URL:', error.config?.url);
        console.error('Response status:', error.response?.status);
        
        // Handle 401 errors as needed by the app
        if (error.response?.status === 401) {
            console.log('401 error detected');
        }
        
        return Promise.reject(error);
    }
);
