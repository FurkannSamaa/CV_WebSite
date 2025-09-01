import { DataTypes } from 'sequelize';
import sequelize from './db.js';

const Link = sequelize.define('Links', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false
  }
});

export default Link;