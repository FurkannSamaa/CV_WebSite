import { DataTypes } from 'sequelize';
import sequelize from './db.js';

const Tag = sequelize.define('Tags', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  }
});

export default Tag;