import jwt from "jsonwebtoken";
import { apiError } from "./apiError.utils.js";


// jwt.sign(payload, secret, options)
export const generateAccessToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRY }
    );
};

export const generateRefreshToken = (userId) =>{
    return jwt.sign(
        {userId},
        process.env.JWT_REFRESH_SECRET,
        {expiresIn : process.env.JWT_REFRESH_EXPIRY}
    );
};

export const verifyAccessToken = (token) =>{
    try {
        return jwt.verify(token,process.env.JWT_ACCESS_SECRET);
    } catch (error) {
        throw new apiError(401, [], 'Invalid or expired access token');
    }
};

export const verifyRefreshToken = (token) =>{
    try {
        return jwt.verify(token,process.env.JWT_REFRESH_SECRET);
    } catch (error) {
        throw new apiError(401, [], 'Invalid or expired refresh token');
    }
};
