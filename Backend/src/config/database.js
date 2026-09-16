import mongoose from "mongoose";//helps node.js app to talk to MongoDB database easily
const connectDB = async()=>{ //async await-to delay certain tasks from starting before the current one finishes.
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MongoDB_URI}`)
        console.log(`\n MongoDB connected!
            ${connectionInstance.connection.host}`//teels me the address of the connection instance
        );
        
    } catch (error) {
        console.log("MongoDb connection failed!",error);
        process.exit(1)//ensures when the process is done it exits and moves onto another task
    }
}; 
export default connectDB;//to  use this instance in other files.