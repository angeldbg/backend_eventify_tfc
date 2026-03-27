import mongoose from 'mongoose';
import dns from 'dns';

// A veces daba problemas de resolución DNS en local, con esto se arregló
dns.setServers(['8.8.8.8', '1.1.1.1']);

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB conectado en ${conn.connection.host}`);
    } catch (error) {
        console.error('Error al conectar a MongoDB:', error);
        process.exit(1);
    }
};