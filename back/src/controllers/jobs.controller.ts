import { Request, Response, NextFunction } from 'express';
import * as jobService from '../services/jobs.service';
import {
  CreateJobDto,
  CreateJobResponse,
  JobListResponse,
  JobDetailResponse,
  CancelJobResponse,
  JobStatus,
  ErrorResponse,
} from '../types';
import { NotFoundError, BadRequestError } from '../middleWares/error.middlewares';
import { clearAllJobs } from '../services/jobs.service';

// POST /api/jobs - Создание задания
export const createJob = async (
  req: Request<{}, {}, CreateJobDto>,
  res: Response<CreateJobResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { urls } = req.body;
    const jobId = await jobService.createJob(urls);

    res.status(201).json({ jobId });
  } catch (error) {
    next(error); // Передаём ошибку в errorHandler
  }
};

// GET /api/jobs - Список всех заданий
export const getAllJobs = async (
  req: Request,
  res: Response<JobListResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const jobs = await jobService.getAllJobs();

    res.json({
      jobs: jobs.map(job => ({
        id: job.id,
        createdAt: job.createdAt,
        status: job.status,
        totalUrls: job.totalUrls,
        successUrls: job.successUrls,
        errorUrls: job.errorUrls,
        cancelledUrls: job.cancelledUrls,
        pendingUrls: job.pendingUrls,
        inProgressUrls: job.inProgressUrls
      })),
      total: jobs.length
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id - Детальная информация о задании
export const getJobById = async (
  req: Request<{ id: string }>,
  res: Response<JobDetailResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const job = await jobService.getJobById(id);

    if (!job) {
      throw new NotFoundError('Задание не найдено');
    }

    res.json({
      id: job.id,
      status: job.status,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      urls: job.urls,
      statistics: {
        total: job.totalUrls,
        success: job.successUrls,
        error: job.errorUrls,
        cancelled: job.cancelledUrls,
        pending: job.pendingUrls,
        inProgress: job.inProgressUrls
      }
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/jobs/:id - Отмена задания
export const cancelJob = async (
  req: Request<{ id: string }>,
  res: Response<CancelJobResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const job = await jobService.cancelJob(id);

    res.json({
      jobId: job?.id || '',
      status: job?.status || '' as JobStatus,
      message: 'Задание отменено'
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/jobs/DELETE-ALL - Удалить все jobs
export const clearAllTasks = async (
  req: Request,
  res: Response<{ message: string } | ErrorResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    jobService.clearAllJobs();

    res.json({
      message: 'All tasks cleared successfully',
    });
  } catch (error: any) {
    next(error);
  }
};