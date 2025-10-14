import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from 'cors';
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN_URL,
    credentials: true
}));

app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

import routerAPI from './routes/index.js';

routerAPI(app);

export default app
