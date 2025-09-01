import { DataTypes } from 'sequelize';
import sequelize from './db.js';

const Content = sequelize.define('Contents', {
  firstTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  secondTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  titleId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Titles',
      key: 'id'
    }
  },
  order: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
  }
});

export default Content;