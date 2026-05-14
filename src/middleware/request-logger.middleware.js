export const requestLoggerMiddleware = (req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
        const durationMs = Date.now() - start;
        const logLine = [
            `[${new Date().toISOString()}]`,
            `requestId=${req.requestId}`,
            `${req.method} ${req.originalUrl}`,
            `status=${res.statusCode}`,
            `duration=${durationMs}ms`
        ].join(' ');

        if (res.statusCode >= 500) {
            console.error(logLine);
            return;
        }

        if (res.statusCode >= 400) {
            console.warn(logLine);
            return;
        }

        console.log(logLine);
    });

    next();
};
