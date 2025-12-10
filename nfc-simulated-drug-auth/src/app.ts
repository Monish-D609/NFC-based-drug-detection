import express from 'express';
import cors from 'cors';

import tagRoutes from './routes/tagRoutes';
import challengeRoutes from './routes/challengeRoutes';
import scanLogRoutes from './routes/scanLogRoutes';
import pharmacistRoutes from './routes/pharmacistRoutes';
import blockchainRoutes from './routes/blockchainRoutes';
import errorMiddleware from './middleware/errorMiddleware';

import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { RequestHandler } from 'express';

const app = express();

// ----------------- Middleware -----------------
app.use(cors());
app.use(express.json());

// ----------------- Routes -----------------
app.use('/api', tagRoutes);
app.use('/api', challengeRoutes);
app.use('/api', scanLogRoutes);
app.use('/api/pharmacists', pharmacistRoutes);
app.use('/api/blockchain', blockchainRoutes);

// Simple home / health route so "Cannot GET /" goes away
app.get('/', (req, res) => {
  res.send('NFC-Simulated Drug Authentication Backend is running ✅');
});

// ----------------- Swagger Setup -----------------
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NFC-Simulated Drug Authentication API',
      version: '1.0.0',
      description: 'API documentation for the hackathon project',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
  },
  // 👇 IMPORTANT: scan your TypeScript route files
  apis: ['src/routes/*.ts'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
// Fix TypeScript overload: cast swagger-ui middleware to RequestHandler to satisfy app.use signatures
const swaggerServe = swaggerUi.serve as unknown as RequestHandler;
const swaggerSetup = swaggerUi.setup(swaggerDocs) as unknown as RequestHandler;
app.use('/api-docs', swaggerServe, swaggerSetup);

// ----------------- Error handling middleware -----------------
app.use(errorMiddleware);

export default app;
