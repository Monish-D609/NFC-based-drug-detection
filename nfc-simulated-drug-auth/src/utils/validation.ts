import { body, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validateCreateTag = [
  body('batchId').isString().withMessage('Batch ID must be a string'),
  body('expiry').isISO8601().withMessage('Expiry date must be a valid date in YYYY-MM-DD format'),
];

export const validateGetChallenge = [
  param('utid').isUUID().withMessage('UTID must be a valid UUID'),
];

export const validateVerifyTag = [
  body('utid').isUUID().withMessage('UTID must be a valid UUID'),
  body('response').isString().withMessage('Response must be a string'),
];

export const validateRequest = (req: Request, res: Response, next: NextFunction): any => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};