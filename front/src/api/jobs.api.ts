import { API_CONFIG } from '../config/api.config';
import {
    CreateJobDto,
    CreateJobResponse,
    JobListResponse,
    JobDetailResponse,
    CancelJobResponse,
} from '../types/jobs.types';

const BASE_URL = API_CONFIG.baseURL;

async function fetchApi<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;

    const response = await fetch(url, {
        ...options,
        headers: {
            ...API_CONFIG.headers,
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
}

export const jobsApi = {
    // POST /api/jobs - Создание задания
    createJob: (urls: string[]): Promise<CreateJobResponse> => {
        const dto: CreateJobDto = { urls };
        return fetchApi<CreateJobResponse>('/api/jobs', {
            method: 'POST',
            body: JSON.stringify(dto),
        });
    },

    // GET /api/jobs - Список всех заданий
    getAllJobs: (params?: {
        limit?: number;
        offset?: number;
        status?: string;
    }): Promise<JobListResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.limit) queryParams.append('limit', String(params.limit));
        if (params?.offset) queryParams.append('offset', String(params.offset));
        if (params?.status) queryParams.append('status', params.status);

        const query = queryParams.toString() ? `?${queryParams}` : '';
        return fetchApi<JobListResponse>(`/api/jobs${query}`);
    },

    // GET /api/jobs/:id - Детальная информация
    getJobById: (id: string): Promise<JobDetailResponse> => {
        return fetchApi<JobDetailResponse>(`/api/jobs/${id}`);
    },

    // DELETE /api/jobs/:id - Отмена задания
    cancelJob: (id: string): Promise<CancelJobResponse> => {
        return fetchApi<CancelJobResponse>(`/api/jobs/${id}`, {
            method: 'DELETE',
        });
    },

    // DELETE /api/jobs/clear - Очистка всех заданий
    clearAllJobs: (): Promise<{ message: string }> => {
        return fetchApi<{ message: string }>('/api/jobs/DELETE-ALL', {
            method: 'DELETE',
        });
    },
};