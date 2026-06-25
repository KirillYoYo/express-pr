import { Job, JobUrl, UrlStatus } from '../types';
import * as jobRepository from '../state';

/**
 * Создание задания
 */
export const createJob = async (urls: string[]): Promise<string> => {
  const newJob = jobRepository.createJob(urls)
  // выполняется в фоне
  processJob(newJob);

  return newJob.id
};

/**
 * Получение всех заданий
 */
export const getAllJobs = async (): Promise<Job[]> => {
  return jobRepository.getAllJobs();
};

/**
 * Получение задания по ID
 */
export const getJobById = async (jobId: string): Promise<Job | undefined> => {
  return jobRepository.findJobById(jobId)
};

/**
 * Отмена задания
 */
export const cancelJob = async (jobId: string): Promise<Job | null> => {
  return jobRepository.stopJob(jobId)
};

/**
 * Очистка всех задач
 */
export const clearAllJobs = (): void => {
  jobRepository.clearAllJobs();
};

const processJob = async (job: Job): Promise<void> => {
  jobRepository.updateJobStatus(job.id, 'in_progress');
  const { urls } = job;

  const chunkSize = 5;

  const controller = new AbortController();
  const signal = controller.signal;

  for (let i = 0; i < urls.length; i += chunkSize) {
    if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
      jobRepository.cancelPendingUrls(job.id);
      jobRepository.updateJobStatus(job.id, 'cancelled');
      return;
    }

    const chunk = urls.slice(i, i + chunkSize);

    await Promise.all(
      chunk.map(async (curUrl) => {
        if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
          controller.abort();
          jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
          return;
        }

        const currentJob = jobRepository.findJobById(job.id);
        if (jobRepository.getActiveJob() !== currentJob?.id) {
          controller.abort();
          jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
          return;
        }

        const startTime = Date.now();

        try {
          jobRepository.updateJobUrl(job.id, curUrl.id, {
            status: 'in_progress',
            startedAt: new Date(startTime),
          });

          if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
            controller.abort();
            jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
            return;
          }

          const res = await fetch(curUrl.url, {
            method: 'HEAD',
            signal: signal,
          });

          if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
            controller.abort();
            jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
            return;
          }

          try {
            await randomDelayWithSignal(signal);
          } catch (error) {
            jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
            return;
          }

          if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
            controller.abort();
            jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
            return;
          }

          const duration = Date.now() - startTime;
          jobRepository.updateJobUrl(job.id, curUrl.id, {
            status: res.ok ? 'success' : 'error',
            httpStatus: res.status,
            startedAt: new Date(startTime),
            completedAt: new Date(),
            duration,
          });

        } catch (error: any) {
          if (signal.aborted || error.name === 'AbortError') {
            jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
            return;
          }

          const duration = Date.now() - startTime;
          jobRepository.updateJobUrl(job.id, curUrl.id, {
            status: 'error',
            errorMessage: error.message,
            startedAt: new Date(startTime),
            completedAt: new Date(),
            duration,
          });
        }
      })
    );

    if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
      console.log('NOT ACTIVE JOB AFTER CHUNK');
      jobRepository.cancelPendingUrls(job.id);
      jobRepository.updateJobStatus(job.id, 'cancelled');
      return;
    }

    await new Promise(resolve => setTimeout(resolve, 0));
  }

  if (signal.aborted || jobRepository.getActiveJob() !== job.id) {
    jobRepository.cancelPendingUrls(job.id);
    jobRepository.updateJobStatus(job.id, 'cancelled');
    return;
  }

  jobRepository.updateJobStatus(job.id, 'completed');
};

function randomDelayWithSignal (signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const delayMs = Math.random() * 10000;
    const timeoutId = setTimeout(resolve, delayMs);

    signal.addEventListener('abort', () => {
      clearTimeout(timeoutId);
      reject(new Error('Delay cancelled'));
    });
  });
};