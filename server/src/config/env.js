const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function loadEnv() {
  const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGO_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    adminEmail: process.env.ADMIN_EMAIL,
    adminPassword: process.env.ADMIN_PASSWORD,
    emailApiKey: process.env.RESEND_API_KEY,
    emailFrom: process.env.EMAIL_FROM || 'Support Desk <onboarding@resend.dev>',
  };
  if (env.nodeEnv !== 'test') {
    const missing = ['mongoUri', 'jwtSecret'].filter((key) => !env[key]);
    if (missing.length)
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    if (env.jwtSecret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
  }
  return env;
}

module.exports = { loadEnv };
