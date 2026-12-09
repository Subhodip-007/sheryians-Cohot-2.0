
import { config } from "../config/config.js";
import { sessionModel } from "../model/session.model.js";
import UserModel from "../model/user.model.js";
import { generateToken } from "../utils/tokenGenereter.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { generateOtp, getOtpHtml } from "../utils/generateOTP.js";
import OtpModel from "../model/otp.model.js";
import { sendEmail } from "../services/mail.service.js";
export const registerController  = async (req,res,next)=>{
    try{
            const { username,email,password } = req.body;
            const user = await UserModel.findOne({
                $or:[
                    {username},
                    {email}
                ]
            }) 
            if(user){
                const error = new Error("user already exist");
                error.statusCode = 403;
                return next(error)
            } 
                const newUser = await UserModel.create({
                username,
                email,
                password
                })
                const otp = generateOtp()
                const html = getOtpHtml(otp)
                const otpHash = await bcrypt.hash(otp,10);
                await OtpModel.create({
                    email:email,
                    otp:otpHash
                })
                await sendEmail(
    email,
    "Verify Your Account",
    `Your OTP is ${otp}. It expires in 5 minutes.`,
    html
);
            res.status(200).json({
                success:true,
                message:"user registered successful",
                user:{
                    username:newUser.username,
                    email:newUser.email,
                }
                
            })


    }catch(err){
        return next(err)
    }
}

export const loginController = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        const user = await UserModel.findOne({
            $or: [
                ...(username ? [{ username }] : []),
                ...(email ? [{ email }] : [])
            ]
        }).select("+password");

        // Check if user exists
        if (!user) {
            const error = new Error("Invalid credentials");
            error.statusCode = 401;
            return next(error);
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            const error = new Error("Invalid credentials");
            error.statusCode = 401;
            return next(error);
        }
           if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email first"
            });
        }

        const refreshToken = generateToken.generateRefreshToken(user);
        const accessToken = generateToken.generateAccessToken(user);
        const hashtoken = await bcrypt.hash(refreshToken,10)
        const session = await  sessionModel.create({
            user:user._id,
            token:hashtoken,
            ip:req.ip,
            userAgent:req.headers["user-agent"]
        })

        // Set cookie
        res.cookie("Token", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                username: user.username,
                email: user.email,
                accessToken:accessToken
            }
        });

    } catch (err) {
        next(err);
    }
};

export const getMeController = async (req, res, next) => {
    try {

        // 2 middlemare verify token and find user 
         const user = await UserModel.findById(req.user._id)
            .select("-password");
        // 4. Check whether user exists
        if (!user) {
            const error = new Error("User not found");
            error.statusCode = 404;
            return next(error);
        }

        // 5. Send response
        return res.status(200).json({
            success: true,
            message: "User fetched successfully",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (err) {
        if (err.name === "TokenExpiredError" ||
            err.name === "JsonWebTokenError") {
            err.statusCode = 401;
            err.message = "Invalid or expired token";
        }

        return next(err);
    }
};

export const rotateTokenController = async (req, res, next) => {
    try {
        // 1. Get refresh token from cookie
        const refreshToken = req.cookies.Token;

        if (!refreshToken) {
            const error = new Error("Refresh token not found");
            error.statusCode = 401;
            return next(error);
        }

        // 2. Verify refresh token
        const decoded = jwt.verify(
            refreshToken,
            config.REFRESH_SECRET
        );

        // 3. Find active session belonging to the user
        const session = await sessionModel.findOne({
            user: decoded._id,
            revoked: false
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session not found or revoked"
            });
        }

        // 4. Compare incoming refresh token with stored hash
        const isMatch = await bcrypt.compare(
            refreshToken,
            session.token
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token"
            });
        }

        // 5. Generate new access token
        const accessToken = generateToken.generateAccessToken({
            _id: decoded._id
        });

        // 6. Generate new refresh token
        const newRefreshToken = generateToken.generateRefreshToken({
            _id: decoded._id
        });

        // 7. Hash the new refresh token
        const hashedToken = await bcrypt.hash(
            newRefreshToken,
            10
        );

        // 8. Update existing session
        session.token = hashedToken;
        await session.save();

        // 9. Set new refresh token in cookie
        res.cookie("Token", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });

        // 10. Send new access token
        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully",
            accessToken
        });

    } catch (err) {
        return next(err);
    }
};

export const logoutController = async (req, res, next) => {
    try {
       const token  = req.cookies.Token;
       if(!token){
        const error = new Error("token not found")
        error.statusCode = 404;
        return next(error)
       }
       const session = await sessionModel.findOne({
    user: req.user._id,
    revoked: false
});

if (!session) {
    return res.status(401).json({
        success: false,
        message: "Session not found or revoked"
    });
}

const isMatch = await bcrypt.compare(token, session.token);

if (!isMatch) {
    return res.status(401).json({
        success: false,
        message: "Invalid refresh token"
    });
}
       session.revoked = true;
       await session.save()
       res.clearCookie("Token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
});
    return res.status(200).json({
    success: true,
    message: "Logged out successfully"
});
    } catch (err) {
       return next(err);
    }
};
// logout all 



export const verifyOTPController = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        // 1. Find OTP associated with email
        const verify = await OtpModel.findOne({ email });

        if (!verify) {
            return res.status(404).json({
                success: false,
                message: "OTP not found or expired"
            });
        }

        // 2. Compare entered OTP with hashed OTP
        const isValidOTP = await bcrypt.compare(otp, verify.otp);

        if (!isValidOTP) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // 3. Check OTP expiration
        if (verify.expiresAt < new Date()) {
            await OtpModel.deleteOne({ _id: verify._id });

            return res.status(400).json({
                success: false,
                message: "OTP has expired"
            });
        }

        // 4. Mark user as verified
        await UserModel.findOneAndUpdate(
            { email },
            { isVerified: true }
        );

        // 5. Delete used OTP
        await OtpModel.deleteOne({ _id: verify._id });

        return res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (err) {
        return next(err);
    }
};

// for logout 
// during login set refresh token 
///hash and create a session storing hashed reftoken , user , ip , useragent
// then access token an alll

// in rotate take token from cookie and hash and find session with revoke false 
// if now set new token in session 
 // logout feature send email and otp
