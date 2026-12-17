import nodemailer from 'nodemailer';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeError(err, secret) {
  let msg = String(err?.message || err || 'SMTP delivery error');
  if (secret) {
    msg = msg.split(secret).join('***');
  }
  return msg;
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ detail: 'Method not allowed.' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ detail: 'Invalid JSON request payload.' });
  }

  const website = String(body.website || '').trim();
  if (website) {
    return res.status(400).json({ website: ['Spam submission detected.'] });
  }

  const fullName = String(body.full_name || '').trim();
  const phoneNumber = String(body.phone_number || '').trim();
  const email = String(body.email || '').trim();
  const projectLocation = String(body.project_location || '').trim();
  const requiredService = String(body.required_service || 'Tender Invitation').trim() || 'Tender Invitation';

  const errors = {};
  if (fullName.length < 2) {
    errors.full_name = ['Please enter your full name.'];
  }
  const phoneDigits = phoneNumber.replace(/[\s\-\+\(\)]/g, '');
  if (!/^\d{10,15}$/.test(phoneDigits)) {
    errors.phone_number = ['Enter a valid 10 to 15 digit phone number.'];
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = ['Enter a valid email address.'];
  }
  if (projectLocation.length < 2) {
    errors.project_location = ['Please enter a valid project location.'];
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json(errors);
  }

  const smtpHost = (process.env.EMAIL_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.EMAIL_PORT || 587);
  const smtpUser = (process.env.EMAIL_HOST_USER || '').trim();
  const smtpPass = (process.env.EMAIL_HOST_PASSWORD || '').trim();
  const recipientEmail = (
    process.env.ENQUIRY_RECIPIENT_EMAIL ||
    smtpUser ||
    'anujconstruction0@gmail.com'
  ).trim();
  const fromEmail = (
    process.env.DEFAULT_FROM_EMAIL ||
    (smtpUser ? `ANUJ CONSTRUCTION <${smtpUser}>` : 'ANUJ CONSTRUCTION <anujconstruction0@gmail.com>')
  ).trim();

  if (!smtpUser || !smtpPass || smtpPass.includes('replace-with-')) {
    return res.status(503).json({
      detail:
        'Tender desk SMTP credentials are not configured on hosting yet. Please set EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in Vercel Environment Variables, or email anujconstruction0@gmail.com directly.',
    });
  }

  const now = new Date();
  const submittedIst = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const referenceId = `TND-${String(now.getTime()).slice(-6)}`;

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    requireTLS: smtpPort === 587,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const safeName = escapeHtml(fullName);
  const safePhone = escapeHtml(phoneNumber);
  const safeEmail = escapeHtml(email);
  const safeLocation = escapeHtml(projectLocation);
  const safeService = escapeHtml(requiredService);
  const safeTime = escapeHtml(`${submittedIst} IST`);

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: recipientEmail,
      replyTo: email,
      subject: `[Tender Invitation #${referenceId}] ${fullName} - ${projectLocation}`,
      text: [
        'New Tender Invitation received on ANUJ CONSTRUCTION website.',
        '',
        `Reference: #${referenceId}`,
        `Submitted On: ${submittedIst} IST`,
        `Name: ${fullName}`,
        `Mobile No: ${phoneNumber}`,
        `Email: ${email}`,
        `Location: ${projectLocation}`,
        `Subject: ${requiredService}`,
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; color: #111827; max-width: 620px; margin: 0 auto; border: 1px solid #e5e7eb;">
          <div style="background-color: #0B1F3A; color: #ffffff; padding: 20px 24px; border-bottom: 4px solid #F59E0B;">
            <h2 style="margin: 0; font-size: 18px;">ANUJ CONSTRUCTION — Tender Invitation #${escapeHtml(referenceId)}</h2>
            <p style="margin: 6px 0 0; font-size: 12px; color: #cbd5e1;">Submitted on ${safeTime}</p>
          </div>
          <div style="padding: 24px; background-color: #ffffff;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 7px 0; color: #64748b; width: 150px;"><strong>Name</strong></td><td style="padding: 7px 0;">${safeName}</td></tr>
              <tr><td style="padding: 7px 0; color: #64748b;"><strong>Mobile No</strong></td><td style="padding: 7px 0;">${safePhone}</td></tr>
              <tr><td style="padding: 7px 0; color: #64748b;"><strong>Email</strong></td><td style="padding: 7px 0;">${safeEmail}</td></tr>
              <tr><td style="padding: 7px 0; color: #64748b;"><strong>Location</strong></td><td style="padding: 7px 0;">${safeLocation}</td></tr>
              <tr><td style="padding: 7px 0; color: #64748b;"><strong>Topic</strong></td><td style="padding: 7px 0;">${safeService}</td></tr>
            </table>
          </div>
        </div>
      `,
    });

    let acknowledgementSent = false;
    try {
      await transporter.sendMail({
        from: fromEmail,
        to: email,
        subject: `Tender Invitation Received (Ref #${referenceId}) — ANUJ CONSTRUCTION`,
        text: [
          `Dear ${fullName},`,
          '',
          'Thank you for sending a Tender Invitation to ANUJ CONSTRUCTION.',
          '',
          `We have logged your invitation under reference #${referenceId}.`,
          `- Name: ${fullName}`,
          `- Mobile No: ${phoneNumber}`,
          `- Location: ${projectLocation}`,
          `- Submitted On: ${submittedIst} IST`,
          '',
          'Our engineering and contracting desk will contact you shortly.',
          '',
          'Warm regards,',
          'ANUJ CONSTRUCTION',
          'Infrastructure Execution & Subcontracting Partner',
          'anujconstruction0@gmail.com',
        ].join('\n'),
      });
      acknowledgementSent = true;
    } catch (ackErr) {
      console.error('Client acknowledgement error:', sanitizeError(ackErr, smtpPass));
    }

    return res.status(201).json({
      id: referenceId,
      reference_id: referenceId,
      enquiry_type: 'tender',
      full_name: fullName,
      phone_number: phoneNumber,
      email,
      project_location: projectLocation,
      required_service: requiredService,
      email_sent: true,
      acknowledgement_sent: acknowledgementSent,
    });
  } catch (err) {
    console.error('Tender SMTP delivery error:', sanitizeError(err, smtpPass));
    return res.status(502).json({
      detail:
        'Unable to dispatch tender email right now. Please verify SMTP settings or write directly to anujconstruction0@gmail.com.',
    });
  }
}
