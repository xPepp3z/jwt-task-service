import dynamoose from 'dynamoose';
import { Item } from 'dynamoose/dist/Item.js';

export class UserItem extends Item {
  id!: string;
  username!: string;
  email!: string;
  password!: string;
}

const userSchema = new dynamoose.Schema({
  id: {
    type: String,
    hashKey: true,
    default: () => globalThis.crypto.randomUUID(),
  },
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    index: {
      name: 'emailIndex',
      type: 'global',
    },
  },
  password: {
    type: String,
    required: true,
  },
});

export const User = dynamoose.model<UserItem>('User', userSchema, {
  tableName: process.env.USERS_TABLE ?? 'User',
  create: false,
  update: false,
  waitForActive: false,
});
