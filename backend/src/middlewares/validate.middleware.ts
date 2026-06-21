import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate the request body. Can be extended to validate query/params if needed.
      const parsedData = schema.parse(req.body);
      req.body = parsedData; // Replace body with validated/transformed data
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: error.issues[0].message });
        return;
      }
      next(error);
    }
  };
};
