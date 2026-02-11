import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import {apiError} from "../utils/apiError.utils.js"

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, 'Username is required'],
            unique: true,
            lowercase: true,
            trim: true,
            minlength: [3, 'Username must be at least 3 characters'],
            maxlength: [20, 'Username cannot exceed 20 characters']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Please enter a valid email'
            ]
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false // This field will NOT be returned in queries by default.
        },
        refreshToken: {
            type: String,
            select: false // Don't return refresh token in queries
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },
        emailVerificationToken: {
            type: String,
            select: false
        },
        emailVerificationExpiry: {
            type: Date,
            select: false
        },
        passwordResetToken: {
            type: String,
            select: false
        },
        passwordResetExpiry: {
            type: Date,
            select: false
        }

    }, { timestamps: true }
);

// Hash password before saving (middleware)
userSchema.pre('save', async function () {
    // Only hash if password is modified (or new)
    if (!this.isModified('password')) return;

    this.password = await bcrypt.hash(this.password, 10);
});

// to verify login passwords. 

userSchema.methods.comparePassword = async function (candidatePassword) {
    const ismatch = await bcrypt.compare(candidatePassword, this.password);
    return ismatch; // Just return true/false
};

// Method to generate email verification token
userSchema.methods.generateEmailVerificationToken = function () {
    const verificationToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);

    this.emailVerificationToken = verificationToken;
    this.emailVerificationExpiry = Date.now() + 24 * 60 * 60 * 1000; // 24 hours (hr:min:sec:millisec)

    //24 × 60 × 60 × 1000 = 86,400,000 ms

    return verificationToken;
};

userSchema.methods.generatePasswordResetToken = function () {
    const resetToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);

    this.passwordResetToken = resetToken;
    this.passwordResetExpiry = Date.now() + 1 * 60 * 60 * 1000 // 1hour

    return resetToken;
};
    
const User = mongoose.model('User', userSchema); //later it will become users in db

export default User;