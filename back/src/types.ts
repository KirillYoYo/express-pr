// ============ Статусы ============
export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

// ============ DTO для создания задания ============
export interface CreateJobDto {
  urls: string[];
}

export interface JobUrl {
  id: string;
  url: string;
  status: UrlStatus;
  httpStatus?: number;
  errorMessage?: string;
  startedAt?: Date;
  completedAt?: Date;
  duration?: number;
}

// ============ Модель задания ============
export interface Job {
  id: string;
  urls: JobUrl[];
  status: JobStatus;
  createdAt: Date;
  updatedAt: Date;
  totalUrls: number;
  completedUrls: number;
  successUrls: number;
  errorUrls: number;
  cancelledUrls: number;
  pendingUrls: number;
  inProgressUrls: number;
}

// ============ Ответы API ============

// Ответ на создание задания (POST /api/jobs)
export interface CreateJobResponse {
  jobId: string;
}

// Краткая информация о задании для списка (GET /api/jobs)
export interface JobListItem {
  id: string;
  createdAt: Date;
  status: JobStatus;
  totalUrls: number;
  successUrls: number;
  errorUrls: number;
  cancelledUrls: number;
  pendingUrls: number;
  inProgressUrls: number;
}

// Ответ со списком заданий (GET /api/jobs)
export interface JobListResponse {
  jobs: JobListItem[];
  total: number;
  limit?: number;
  offset?: number;
}

// Детальная информация о задании (GET /api/jobs/:id)
export interface JobDetailResponse {
  id: string;
  status: JobStatus;
  createdAt: Date;
  updatedAt: Date;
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

// Ответ при отмене задания (DELETE /api/jobs/:id)
export interface CancelJobResponse {
  jobId: string;
  status: JobStatus;
  message: string;
}

// ============ Ошибки API ============
export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}