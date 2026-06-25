export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

export interface CreateJobDto {
    urls: string[];
}

export interface CreateJobResponse {
    jobId: string;
}

export interface JobUrl {
    id: string;
    url: string;
    status: UrlStatus;
    httpStatus?: number;
    errorMessage?: string;
    startedAt?: string;
    completedAt?: string;
    duration?: number;
}

export interface Job {
    id: string;
    urls: JobUrl[];
    status: JobStatus;
    createdAt: string;
    updatedAt: string;
    totalUrls: number;
    completedUrls: number;
    successUrls: number;
    errorUrls: number;
    cancelledUrls: number;
    pendingUrls: number;
    inProgressUrls: number;
}

export interface JobListItem {
    id: string;
    createdAt: string;
    status: JobStatus;
    totalUrls: number;
    successUrls: number;
    errorUrls: number;
    cancelledUrls: number;
    pendingUrls: number;
    inProgressUrls: number;
}

export interface JobListResponse {
    jobs: JobListItem[];
    total: number;
}

export interface JobDetailResponse {
    id: string;
    status: JobStatus;
    createdAt: string;
    updatedAt: string;
    urls: JobUrl[];
    statistics: {
        total: number;
        success: number;
        error: number;
        cancelled: number;
        pending: number;
        inProgress: number;
    };
}

export interface CancelJobResponse {
    jobId: string;
    status: JobStatus;
    message: string;
}