import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './src/api/config/database.js';
import webhookRoutes from './src/api/routes/webhookRoute.js';

dotenv.config();
const PORT = process.env.PORT;
const app = express();

// middlewares
app.use(express.json());

// Routes
app.use('/api/v1/webhook', webhookRoutes);

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    })
});