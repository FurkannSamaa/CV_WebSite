import { DataTypes } from 'sequelize';
import sequelize from './db.js';

const ContentTag = sequelize.define('ContentTags', {
  contentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Contents',
      key: 'id'
    }
  },
  tagId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Tags',
      key: 'id'
    }
  }
});

export default ContentTag;