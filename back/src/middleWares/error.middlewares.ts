// middlewares/error.middleware.ts

import { Request, Response, NextFunction } from 'express';

// Кастомный класс ошибки
export class AppError extends Error {
  public statusCode: number;
  public details?: any;

  constructor(message: string, statusCode: number, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

// NotFound ошибка
export class NotFoundError extends AppError {
  constructor(message: string = 'Ресурс не найден') {
    super(message, 404);
  }
}

// BadRequest ошибка
export class BadRequestError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, details);
  }
}

// Middleware для обработки ошибок
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Если ошибка нашего типа
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.constructor.name,
      message: err.message,
      statusCode: err.statusCode,
      details: err.details
    });
    return;
  }

  // Если ошибка валидации от express
  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: 'ValidationError',
      message: err.message,
      statusCode: 400
    });
    return;
  }

  // Неизвестная ошибка
  res.status(500).json({
    error: 'InternalServerError',
    message: 'Внутренняя ошибка сервера',
    statusCode: 500
  });
};

// Middleware для 404 (если роут не найден)
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    error: 'NotFoundError',
    message: `Маршрут ${req.method} ${req.path} не найден`,
    statusCode: 404
  });
};