
const { Resend } = require('resend');

const fields = [
  'name',
  'phone',
  'email',
  'investmentType',
  'investmentAmount',
  'investmentDuration',
  'discussionDate',
  'discussionTime'
];

module.exports = async function sendEmail(req, res) {

  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Please submit the consultation form.'
    });
  }

  const data = req.body || {};

  // Validate form fields
  const invalid = fields.some(
    key =>
      typeof data[key] !== 'string' ||
      !data[key].trim() ||
      data[key].length > 180 ||
      /[\r\n]/.test(data[key])
  );

  if (
    invalid ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email) ||
    !/^[+\d ()-]{7,24}$/.test(data.phone) ||
    !['sip', 'lump-sum'].includes(data.investmentType) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data.discussionDate) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.discussionTime)
  ) {
    return res.status(400).json({
      error: 'Please check the contact details, date and time.'
    });
  }

  // Check Resend API configuration
  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({
      error: 'Email is unavailable. Please contact us by phone.'
    });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {

    const { data: emailData, error } = await resend.emails.send({

      from: process.env.EMAIL_FROM ||
        'GreenStone Investment <onboarding@resend.dev>',

      to: [
        process.env.EMAIL_TO || 'gopalkkotecha@gmail.com'
      ],

      replyTo: data.email,

      subject: 'GreenStone Investment - New Consultation Request',

      text: `
New Investment Consultation Request

Full Name: ${data.name}
Contact Number: ${data.phone}
Email Address: ${data.email}
Investment Type: ${data.investmentType}
Investment Amount: ${data.investmentAmount}
Investment Duration: ${data.investmentDuration}
Preferred Discussion Date: ${data.discussionDate}
Preferred Discussion Time: ${data.discussionTime}

This request was submitted through the
GreenStone Investment website.
      `.trim()

    });

    if (error) {
      console.error('Resend error:', error);

      return res.status(502).json({
        error: 'Delivery failed. Please try again later.'
      });
    }

    return res.status(200).json({
      success: true,
      id: emailData.id
    });

  } catch (error) {

    console.error('Email delivery error:', error);

    return res.status(502).json({
      error: 'Delivery failed. Please call us or try again later.'
    });

  }
};
