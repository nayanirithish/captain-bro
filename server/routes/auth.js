const express = require('express');
const router = express.Router();
const twilio = require('twilio');
const { createClient } = require('@supabase/supabase-js');

// Supabase Initialization
const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseKey);

// Twilio Initialization
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

let twilioClient;
if (accountSid && authToken) {
  twilioClient = twilio(accountSid, authToken);
}

// Store temporary OTPs for development if Twilio is not configured
const mockOtps = {};

// 1. Send OTP
router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number is required' });

  const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

  try {
    if (twilioClient && verifyServiceSid) {
      // Use Real Twilio
      const verification = await twilioClient.verify.v2
        .services(verifyServiceSid)
        .verifications.create({ to: formattedPhone, channel: 'sms' });
      
      return res.json({ success: true, status: verification.status, message: 'Real OTP sent via Twilio' });
    } else {
      // Fallback: Mock OTP
      console.log(`[Mock SMS] Sending OTP to ${formattedPhone}`);
      mockOtps[formattedPhone] = '123456'; // Default mock OTP
      return res.json({ success: true, message: 'Mock OTP sent (use 123456)', mock: true });
    }
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP are required' });

  const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

  try {
    let isValid = false;

    if (twilioClient && verifyServiceSid) {
      // Verify via Twilio
      const verificationCheck = await twilioClient.verify.v2
        .services(verifyServiceSid)
        .verificationChecks.create({ to: formattedPhone, code: otp });
      
      isValid = verificationCheck.status === 'approved';
    } else {
      // Verify via Mock
      isValid = mockOtps[formattedPhone] === otp;
      if (isValid) delete mockOtps[formattedPhone];
    }

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // OTP is valid! Now create/fetch the user in Supabase
    // We will bypass standard Supabase password auth and use Admin API to mint a session if we had full keys,
    // but since we are just doing an API endpoint, let's upsert the user into the database and return a token.
    
    // For now, let's just create a session or return user info.
    // Ideally, the frontend can just call Supabase directly for standard Auth, but if we are building a custom backend:
    
    return res.json({ success: true, message: 'OTP Verified successfully', phone: formattedPhone });

  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
