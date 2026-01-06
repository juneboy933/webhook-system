import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();

export const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;
    if(!mongoUri){
        console.error('MONGO URI is not defined in environment variables')
        process.exit(1);
    }
    try {
        await mongoose.connect(mongoUri);
        console.log('MONGODB connected successfully');

        mongoose.connection.on('error', (err) => {
            console.error('MONGODB runtime error:', err);
        })

        mongoose.connection.on('disconnected', () => {
            console.warn('MONGODB disconnected');
        });
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message);
        process.exit(1);
    }
}