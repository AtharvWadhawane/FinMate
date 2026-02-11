import express from 'express';
import {
  register,
  verifyEmail,
  login,
  logout,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  changePassword
} from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  validateRegister,
  validateLogin,
  validateEmailVerification,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword
} from '../middlewares/validation.middleware.js';

const router = express.Router();

// Public routes
router.post('/register', validateRegister, register);
router.post('/verify-email', validateEmailVerification, verifyEmail);
router.post('/login', validateLogin, login);
router.post('/refresh-token', refreshAccessToken);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);

// Protected routes (require authentication)
router.post('/logout', authenticate, logout);
router.post('/change-password',authenticate ,validateChangePassword,changePassword);

// Test protected route
router.get('/me', authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

export default router;