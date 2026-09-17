import express from "express";

const app = express();//created an instance of an Express app
app.use(express.json());//gives our server the ability to pass on the json requests it gets from the client side 

//Import Routes

import userRouter from './routes/userRoutes.js';

//Declare Routes Paths

app.use("/api/v1/users", userRouter);

//exampleroute:
//http:localhost:4000/api/v1/users/register

export default app;