import { Task } from '../models/taskModel.js';
import { type Request, type Response } from 'express';

const getParamId = (id: string | string[] | undefined) =>
  Array.isArray(id) ? id[0] : id;

export const getTasks = async (_req: Request, res: Response) => {
  try {
    const allTasks = await Task.findAll();
    return res.status(200).json(allTasks);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Errore server, richiesta non accolta ' + error });
  }
};

export const getMyTasks = async (req: Request, res: Response) => {
  try {
    const tasks = await Task.findAll({
      where: { userId: Number(req.user!._id) },
    });
    return res.status(200).json(tasks);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Errore server, richiesta non accolta ' + error });
  }
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const newTitle = req.body.title;
    const newCompleted = req.body.completed;

    await Task.create({
      title: newTitle,
      completed: newCompleted,
      userId: Number(req.user!._id),
    });

    return res
      .status(201)
      .json({ message: `Task aggiunta con successo, denominata: ${newTitle}` });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Errore server, richiesta non accolta ' + error });
  }
};

export const updateTask = async (req: Request, res: Response) => {
  try {
    const id = getParamId(req.params.id);
    const { title, completed } = req.body;

    if (!id) return res.status(400).json({ message: 'Id task mancante' });

    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: `Task con id ${id} non trovata` });
    }

    if (task.userId !== Number(req.user!._id)) {
      return res
        .status(403)
        .json({ message: 'Non puoi modificare un task non tuo' });
    }

    task.title = title ?? task.title;
    task.completed = completed ?? task.completed;

    await task.save();

    return res.status(200).json({
      message: 'Task aggiornata con successo',
      task,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Errore server, richiesta non accolta ' + error });
  }
};

export const updateAllTask = async (req: Request, res: Response) => {
  try {
    const id = getParamId(req.params.id);
    const { title, completed } = req.body;

    if (!id) return res.status(400).json({ message: 'Id task mancante' });

    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: `Task con id ${id} non trovata` });
    }

    if (task.userId !== Number(req.user!._id)) {
      return res
        .status(403)
        .json({ message: 'Non puoi modificare un task non tuo' });
    }

    if (!title || completed === undefined) {
      return res
        .status(400)
        .json({ message: 'Tutti i campi devono essere riempiti' });
    }

    task.title = title;
    task.completed = completed;

    await task.save();

    return res.status(200).json({
      message: 'Task aggiornata con successo',
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Errore server, richiesta non accolta ' + error });
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const id = getParamId(req.params.id);

    if (!id) return res.status(400).json({ message: 'Id task mancante' });

    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: `Task con id ${id} non trovata` });
    }

    if (task.userId !== Number(req.user!._id)) {
      return res
        .status(403)
        .json({ message: 'Non puoi eliminare questa task' });
    }

    await task.destroy();

    return res
      .status(200)
      .json({ message: `Task con id ${id} eliminata con successo` });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Errore server, richiesta non accolta ' + error });
  }
};
