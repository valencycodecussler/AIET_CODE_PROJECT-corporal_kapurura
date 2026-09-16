//this dependency helps us extract environment variables to use them across the server globally.
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import app  from "./app.js";
//this is how the env file will be accessed from the file path to get your env variables
dotenv.config({
    path: './.env'});
const startServer = async()=>{
    try {
        await connectDB(); //import the connectDB from config folder database
        app.on("Error!",(error)=>{
            console.log("Error!",error);
            throw error;
        });

        app.listen(process.env.PORT || 8000,()=>{
            console.log(`Server is running on PORT:${process.env.PORT}`);
        })

    } catch (error) {
        console.log(error);
        {
            console.log("MongoDB connection failed!",err);
        }

    }
}
startServer();