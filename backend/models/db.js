import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Sequelize with configuration
const sequelize = new Sequelize(
  'postgres://postgres:postgres@localhost:5432/cvdb'
);

// Database initialization function
async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized.');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1); // Exit process on connection failure
  }
}

// Initialize the database
await initializeDatabase();

export default sequelize;