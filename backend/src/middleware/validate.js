import { HttpError } from '../utils/httpError.js';

/** Validate req.body against a zod schema and replace it with the parsed value. */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    throw new HttpError(400, 'Invalid request', result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
  }
  req.body = result.data;
  next();
};
