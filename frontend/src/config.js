// Use environment variable from Render/Netlify, or fallback to dev local
let API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Ensure URL starts with http if it's a hostname (common issue in env vars)
if (API_BASE_URL && !API_BASE_URL.startsWith('http') && !API_BASE_URL.startsWith('/')) {
  API_BASE_URL = `https://${API_BASE_URL}`;
}

export default API_BASE_URL;


