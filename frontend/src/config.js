// Use /api as base URL in production (Netlify redirects will handle this)
// In development, default to localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_URL || 
                     (import.meta.env.PROD ? "/api" : "http://localhost:8000");

export default API_BASE_URL;



