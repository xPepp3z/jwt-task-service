import dynamoose from 'dynamoose';
import { Item } from 'dynamoose/dist/Item.js';

export class TaskItem extends Item {
  id!: string;
  title!: string;
  completed!: boolean;
  user!: string;
}

const taskSchema = new dynamoose.Schema({
  id: {
    type: String,
    hashKey: true,
    default: () => globalThis.crypto.randomUUID(),
  },
  title: {
    type: String,
    required: true,
  },
  completed: {
    type: Boolean,
    default: false,
  },
  user: {
    type: String,
    required: true,
    index: {
      name: 'userIndex',
      type: 'global',
    },
  },
});

export const Task = dynamoose.model<TaskItem>('Task', taskSchema, {
  tableName: process.env.TASKS_TABLE ?? 'Task',
  create: false,
  update: false,
  waitForActive: false,
});
