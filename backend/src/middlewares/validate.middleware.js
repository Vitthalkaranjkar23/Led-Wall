const ApiError = require('../utils/apiError')
const HTTP_STATUS = require('../utils/httpStatus')

/**
 * Middleware factory that validates req.body against a Zod schema
 * @param {import('zod').ZodSchema} schema
 * @param {'body'|'query'|'params'} source
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source])

    if (!result.success) {
      const issues = result.error.issues || result.error.errors || []
      const errors = issues.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }))

      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Validation failed',
        errors,
      })
    }

    req[source] = result.data
    return next()
  }
}

module.exports = validate
