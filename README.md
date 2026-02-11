# Authentication System API

A complete, production-ready authentication system built with Node.js, Express, MongoDB, and JWT tokens. Features include user registration, email verification, login/logout, password reset, and secure token-based authentication.

## Features

-  User Registration with Email Verification
-  Login/Logout with JWT (Access + Refresh Tokens)
-  Password Reset Flow
-  Change Password (for authenticated users)
-  Protected Routes with Authentication Middleware
-  Input Validation
-  Email Notifications (HTML templates)
-  Rate Limiting
-  Secure Password Hashing (bcrypt)
-  HttpOnly Cookies for Token Storage

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcrypt
- **Email Service:** Nodemailer
- **Validation:** express-validator
- **Security:** express-rate-limit, cookie-parser

## Project Structure

```
auth-system/
├── src/
│   ├── config/
│   │   └── database.js           # MongoDB connection
│   ├── controllers/
│   │   └── auth.controller.js    # Authentication logic
│   ├── middlewares/
│   │   ├── auth.middleware.js    # JWT verification
│   │   └── validation.middleware.js  # Input validation
│   ├── models/
│   │   └── user.model.js         # User schema
│   ├── routes/
│   │   └── auth.routes.js        # API routes
│   ├── utils/
│   │   ├── generateTokens.js     # JWT token utilities
│   │   └── sendEmail.js          # Email service
│   ├── app.js                    # Express app setup
│   └── index.js                  # Entry point
├── public/
│   └── temp/                     # Temporary file storage
├── .env                          # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Gmail account (for sending emails)

### Steps

1. **Clone the repository**
   ```bash
   git clone <https://github.com/AtharvWadhawane/Auth_System.git>
   cd auth-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Server
   PORT=5000
   NODE_ENV=development

   # Database
   MONGODB_URI=mongodb://localhost:27017/auth-system

   # JWT Secrets
   JWT_ACCESS_SECRET=your_super_secret_access_key_change_this
   JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this
   JWT_ACCESS_EXPIRY=15m
   JWT_REFRESH_EXPIRY=7d

   # Email Configuration
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-gmail-app-password

   # Frontend URL (for email links)
   FRONTEND_URL=http://localhost:3000
   ```

4. **Setup Gmail App Password** (if using Gmail)
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Enable 2-Step Verification
   - Generate App Password for "Mail"
   - Use the 16-character password in `EMAIL_PASS`

5. **Start the server**
   ```bash
   npm run dev
   ```

   Server will run on `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api/auth
```

---

### 1. Register User

**Endpoint:** `POST /register`

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully. Please check your email to verify your account."
}
```

**Notes:**
- Password must be at least 6 characters with uppercase, lowercase, and number
- Sends verification email to user

---

### 2. Verify Email

**Endpoint:** `POST /verify-email`

**Request Body:**
```json
{
  "token": "verification_token_from_email"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully. You can now login."
}
```

**Notes:**
- Token expires in 24 hours
- Sends welcome email after verification

---

### 3. Login

**Endpoint:** `POST /login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "user_id",
    "username": "johndoe",
    "email": "john@example.com",
    "isEmailVerified": true
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Notes:**
- Tokens are also sent as httpOnly cookies
- Email must be verified before login

---

### 4. Logout

**Endpoint:** `POST /logout`

**Authentication Required:** Yes

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

**Notes:**
- Invalidates refresh token
- Clears authentication cookies

---

### 5. Refresh Access Token

**Endpoint:** `POST /refresh-token`

**Request Body:**
```json
{
  "refreshToken": "your_refresh_token"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Access token refreshed",
  "accessToken": "new_access_token"
}
```

**Notes:**
- Use when access token expires (15 minutes)
- Refresh token valid for 7 days

---

### 6. Forgot Password

**Endpoint:** `POST /forgot-password`

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset link sent to your email."
}
```

**Notes:**
- Sends password reset email with token
- Token expires in 1 hour
- Returns success even if email doesn't exist (security)

---

### 7. Reset Password

**Endpoint:** `POST /reset-password`

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "newPassword": "NewPassword456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successful. You can now login with your new password."
}
```

**Notes:**
- Token can only be used once
- New password must meet complexity requirements

---

### 8. Change Password

**Endpoint:** `POST /change-password`

**Authentication Required:** Yes

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "oldPassword": "Password123",
  "newPassword": "NewPassword456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password changed successfully. Please login again."
}
```

**Notes:**
- Requires valid access token
- Invalidates all sessions (logout all devices)
- New password must be different from old password

---

### 9. Get Current User

