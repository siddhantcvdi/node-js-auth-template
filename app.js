import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { notFound, errorHandler } from './middlewares/error.middleware.js';
import router from './routes/index.js';

const app = express();

app.use(cors({
    origin: '*'
}));
app.use(express.json());
app.use(cookieParser());

// API routes
app.use('/api/v1', router);

app.use(notFound);
app.use(errorHandler);

export default app;
