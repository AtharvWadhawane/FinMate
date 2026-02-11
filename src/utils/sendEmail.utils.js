import nodemailer from "nodemailer";

// - Transporter: Think of it as the "mail delivery truck." 
// It knows how to connect to an email service (like Gmail) and deliver your messages.

/*
in the auth section, that’s your sender email account. 
It’s the identity Nodemailer uses to log in to Gmail/Outlook and actually deliver the message.

*/
const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'Gmail', // or can be 'outlook', 'yahoo','hotmail' etc
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS, //app specific gmail password

        },
    });
};

//Send email verification
export const sendVerificationEmail = async (email, username, verificationToken) => {
    try {
        const transporter = createTransporter();

        const verificationURL = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

        const mailOptions = {
            from: `"Auth_System" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Verify Your Email Address',
            html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome, ${username}!</h1>
                    </div>
                    <div class="content">
                        <h2>Verify Your Email Address</h2>
                        <p>Thanks for signing up! Please verify your email address to complete your registration.</p>
                        <p>Click the button below to verify your email:</p>
                        <a href="${verificationURL}" class="button">Verify Email</a>
                        <p>Or copy and paste this link into your browser:</p>
                        <p style="word-break: break-all; color: #667eea;">${verificationURL}</p>
                        <p><strong>Note:</strong> This link will expire in 24 hours.</p>
                        <p>If you didn't create an account, please ignore this email.</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated email. Please do not reply.</p>
                    </div>
                </div>
            </body>
            </html>
         `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Verification email sent : ', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending verification email:', error);
        throw new Error('Failed to send verification email !');
    }
};

// Send password reset email 

export const sendPasswordResetEmail = async (email, username, resetToken) => {
    try {
        const transporter = createTransporter();

        const resetURL = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        const mailOptions = {
            from: `"Auth_System" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Password Reset Request',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #2563EB; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset</h1>
            </div>
            <div class="content">
              <h2>Hello, ${username}</h2>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <a href="${resetURL}" class="button">Reset Password</a>
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #f5576c;">${resetURL}</p>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong>
                <ul style="margin: 10px 0;">
                  <li>This link will expire in 1 hour</li>
                  <li>If you didn't request this, please ignore this email</li>
                  <li>Your password will remain unchanged</li>
                </ul>
              </div>
              <p>If you're having trouble, contact our support team.</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
        };
        const info = await transporter.sendMail(mailOptions);
        console.log('Password reset email sent: ', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.log('Error sending password reset email: ', error);
        throw new Error('Failed to send password reset email');
    }
};

//Send welcome email (after successful verification)

export const sendWelcomeEmail = async (email, username) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"Auth_System" <${process.env.EMAIL_USER}>`,
            to: email,
            subject : 'Welcome to Our Platform',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome Aboard!</h1>
            </div>
            <div class="content">
              <h2>Hi ${username},</h2>
              <p>Your email has been successfully verified! Welcome to our platform.</p>
              <p>Here's what you can do next:</p>
              <ul>
                <li>Complete your profile</li>
                <li>Explore features</li>
                <li>Connect with others</li>
              </ul>
              <p>If you have any questions, feel free to reach out to our support team.</p>
              <p>Happy exploring!</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Welcome email sent',info.messageId);
        return { success : true, messageId : info.messageId }; 
    } catch (error) {
        console.error('Error sending welcome email: ',error);
        return { success : false, error : error.message }; //no need to send error 
    }
};