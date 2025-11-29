const path = require('path');
// 1. Construct the absolute path to the .env file
// This goes up one level from 'controller' to 'backend'
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const nodemailer = require('nodemailer');

const sendEmail = async (req, res) => { 
    // Debugging: Print credentials to terminal to confirm they are loaded
    console.log("DEBUG: Email User:", process.env.ADMIN_EMAIL);
    console.log("DEBUG: Email Pass:", process.env.ADMIN_EMAIL_PASSWORD ? "Loaded" : "Missing");

    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_EMAIL_PASSWORD) {
        return res.status(500).json({ 
            message: "Server Error: Email credentials missing in .env",
            emailSend: false 
        });
    }

    const { email, password } = req.body;
    
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.ADMIN_EMAIL,
                pass: process.env.ADMIN_EMAIL_PASSWORD
            }
        });

        const emailTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Account Details</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f4f4f4;">
            <h3>Welcome to JFC Corporative Bank</h3>
            <p>Username: ${email}</p>
            <p>Password: ${password}</p>
        </body>
        </html>
        `;

        const mailOption = {
            from: process.env.ADMIN_EMAIL,
            to: email,
            subject: 'Bank Authentication',
            html: emailTemplate,
        }

        const info = await transporter.sendMail(mailOption);
        console.log("Email sent:", info.response);
        
        return res.status(200).json({
            message: "Sending success !",
            emailSend: true
        });

    } catch (err) {
        console.error("Nodemailer Error:", err);
        return res.status(500).json({
            message: "Sending failed !",
            emailSend: false,
            error: err.message
        });
    }
}

module.exports = {
    sendEmail
};