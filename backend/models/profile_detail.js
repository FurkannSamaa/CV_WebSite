import { DataTypes } from 'sequelize';
import sequelize from './db.js';

const ProfileDetail = sequelize.define('ProfileDetails', {
  fullName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  jobTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  photo: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

export default ProfileDetail;