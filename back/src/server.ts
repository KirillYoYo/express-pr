import * as express from 'express';
import { Express, Request, Response } from 'express';
import { errorHandler } from './middleWares/error.middlewares';

const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv =  require('dotenv');
const path = require('path');

import jobRoutes from './routes/jobs.routes';

const app: Express = express();
dotenv.config({ path: path.join(__dirname, '../../.env') });

const port = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/healths', (req: Request, res: Response) => {
  res.json({ message: 'Express + TypeScript Server' });
});

app.use('/api/jobs', jobRoutes);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден'
  });
});

app.use(errorHandler);

// Start server
app.listen(port, () => {
  console.log(`⚡️ Server is running at http://localhost:${port}`);
});