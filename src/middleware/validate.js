// Generic Joi validation middleware
module.exports = (schema, property = 'body') => (req, res, next) => {
    const { error, value } = schema.validate(req[property], { abortEarly: false, stripUnknown: true });
    if (error) {
        return next({ status: 400, message: 'Validation failed', details: error.details.map(d => d.message) });
    }
    req[property] = value;
    next();
};
