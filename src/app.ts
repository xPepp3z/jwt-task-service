import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from '../swagger.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();

app.use(express.json());

app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', authRoutes);

app.use('/tasks', taskRoutes);

app.use((err: Error, _req: Request, res: Response) => {
  console.error('Errore globale:', err.message);
  res.status(500).json({ message: 'Errore interno del server' });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Nessuna rotta trovata' });
});

export default app;
