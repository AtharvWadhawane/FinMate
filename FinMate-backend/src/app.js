import express from "express"; //Imports Express framework → core server engine.
import cookieParser from "cookie-parser"; //Allows backend to read cookies (JWT tokens stored securely).
import rateLimit from "express-rate-limit"; //Protects against: Brute-force attacks,OTP spam,Credential stuffing
import cors from "cors";
const app = express();

//app.use -  to set middleware/configuration 

app.use(cors({
  // origin: process.env.CORS_ORIGIN,
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'] 
}));

// Rate limiting (prevent brute force attacks)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

//security configs middlewares

app.use(express.json({ limit: '16kb' })); // Parse JSON body
app.use(express.urlencoded({ extended: true, limit: '16kb' })); // Parse URL-encoded data
app.use(cookieParser()); // Parse cookies
app.use('/api/', limiter); // Apply rate limiting to all API routes


import authRoutes from './routes/auth.routes.js';
app.use('/api/auth', authRoutes);


import categoryRoutes from './routes/category.routes.js'
app.use('/api/categories',categoryRoutes);


import transactionRoutes from './routes/transaction.routes.js'
app.use('/api/transactions',transactionRoutes);

import budgetRoutes from './routes/budget.routes.js'
app.use('/api/budgets',budgetRoutes);


// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});


//for Testing .....
app.delete('/delete-user/:email', async (req, res) => {
  const User = (await import('./models/user.model.js')).default;
  await User.deleteOne({ email: req.params.email });
  res.json({ success: true, message: 'User deleted' });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

export default app

