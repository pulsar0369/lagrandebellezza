import "server-only";
import { Resend } from "resend";
import { isEmailConfigured, serverEnv } from "@/lib/env.server";

export type SendResult = { sent: true; id: string | null } | { sent: false; reason: "not_configured" | "error" };

/**
 * Sends a transactional email through Resend (server-side only).
 * When Resend is not configured, nothing is sent and the caller continues:
 * enquiries are always stored in the database first.
 */
export async function sendEmail(message: { to: string | string[]; subject: string; html: string; text: string; replyTo?: string }): Promise<SendResult> {
  if (!isEmailConfigured || !serverEnv.resendApiKey || !serverEnv.resendFromEmail) {
    return { sent: false, reason: "not_configured" };
  }
  try {
    const resend = new Resend(serverEnv.resendApiKey);
    const { data, error } = await resend.emails.send({
      from: serverEnv.resendFromEmail,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });
    if (error) {
      console.error(`[email] Resend error: ${error.name}`);
      return { sent: false, reason: "error" };
    }
    return { sent: true, id: data?.id ?? null };
  } catch (err) {
    console.error("[email] send failed", err instanceof Error ? err.name : "unknown");
    return { sent: false, reason: "error" };
  }
}

export function salonNotificationRecipients(): string[] {
  return (serverEnv.salonNotificationEmail ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
