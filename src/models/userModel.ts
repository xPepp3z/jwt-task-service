import {
  DataTypes,
  Model,
  type ModelStatic,
  type Optional,
  type Sequelize,
} from 'sequelize';

interface UserAttributes {
  id: number;
  username: string;
  email: string;
  password: string;
}

export type UserModel = Model<UserAttributes, Optional<UserAttributes, 'id'>> &
  UserAttributes;

export let User: ModelStatic<UserModel>;

export const initUserModel = (sequelize: Sequelize): ModelStatic<UserModel> => {
  User = sequelize.define<UserModel>(
    'User',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: 'users',
    }
  );

  return User;
};
