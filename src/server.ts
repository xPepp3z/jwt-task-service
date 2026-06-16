import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { Sequelize } from 'sequelize';
import taskRoutes from './routes/taskRoutes.js';
import authRoutes from './routes/authRoutes.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from '../swagger.js';
import { initUserModel } from './models/userModel.js';
import { initTaskModel } from './models/taskModel.js';

const app = express();
app.use(express.json());

const databaseUrl = process.env.DATABASE_URL;

export const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, {
      dialect: 'mysql',
      logging: process.env.DB_LOGGING === 'true' ? console.log : false,
    })
  : new Sequelize(
      process.env.DB_NAME ?? 'tasks_jwt',
      process.env.DB_USER ?? 'root',
      process.env.DB_PASSWORD ?? '',
      {
        host: process.env.DB_HOST ?? '127.0.0.1',
        port: Number(process.env.DB_PORT ?? 3306),
        dialect: 'mysql',
        logging: process.env.DB_LOGGING === 'true' ? console.log : false,
      }
    );

const initializeDatabase = async () => {
  initUserModel(sequelize);
  initTaskModel(sequelize);
  await sequelize.authenticate();
  await sequelize.sync();
};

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

const PORT = Number(process.env.PORT ?? 3000);

const startServer = async () => {
  try {
    await initializeDatabase();
    console.log('Database avviato con successo');

    app.listen(PORT, () => {
      console.log('Server avviato con successo');
    });
  } catch (error) {
    console.log('Errore, database non avviato correttamente', error);
  }
};

startServer();
