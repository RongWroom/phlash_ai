// server/services/emailService.js
const nodemailer = require('nodemailer');

// Create a single transporter for the application
let transporter;

// Function to create a test account and transporter
const initializeEmailService = async () => {
  if (transporter) {
    return transporter;
  }

  try {
    // Create a test account with Ethereal
    let testAccount = await nodemailer.createTestAccount();

    console.log('Ethereal test account created:');
    console.log(`User: ${testAccount.user}`);
    console.log(`Pass: ${testAccount.pass}`);
    console.log('------------------------------------');

    // Create a transporter object using the test account
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    return transporter;
  } catch (error) {
    console.error('Failed to create Ethereal test account:', error);
    // Fallback to a simple console logger if Ethereal fails
    return null;
  }
};

// Function to send an outreach email
const sendOutreachEmail = async (photographer, userRequest) => {
  const mailer = await initializeEmailService();

  if (!mailer) {
    console.log('--- EMAIL SIMULATION (Mailer not available) ---');
    console.log(`To: ${photographer.name}`);
    console.log(`Subject: Photography Inquiry via Phlash AI`);
    console.log(`Body:`, userRequest);
    console.log('-------------------------------------------------');
    return { success: true, message: 'Email simulated in console.' };
  }

  const mailOptions = {
    from: '"Phlash AI Concierge" <concierge@phlash.ai>',
    to: 'photographer@example.com', // In a real scenario, this would be photographer.email
    subject: 'Photography Inquiry via Phlash AI',
    text: `Hello ${photographer.name},

A client is interested in your photography services for a ${userRequest.type} shoot.

Details:
- Budget: ${userRequest.budget}
- Date: ${userRequest.date}

Could you please let us know if you are available?

Best regards,
Phlash AI Concierge`,
    html: `<p>Hello ${photographer.name},</p><p>A client is interested in your photography services for a <strong>${userRequest.type}</strong> shoot.</p><h3>Details:</h3><ul><li>Budget: ${userRequest.budget}</li><li>Date: ${userRequest.date}</li></ul><p>Could you please let us know if you are available?</p><p>Best regards,<br>Phlash AI Concierge</p>`,
  };

  try {
    let info = await mailer.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    // Preview only available when sending through an Ethereal account
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    return { success: true, previewUrl: nodemailer.getTestMessageUrl(info) };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send outreach email.');
  }
};

module.exports = { sendOutreachEmail };
