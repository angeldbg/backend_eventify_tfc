import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

import { connectDB } from './db/db.js';
import adminRoutes from './routes/admin.routes.js';
import artistRoutes from './routes/artist.routes.js';
import authRoutes from './routes/auth.routes.js';
import eventRoutes from './routes/event.routes.js';
import ticketRoutes from './routes/ticket.routes.js';
import { errorHandlerMiddleware, notFoundMiddleware } from './middleware/error.middleware.js';
import { requestIdMiddleware } from './middleware/request-id.middleware.js';
import { requestLoggerMiddleware } from './middleware/request-logger.middleware.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);
app.use(requestLoggerMiddleware);

app.get('/health', (_req, res) => {
    res.json({ success: true, message: 'API running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/artists', artistRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

const startServer = async () => {
    await connectDB();

    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Eventify API running on port ${port}`);
    });
};

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
});

startServer().catch((error) => {
    console.error('Server bootstrap error:', error);
    process.exit(1);
});
