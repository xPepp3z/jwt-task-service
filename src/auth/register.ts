import { type Request, type Response } from 'express';
import { User } from '../models/userModel.js';

export const Register = async (req: Request, res: Response) => {
  try {
    const newUsername = req.body.username;
    const newEmail = req.body.email;
    const newPassword = req.body.password;

    const users = await User.query('email').eq(newEmail).exec();
    const exists = users[0];

    if (exists)
      return res.status(400).json({ message: 'Email gia registrata' });

    await User.create({
      username: newUsername,
      email: newEmail,
      password: newPassword,
    });

    return res.status(201).json({ message: 'Utente creato con successo' });
  } catch (error) {
    console.log('ERRORE:', error);

    return res.status(500).json({ message: 'Creazione utente fallita' });
  }
};
