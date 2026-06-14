import { Task } from '../models/taskModel.js';
import { User } from '../models/userModel.js';
import { type Request, type Response } from 'express';

export const Delete = async (req: Request, res: Response) => {
  try {
    const tasks = await Task.query('user').eq(req.user!._id).exec();
    const taskIds = tasks.map((task) => task.id);

    if (taskIds.length > 0) {
      await Task.batchDelete(taskIds);
    }

    const user = await User.get(req.user!._id);

    if (!user) return res.status(404).json({ message: 'Utente non trovato' });

    await User.delete(req.user!._id);

    return res.status(200).json({ message: 'Utente eliminato con successo' });
  } catch (error) {
    return res.status(500).json({ message: `Errore server: ${error}` });
  }
};
