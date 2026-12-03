const AppError = require('../utils/AppError');

/**
 * Validates req.body, req.query, or req.params against a Zod schema.
 * Returns field-level validation errors as { fieldName: message }.
 */
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return next(new AppError('Validation failed. Please check the highlighted fields.', 422, fieldErrors));
    }
    req[source] = parsed.data;
    return next();
  };
}

module.exports = validate;
