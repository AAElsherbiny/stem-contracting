const nodemailer = require('nodemailer');

function isConfigured() {
  const hasValue = (key) => Boolean(process.env[key]?.trim());
  return Boolean(
    hasValue('SMTP_HOST') && hasValue('SMTP_PORT') && hasValue('SMTP_USER') &&
    hasValue('SMTP_PASS') && hasValue('MAIL_FROM') && hasValue('COMPANY_EMAIL')
  );
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function buildInquiryText({ name, email, phone, serviceType, message }) {
  return [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Service: ${serviceType}`,
    '',
    message,
  ].join('\n');
}

// Tries again after a connection problem, so a short network drop does not lose the notification.
const CONNECTION_ERRORS = ['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EDNS'];
const RETRY_DELAYS = [30000, 300000];

async function sendWithRetry(message, send = (m) => transporter.sendMail(m), delays = RETRY_DELAYS) {
  for (const delay of delays) {
    try { return await send(message); }
    catch (error) { if (!CONNECTION_ERRORS.includes(error.code)) throw error; }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return send(message);
}

function sendInquiryNotification(inquiry) {
  return sendWithRetry({
    from: process.env.MAIL_FROM,
    to: process.env.COMPANY_EMAIL,
    replyTo: inquiry.email,
    subject: `New inquiry from ${inquiry.name} (${inquiry.serviceType})`,
    text: buildInquiryText(inquiry),
  });
}

module.exports = { sendInquiryNotification, isConfigured, sendWithRetry };
