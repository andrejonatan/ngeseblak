import twilio from 'twilio';

export function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!accountSid || !authToken) return null;
  return twilio(accountSid, authToken);
}

export function getWhatsAppFrom() {
  return process.env.TWILIO_WHATSAPP_FROM || '';
}

export function getWhatsAppTo() {
  return process.env.TWILIO_WHATSAPP_TO || '';
}

