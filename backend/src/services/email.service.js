const nodemailer = require('nodemailer')
const logger = require('../utils/logger')

// Create transport dynamically based on env
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '1025', 10),
  secure: false, // true for 465, false for other ports
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined,
})

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Wallet App" <no-reply@wallet.internal>',
      to,
      subject,
      text,
      html,
    })
    logger.info(`Email sent to ${to}: ${info.messageId}`)
    return info
  } catch (err) {
    logger.warn(`Failed to send email to ${to}: ${err.message}`)
    // Email failure must not break main application execution
    return null
  }
}

const sendTransactionReceipt = async (email, txDetails) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #4f46e5; padding: 20px; color: white; text-align: center;">
        <h2>Transaction Receipt</h2>
      </div>
      <div style="padding: 20px;">
        <p>Hello,</p>
        <p>Your transaction has been processed successfully.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Reference ID:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${txDetails.referenceId || txDetails.reference_id}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Type:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${txDetails.type}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Amount:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">₹${Number(txDetails.amount).toFixed(2)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Date:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${new Date().toLocaleString()}</td></tr>
        </table>
      </div>
    </div>
  `
  return await sendEmail({ to: email, subject: `Wallet Receipt - ${txDetails.type}`, html })
}

const sendWelcomeEmail = async (email, name) => {
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Welcome to Digital Wallet, ${name}!</h2>
      <p>Your digital wallet account has been initialized with simulated money capability.</p>
    </div>
  `
  return await sendEmail({ to: email, subject: 'Welcome to Digital Wallet!', html })
}

module.exports = { sendEmail, sendTransactionReceipt, sendWelcomeEmail }
