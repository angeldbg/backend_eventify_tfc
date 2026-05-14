import dns from 'dns';
import mongoose from 'mongoose';

// Lo dejo fijado para evitar errores de DNS cuando Mongo tarda en resolver.
dns.setServers(['8.8.8.8', '1.1.1.1']);

export const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB connected on host ${connection.connection.host}`);
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
};