**Endpoint:** `GET /me`

**Authentication Required:** Yes

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "username": "johndoe",
    "email": "john@example.com",
    "isEmailVerified": true,
    "createdAt": "2026-01-27T10:00:00.000Z"
  }
}
```

---

## Authentication Flow

### Registration & Verification
```
1. User registers → System sends verification email
2. User clicks link in email → Email verified
3. User can now login
```

### Login & Token Management
```
1. User logs in → Receives access token (15min) + refresh token (7 days)
2. Access token expires → Use refresh token to get new access token
3. Refresh token expires → User must login again
```

### Password Reset
```
1. User requests password reset → System sends reset email
2. User clicks link and enters new password → Password updated
3. User logs in with new password
```

## Security Features

- **Password Hashing:** Bcrypt with salt rounds of 10
- **JWT Tokens:** Separate secrets for access and refresh tokens
- **HttpOnly Cookies:** Prevents XSS attacks
- **Rate Limiting:** 100 requests per 15 minutes per IP
- **Input Validation:** Server-side validation for all inputs
- **Email Verification:** Ensures valid email addresses
- **Token Expiry:** Short-lived access tokens, long-lived refresh tokens
- **Secure Password Reset:** Time-limited tokens, one-time use

## Error Handling

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created (registration)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid credentials/token)
- `403` - Forbidden (email not verified)
- `404` - Not Found
- `500` - Internal Server Error

## Testing

### Using Thunder Client (VS Code)

1. Install Thunder Client extension
2. Import the API endpoints
3. Test each endpoint with sample data

### Using Postman

1. Import the collection (create one with all endpoints)
2. Set up environment variables (base URL, tokens)
3. Test workflows: Register → Verify → Login → Protected Routes

### Manual Testing

```bash
# Health check
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"Password123"}'
```

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` or `production` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/auth-system` |
| `JWT_ACCESS_SECRET` | Secret for access tokens | Random 32+ character string |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | Random 32+ character string |
| `JWT_ACCESS_EXPIRY` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRY` | Refresh token lifetime | `7d` |
| `EMAIL_USER` | Email account | `your-email@gmail.com` |
| `EMAIL_PASS` | Email app password | 16-character app password |
| `FRONTEND_URL` | Frontend application URL | `http://localhost:3000` |

## Production Deployment

### Before Deploying:

1. **Security:**
   - Change all secret keys
   - Use strong, random strings for JWT secrets
   - Enable HTTPS
   - Set `NODE_ENV=production`
   - Add CORS configuration
   - Add Helmet.js for security headers

2. **Database:**
   - Use MongoDB Atlas or production MongoDB instance
   - Enable authentication
   - Set up backups

3. **Email:**
   - Consider using SendGrid, AWS SES, or Mailgun for production
   - Set proper SPF/DKIM records

4. **Monitoring:**
   - Add logging (Winston/Morgan)
   - Set up error tracking (Sentry)
   - Monitor API performance

### Deployment Platforms:

- **Render:** Easy deployment for Node.js apps
- **Railway:** Simple deployment with auto-scaling
- **Heroku:** Classic PaaS platform
- **AWS EC2:** Full control over infrastructure
- **DigitalOcean App Platform:** Managed deployment

## Future Enhancements

- [ ] OAuth integration (Google, GitHub, Facebook)
- [ ] Two-Factor Authentication (2FA)
- [ ] Session management (view/logout specific devices)
- [ ] Account deletion
- [ ] Email change with verification
- [ ] Username change
- [ ] Rate limiting per user (not just IP)
- [ ] Admin dashboard
- [ ] User roles and permissions
- [ ] API key generation for third-party access

## Troubleshooting

### Common Issues:

**1. Emails not sending**
- Check Gmail App Password is correct
- Verify 2-Step Verification is enabled
- Check firewall/antivirus isn't blocking port 587
- Try using a different email service

**2. MongoDB connection error**
- Ensure MongoDB is running: `mongosh`
- Check connection string in `.env`
- Verify database name is correct

**3. JWT token errors**
- Check secrets in `.env` are set
- Verify token hasn't expired
- Ensure `Authorization: Bearer <token>` header format

**4. CORS errors (when testing with frontend)**
- Add CORS middleware in `app.js`
- Configure allowed origins properly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - feel free to use this project for learning or production.

## Author 

Atharv S. Wadhawane

Built with ❤️ while learning backend development

## Acknowledgments

- Chai aur Code for backend fundamentals
- Express.js documentation
- MongoDB documentation
- JWT.io for token debugging

---

**Happy Coding!**