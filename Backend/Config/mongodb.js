import mongoose from "mongoose";
import dotenv from "dotenv/config";
import dns from "dns";

dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = async () => {
    try{
        const conn = await mongoose.connect(process.env.MONGODB_URI)
        console.log(`MongoDB Connected Successfully`);
    }catch(error){
        console.error('MongoDB connection failed:', error.message)
        throw error
    }
}

export default connectDB;
