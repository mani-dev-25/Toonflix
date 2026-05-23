const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  let transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Use configured SMTP (default to Gmail)
    transporter = nodemailer.createTransport({
      service: process.env.SMTP_SERVICE || 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Fallback: If no credentials provided, use Ethereal
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log(`Using auto-generated Ethereal test account: ${testAccount.user}`);
  }

  const message = {
    from: `${process.env.FROM_NAME || 'ToonFlix'} <${process.env.SMTP_USER || 'noreply@toonflix.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html
  };

  const info = await transporter.sendMail(message);

  if (!process.env.SMTP_USER) {
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } else {
    console.log(`Email sent successfully to ${options.email}`);
  }
};

module.exports = sendEmail;
