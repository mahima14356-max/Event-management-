import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import userRouter from "./routes.js/user.route.js";
import eventRouter from "./routes.js/event.route.js";
import { errorMiddleware } from "./middlrewares/error.middleware.js";


dotenv.config();// load env into file
// const PORT = process.env.PORT;
const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/user", userRouter);
app.use("/event", eventRouter);

app.use(errorMiddleware);

mongoose.connect(process.env.MONGO_URL)
.then(()=>{
  console.log("connected to MongoDB");
  app.listen(3000, ()=>{
    console.log("Server running at port 3000");
  })
})