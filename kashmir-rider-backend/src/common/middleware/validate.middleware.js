/**
 * Global Zod Validation Middleware
 * Validates body, query, and params safely
 */
export const validateRequest = (schema) => async (req, res, next) => {
  try {
    const validatedData = await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    /**
     * ✅ SAFE ASSIGNMENT
     * DO NOT overwrite req.query / req.params directly
     */
    // req.validated = validatedData;

    if (validatedData.body) {
      req.body = validatedData.body;
    }

    if (validatedData.query) {
      // merge instead of overwrite
      Object.assign(req.query, validatedData.query);
    }

    if (validatedData.params) {
      Object.assign(req.params, validatedData.params);
    }

    next();
  } catch (error) {
    next(error);
  }
};
