import { DataTypes } from 'sequelize';
import sequelize from './db.js';

const Title = sequelize.define('Titles', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  order: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
});

export default Title;