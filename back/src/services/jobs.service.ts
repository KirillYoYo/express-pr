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

  for (let i = 0; i < urls.length; i += chunkSize) {
    // Проверка перед чанком
    if (jobRepository.getActiveJob() !== job.id) {
      jobRepository.cancelPendingUrls(job.id);
      // todo при смене активной джоб'ы нужно ли ставить cancelled?
      jobRepository.updateJobStatus(job.id, 'cancelled');
      return;
    }
    if (jobRepository.findJobById(job.id)?.status === 'cancelled') {
      return;
    }

    // Берем чанк (до 5 URL)
    const chunk = urls.slice(i, i + chunkSize);

    // Обрабатываем чанк параллельно
    await Promise.all(
      chunk.map(async (curUrl) => {
        const currentJob = jobRepository.findJobById(job.id);

        if (currentJob?.status === 'cancelled') {
          return
        }
        if (jobRepository.getActiveJob() !== currentJob?.id) {
          jobRepository.updateJobUrl(job.id, curUrl.id, { status: 'cancelled' });
          return;
        }

        const startTime = Date.now();

        try {
          jobRepository.updateJobUrl(job.id, curUrl.id, {
            status: 'in_progress',
            startedAt: new Date(startTime),
          });

          const res = await fetch(curUrl.url, {
            method: 'HEAD',
            signal: AbortSignal.timeout(5000),
          });
          await randomDelay()

          const duration = Date.now() - startTime;

          jobRepository.updateJobUrl(job.id, curUrl.id, {
            status: res.ok ? 'success' : 'error',
            httpStatus: res.status,
            startedAt: new Date(startTime),
            completedAt: new Date(),
            duration,
          });

        } catch (error: any) {
          const duration = Date.now() - startTime;

          // Обновляем URL при ошибке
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

    // ⭐ Ждем пустой промис перед следующим чанком
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  const curJob = getJobById(job.id)
  if (!curJob) {
    return
  }
  jobRepository.updateJobStatus(job.id, 'completed');
};

function randomDelay (): Promise<void> {
  const delayMs = Math.random() * 10000; // 0-10000 мс
  return new Promise(resolve => setTimeout(resolve, delayMs));
};