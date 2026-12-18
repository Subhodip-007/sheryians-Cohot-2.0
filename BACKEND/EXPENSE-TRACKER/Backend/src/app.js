import express from "express"
import morgan from "morgan"
import { authRouter } from "./routes/auth.routes.js";
import cookieParser from "cookie-parser"
import { handleError } from "./middleware/errorHandle.middleware.js";
import { expenseRouter } from "./routes/expense.routes.js";
import  cors  from "cors"
export const app = express();
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json()) 
app.use(cookieParser())
app.use(morgan());
app.use("/api/auth",authRouter)
app.use("/api/expense",expenseRouter)
app.use(handleError)