import { Express, RequestHandler } from 'express';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NFC-Simulated Drug Authentication System API',
      version: '1.0.0',
      description: 'API documentation for the NFC-Simulated Drug Authentication System',
    },
    servers: [
      {
        url: 'http://localhost:5000',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API docs
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

const setupSwagger = (app: Express): void => {
  // swagger-ui-express middleware typing sometimes conflicts with express overloads.
  // Cast to RequestHandler/any to satisfy TypeScript while keeping runtime behavior.
  const serve = swaggerUi.serve as unknown as RequestHandler;
  const setup = swaggerUi.setup(swaggerDocs) as unknown as RequestHandler;
  app.use('/api-docs', serve, setup);
};

export default setupSwagger;