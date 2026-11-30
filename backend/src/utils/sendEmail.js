import nodemailer from "nodemailer"

// ─────────────────────────────────────────
// sendEmail — Reusable email sender
//
// HOW TO CALL:
// await sendEmail({
//   to: "user@gmail.com",
//   subject: "Reset Password",
//   html: "<p>Click here to reset</p>"
// })
// ─────────────────────────────────────────

// WAY 1 — Gmail with nodemailer (recommended for beginners) ✅
const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,  // your gmail
      pass: process.env.EMAIL_PASS,  // gmail APP password
      // NOTE: use App Password NOT your real gmail password
      // Google Account → Security → 2FA → App Passwords → Generate
    },
  })

  const mailOptions = {
    from: `"${process.env.APP_NAME || "MyApp"}" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  }

  await transporter.sendMail(mailOptions)
}

// WAY 2 — Using SMTP directly (works with any email provider)
// const sendEmail = async ({ to, subject, html }) => {
//   const transporter = nodemailer.createTransport({
//     host: process.env.SMTP_HOST,     // e.g. smtp.gmail.com
//     port: process.env.SMTP_PORT,     // 587 for TLS, 465 for SSL
//     secure: false,                   // true for port 465
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.EMAIL_PASS,
//     },
//   })
//   await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html })
// }

// WAY 3 — Using Resend (modern, best for production)
// npm install resend
// import { Resend } from "resend"
// const resend = new Resend(process.env.RESEND_API_KEY)
// const sendEmail = async ({ to, subject, html }) => {
//   await resend.emails.send({
//     from: "MyApp <noreply@yourdomain.com>",
//     to,
//     subject,
//     html,
//   })
// }

// WAY 4 — Using SendGrid (popular in companies)
// npm install @sendgrid/mail
// import sgMail from "@sendgrid/mail"
// sgMail.setApiKey(process.env.SENDGRID_API_KEY)
// const sendEmail = async ({ to, subject, html }) => {
//   await sgMail.send({ from: "noreply@yourdomain.com", to, subject, html })
// }

export { sendEmail }
