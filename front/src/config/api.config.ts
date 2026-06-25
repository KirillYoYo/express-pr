export const API_CONFIG = {
    // @ts-ignore Property env does not exist on type ImportMeta
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
    headers: {
        'Content-Type': 'application/json',
    },
};