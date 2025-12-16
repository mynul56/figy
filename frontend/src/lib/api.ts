import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

console.log('🔧 API Configuration:', {
    API_BASE_URL,
    fullURL: `${API_BASE_URL}/api`,
});

export const apiClient = axios.create({
    baseURL: `${API_BASE_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds
});

// Add request interceptor for debugging
apiClient.interceptors.request.use(
    (config) => {
        console.log('🚀 API Request:', {
            method: config.method?.toUpperCase(),
            url: config.url,
            baseURL: config.baseURL,
            fullURL: `${config.baseURL}${config.url}`,
            data: config.data,
        });
        return config;
    },
    (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor for debugging
apiClient.interceptors.response.use(
    (response) => {
        console.log('✅ API Response:', {
            status: response.status,
            data: response.data,
        });
        return response;
    },
    (error) => {
        console.error('❌ API Error:', {
            message: error.message,
            code: error.code,
            status: error.response?.status,
            data: error.response?.data,
            url: error.config?.url,
        });
        return Promise.reject(error);
    }
);

// API methods
export const api = {
    // Figma API
    fetchFigmaFile: (data: { fileKey?: string; fileUrl?: string; figmaToken?: string }) =>
        apiClient.post('/figma/fetch', data),

    // Jobs API
    createJob: (data: { figmaFileId: string; projectName: string; featureName?: string }) =>
        apiClient.post('/jobs', data),

    getJob: (jobId: string) =>
        apiClient.get(`/jobs/${jobId}`),

    getUserJobs: () =>
        apiClient.get('/jobs'),

    downloadJob: (jobId: string) =>
        apiClient.get(`/jobs/${jobId}/download`, { responseType: 'blob' }),
};
