import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import connectDB from "./config/database.js";
import app from "./app.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

dotenv.config({ path: path.resolve(currentDirectory, "../../.env") });

const startServer = async () => {
    try {
        await connectDB();

        app.listen(process.env.PORT || 8000, () => {
            console.log(`Server is running on PORT:${process.env.PORT || 8000}`);
        });

    } catch (error) {
        console.error("MongoDB connection failed!", error);
    }
};

startServer();