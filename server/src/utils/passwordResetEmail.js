const https = require('https');

function sendWithResend({ email, resetUrl, config }) {
  const body = JSON.stringify({
    from: config.emailFrom,
    to: [email],
    subject: 'Reset your Support Desk password',
    text: `Use this one-time link within 15 minutes to reset your password: ${resetUrl}`,
  });

  return new Promise((resolve, reject) => {
    const request = https.request(
      {
        hostname: 'api.resend.com',
        path: '/emails',
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.emailApiKey}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (response) => {
        let responseBody = '';
        response.on('data', (chunk) => {
          responseBody += chunk;
        });
        response.on('end', () => {
          if (response.statusCode >= 200 && response.statusCode < 300) return resolve();
          reject(
            new Error(`Email service returned status ${response.statusCode}: ${responseBody}`),
          );
        });
      },
    );
    request.on('error', reject);
    request.setTimeout(10000, () => request.destroy(new Error('Email service request timed out.')));
    request.end(body);
  });
}

async function sendPasswordResetEmail({ email, resetUrl, config }) {
  if (config.emailApiKey) {
    await sendWithResend({ email, resetUrl, config });
    return;
  }

  if (config.nodeEnv === 'development') {
    console.info(`Password reset link for ${email}: ${resetUrl}`);
    return;
  }
  throw new Error('Password reset email is not configured.');
}

module.exports = sendPasswordResetEmail;
