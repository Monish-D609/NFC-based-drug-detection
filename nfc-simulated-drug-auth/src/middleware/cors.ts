import { Request, Response, NextFunction } from 'express';
import cors from 'cors';

const corsOptions = {
  origin: '*', // Allow all origins, adjust as necessary for production
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

export const corsMiddleware = cors(corsOptions);