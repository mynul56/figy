import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
    baseURL: `${API_BASE_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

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
