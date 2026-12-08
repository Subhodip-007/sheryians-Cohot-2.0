import { app } from "../app.js";
import { Router } from "express"
import { loginValidator, registerValidator } from "../validator/auth.validator.js";
import { getMeController, loginController, logoutController, registerController, rotateTokenController, verifyOTPController } from "../controller/auth.controller.js";
import { tokenVerify } from "../middleware/verifyToken.js";
export const authRouter = Router()
authRouter.post("/register",registerValidator,registerController);

authRouter.post("/login",loginValidator,loginController);
authRouter.get("/getMe",tokenVerify,getMeController)
authRouter.get("/rotate",rotateTokenController)
authRouter.post("/verifyOTP",verifyOTPController)
authRouter.post("/logout", tokenVerify, logoutController);