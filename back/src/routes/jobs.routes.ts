import { Router } from 'express';
import * as jobController from '../controllers/jobs.controller';
import { validateCreateJob, validateJobId } from '../middleWares/validation.middleware';

const router = Router();

// POST /api/jobs - Создание задания с валидацией
router.post('/', validateCreateJob, jobController.createJob);

// GET /api/jobs - Список всех заданий
router.get('/', jobController.getAllJobs);

// GET /api/jobs/:id - Детальная информация с валидацией ID
router.get('/:id', validateJobId, jobController.getJobById);

// DELETE /api/jobs/DELETE-ALL - Очистка всех задач
router.delete('/DELETE-ALL', jobController.clearAllTasks);

// DELETE /api/jobs/:id - Отмена задания с валидацией ID
router.delete('/:id', validateJobId, jobController.cancelJob);


export default router;