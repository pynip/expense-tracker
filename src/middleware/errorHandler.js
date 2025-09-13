module.exports = function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Server error';
    if (process.env.NODE_ENV !== 'test') {
        console.error('[ERROR]', message, err.stack); // minimal logging
    }
    res.status(status).json({
        message,
        ...(err.details ? { details: err.details } : {}),
    });
};
