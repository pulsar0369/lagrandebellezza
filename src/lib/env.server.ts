import "server-only";

function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

export const serverEnv = {
  // New Supabase key format (sb_secret_…) preferred; legacy service_role JWT accepted.
  supabaseSecretKey: clean(process.env.SUPABASE_SECRET_KEY) ?? clean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  resendApiKey: clean(process.env.RESEND_API_KEY),
  resendFromEmail: clean(process.env.RESEND_FROM_EMAIL),
  salonNotificationEmail: clean(process.env.SALON_NOTIFICATION_EMAIL),
  rateLimitSalt: clean(process.env.RATE_LIMIT_SALT),
  cronSecret: clean(process.env.CRON_SECRET),
  enquiryRetentionDays: Number.parseInt(process.env.ENQUIRY_RETENTION_DAYS ?? "", 10) || null,
};

export const isEmailConfigured = Boolean(
  serverEnv.resendApiKey && serverEnv.resendFromEmail && serverEnv.salonNotificationEmail,
);
