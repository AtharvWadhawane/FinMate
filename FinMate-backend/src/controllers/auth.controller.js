import User from "../models/user.model.js";
import { generateAccessToken, generateRefreshToken,verifyRefreshToken } from "../utils/generateTokens.utils.js"
import {
    sendVerificationEmail,
    sendPasswordResetEmail,
    sendWelcomeEmail
} from '../utils/sendEmail.utils.js';

// Cookie options
const cookieOptions = {
    httpOnly: true, // Prevents client-side JS from accessing the cookie
    secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
    sameSite: 'strict', // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

// Register new user
export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password
        });
        // Generate email verification token
        const verificationToken = user.generateEmailVerificationToken();
        await user.save({ validateBeforeSave: false });

        // Send verification email 
        try {
            await sendVerificationEmail(email, username, verificationToken);
        } catch (emailError) {
            // If email fails, still return success but log the error
            console.error('sending Email failed:', emailError);
        }

        // For now, just return the token in response (ONLY FOR DEVELOPMENT)

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please verify your email.',
            verificationToken, // Remove this in production
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                isEmailVerified: user.isEmailVerified
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/*
generate a secret token, email it to the user, and when they send it back, you confirm they own the email and mark them as verified.
*/
// Verify email
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;

        const user = await User.findOne({
            emailVerificationToken: token,
            emailVerificationExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification token'
            });
        }
        // Mark email as verified
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpiry = undefined;
        await user.save({ validateBeforeSave: false });

        try {
            await sendWelcomeEmail(user.email, user.username);
        } catch (emailError) {
            console.error('Welcome email failed:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Email verified successfully. You can now login.'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Login user
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user with password field (remember select: false in model)
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if email is verified
        if (!user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email before logging in'
            });
        }

        // Compare password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Save refresh token to database
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        // Send tokens in cookies
        res
            .cookie('accessToken', accessToken, {
                ...cookieOptions,
                maxAge: 15 * 60 * 1000 // 15 minutes
            })
            .cookie('refreshToken', refreshToken, cookieOptions)
            .status(200)
            .json({
                success: true,
                message: 'Login successful',
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    isEmailVerified: user.isEmailVerified
                },
                // Also send tokens in response body (for mobile apps that can't use cookies)
                accessToken,
                refreshToken
            });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Logout user
export const logout = async (req, res) => {
    try {
        // Get user ID from authenticated request 
        const userId = req.user._id;

        // Remove refresh token from database
        await User.findByIdAndUpdate(userId, {
            refreshToken: undefined
        });

        // Clear cookies
        res
            .clearCookie('accessToken', cookieOptions)
            .clearCookie('refreshToken', cookieOptions)
            .status(200)
            .json({
                success: true,
                message: 'Logout successful'
            });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Refresh access token
export const refreshAccessToken = async (req, res) => {
    try {
        const { refreshToken } = req.cookies || req.body;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: 'Refresh token required'
            });
        }

        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);

        // Find user with this refresh token
        const user = await User.findOne({
            _id: decoded.userId,
            refreshToken
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid refresh token'
            });
        }

        // Generate new access token
        const newAccessToken = generateAccessToken(user._id);

        res
            .cookie('accessToken', newAccessToken, {
                ...cookieOptions,
                maxAge: 15 * 60 * 1000 // 15 minutes
            })
            .status(200)
            .json({
                success: true,
                message: 'Access token refreshed',
                accessToken: newAccessToken
            });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid or expired refresh token'
        });
    }
};

// Forgot password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            // Don't reveal if user exists or not (security)
            return res.status(200).json({
                success: true,
                message: 'If an account with that email exists, a password reset link has been sent.'
            });
        }

        // Generate reset token
        const resetToken = user.generatePasswordResetToken();
        await user.save({ validateBeforeSave: false });

        try {
            await sendPasswordResetEmail(user.email, user.username, resetToken);
        } catch (emailError) {
            // If email fails, remove the reset token
            user.passwordResetToken = undefined;
            user.passwordResetExpiry = undefined;
            await user.save({ validateBeforeSave: false });

            return res.status(500).json({
                success: false,
                message: 'Error sending password reset email. Please try again later.'
            });
        }

        // For now, return token in response (ONLY FOR DEVELOPMENT)

        res.status(200).json({
            success: true,
            message: 'Password reset link sent to your email',
            resetToken // Remove this in production
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Reset password
export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        const user = await User.findOne({
            passwordResetToken: token,
            passwordResetExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        // Update password
        user.password = newPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpiry = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successful. You can now login with your new password.'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

//change Password
export const changePassword = async (req, res) => {
    try {
        //Extract data : 
        const { oldPassword, newPassword } = req.body;
        const userId = req.user._id;

        //Find user password 
        const user = await User.findById(userId).select('+password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found!'
            });
        }

        //verify oldPassword
        const isPasswordValid = await user.comparePassword(oldPassword);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is Incorrect !'
            });
        }

        //if oldPassword and password in databases matches 
        //upadte the password to new password 

        user.password = newPassword;

        //logout all devices
        user.refreshToken = undefined;

        //Save the user with updated info

        await user.save();

        //send a success response

        res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please login again.'
        });


    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};