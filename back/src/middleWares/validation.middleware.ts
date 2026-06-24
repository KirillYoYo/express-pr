import { Request, Response, NextFunction } from 'express';
import { CreateJobDto } from '../types';

// Валидация создания задания
export const validateCreateJob = (
  req: Request<{}, {}, CreateJobDto>,
  res: Response,
  next: NextFunction
): void => {
  const { urls } = req.body;

  if (!urls) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Поле "urls" обязательно',
      statusCode: 400
    });
    return;
  }

  if (!Array.isArray(urls)) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Поле "urls" должно быть массивом',
      statusCode: 400
    });
    return;
  }

  if (urls.length === 0) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Массив "urls" не может быть пустым',
      statusCode: 400
    });
    return;
  }

  const invalidUrls = urls.filter(url => typeof url !== 'string' || !url.trim());
  if (invalidUrls.length > 0) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Все URL должны быть строками',
      statusCode: 400,
      details: { invalidUrls }
    });
    return;
  }

  next();
};

// Валидация ID в параметрах
export const validateJobId = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  const { id } = req.params;

  if (!id || typeof id !== 'string' || id.trim() === '') {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Некорректный ID задания',
      statusCode: 400
    });
    return;
  }

  next();
};