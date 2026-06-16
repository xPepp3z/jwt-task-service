import {
  DataTypes,
  Model,
  type ModelStatic,
  type Optional,
  type Sequelize,
} from 'sequelize';
import { User } from './userModel.js';

interface TaskAttributes {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
}

export type TaskModel = Model<
  TaskAttributes,
  Optional<TaskAttributes, 'id' | 'completed'>
> &
  TaskAttributes;

export let Task: ModelStatic<TaskModel>;

export const initTaskModel = (sequelize: Sequelize): ModelStatic<TaskModel> => {
  Task = sequelize.define<TaskModel>(
    'Task',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'user_id',
        references: {
          model: User,
          key: 'id',
        },
      },
    },
    {
      tableName: 'tasks',
    }
  );

  User.hasMany(Task, {
    foreignKey: 'userId',
    as: 'tasks',
  });

  Task.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
  });

  return Task;
};
