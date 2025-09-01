import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import sequelize from './models/db.js';

// Route imports
import profileDetailRoutes from './routes/profile_Detail.js';
import titleRoutes from './routes/title.js';
import tagRoutes from './routes/tag.js';
import contentRoutes from './routes/content.js';
import contentTagRoutes from './routes/content_tag.js';
import userRoutes from './routes/user.js';
import linkRoutes from './routes/link.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CV API',
      version: '1.0.0',
      description: 'CV Web Sitesi Backend API'
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./index.js', './routes/*.js'],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 5000;

// Database sync and server start
sequelize.sync({ alter: true }).then(() => {
  console.log('Veritabanı senkronize edildi!');
  
  // Add routes
  app.use('/api/profile-details', profileDetailRoutes);
  app.use('/api/titles', titleRoutes);
  app.use('/api/tags', tagRoutes);
  app.use('/api/contents', contentRoutes);
  app.use('/api/content-tags', contentTagRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/links', linkRoutes);
  app.use('/api', authRoutes);

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(error => {
  console.error('Veritabanı senkronizasyon hatası:', error);
});