import { Job, JobUrl, UrlStatus } from './types';

/**
 *
 * Раз уже всё в in-memory и всем нравится функциональщина то слой с данными будет в виде State'а (SIC!)
 * Тут конечно бы подошел класс, чтобы в нем инкапсулировать все методы и поля, но нет, нет.
 * **/

// ============ Приватное состояние ============
const state = {
  jobs: new Map<string, Job>(),
  processingJobs: new Set<string>(),
  activeJob: null as null | string,
  cancelledJob: new Set<string>(),
};

// ============ Приватные хелперы ============
const updateJobStats = (job: Job): void => {
  const urls = job.urls;
  job.completedUrls = urls.filter((u) =>
    ['success', 'error'].includes(u.status),
  ).length;
  job.successUrls = urls.filter((u) => u.status === 'success').length;
  job.errorUrls = urls.filter((u) => u.status === 'error').length;
  job.cancelledUrls = urls.filter((u) => u.status === 'cancelled').length;
  job.pendingUrls = urls.filter((u) => u.status === 'pending').length;
  job.inProgressUrls = urls.filter((u) => u.status === 'in_progress').length;
  job.updatedAt = new Date();
};

// ============ Публичный API репозитория ============

export const createJob = (urls: string[]): Job => {
  const jobId = crypto.randomUUID();

  const jobUrls: JobUrl[] = urls.map((url) => ({
    id: crypto.randomUUID(),
    url,
    status: 'pending' as UrlStatus,
  }));

  const alreadyCreatedJob = state.jobs.get(jobId);

  const job: Job = alreadyCreatedJob
    ? {
        ...alreadyCreatedJob,
        updatedAt: new Date(),
        status: 'pending',
        totalUrls: alreadyCreatedJob.urls.length,
        pendingUrls: alreadyCreatedJob.urls.length,
      }
    : {
        id: jobId,
        urls: jobUrls,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
        totalUrls: jobUrls.length,
        completedUrls: 0,
        successUrls: 0,
        errorUrls: 0,
        cancelledUrls: 0,
        pendingUrls: jobUrls.length,
        inProgressUrls: 0,
      };

  state.jobs.set(jobId, job);
  state.activeJob = jobId;
  return job;
};

export const getActiveJob = () => {
  return state.activeJob;
};

export const getAllJobs = (): Job[] => {
  return Array.from(state.jobs.values());
};

export const findJobById = (jobId: string): Job | undefined => {
  return state.jobs.get(jobId);
};

export const updateJob = (job: Job): void => {
  updateJobStats(job);
  state.jobs.set(job.id, job);
};

export const updateJobStatus = (
  jobId: string,
  status: Job['status'],
): void => {
  const job = state.jobs.get(jobId);
  if (job) {
    job.status = status;
    job.updatedAt = new Date();
    state.jobs.set(jobId, job);
  }
};

export const updateJobUrl = (
  jobId: string,
  urlId: string,
  updates: Omit<JobUrl, 'id' | 'url'>,
): void => {
  const job = state.jobs.get(jobId);
  if (!job) return;

  const url = job.urls.find((u) => u.id === urlId);
  if (url) {
    Object.assign(url, updates);
    updateJobStats(job);
    state.jobs.set(jobId, job);
  }
};

export const stopJob = (jobId: string): Job | null => {
  const job = state.jobs.get(jobId);
  if (!job) return null;

  job.status = 'cancelled';
  job.updatedAt = new Date();

  job.urls.forEach((url) => {
    if (['pending', 'in_progress'].includes(url.status)) {
      url.status = 'cancelled';
    }
  });

  updateJobStats(job);
  state.jobs.set(jobId, job);
  state.processingJobs.delete(jobId);

  return job;
};

export const cancelPendingUrls = (jobId: string): void => {
  const job = state.jobs.get(jobId);
  if (!job) return;

  job.urls.forEach((url) => {
    if (['pending', 'in_progress'].includes(url.status)) {
      url.status = 'cancelled';
    }
  });

  updateJobStats(job);
  state.jobs.set(jobId, job);
};

export const isJobProcessing = (jobId: string): boolean => {
  return state.processingJobs.has(jobId);
};

export const addProcessingJob = (jobId: string): void => {
  state.processingJobs.add(jobId);
};

export const removeProcessingJob = (jobId: string): void => {
  state.processingJobs.delete(jobId);
};

export const clearAllJobs = (): void => {
  state.jobs.clear();
  state.processingJobs.clear();
};