/**
 * Branded transactional email templates. All dynamic values are HTML-escaped.
 * Inline styles only (email clients ignore <style> blocks inconsistently).
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const C = { ivory: "#F5F0E8", sand: "#DED1C0", espresso: "#30251F", mocha: "#76564B", muted: "#6B6159" };

function layout({ preheader, title, bodyHtml, salonName }: { preheader: string; title: string; bodyHtml: string; salonName: string }) {
  return `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${C.ivory};">
<span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ivory};">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid ${C.sand};">
<tr><td style="padding:36px 40px 24px;border-bottom:1px solid ${C.sand};text-align:center;">
<div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${C.espresso};letter-spacing:0.5px;">La Grande <em>Bellezza</em></div>
<div style="font-family:Helvetica,Arial,sans-serif;font-size:9px;letter-spacing:4px;text-transform:uppercase;color:${C.mocha};margin-top:6px;">Hair &amp; Beauty</div>
</td></tr>
<tr><td style="padding:36px 40px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.7;color:${C.espresso};">
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.25;margin:0 0 20px;color:${C.espresso};">${escapeHtml(title)}</h1>
${bodyHtml}
</td></tr>
<tr><td style="padding:24px 40px;background:${C.ivory};font-family:Helvetica,Arial,sans-serif;font-size:11px;line-height:1.6;color:${C.muted};text-align:center;">
${escapeHtml(salonName)}
</td></tr>
</table></td></tr></table></body></html>`;
}

function row(label: string, value: string) {
  return `<tr><td style="padding:8px 0;border-bottom:1px solid ${C.ivory};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${C.muted};width:130px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:8px 0;border-bottom:1px solid ${C.ivory};vertical-align:top;">${value}</td></tr>`;
}

export function enquiryNotificationEmail(input: {
  salonName: string;
  adminUrl: string;
  name: string;
  email: string;
  phone: string | null;
  categoryLabel: string;
  message: string;
  marketingConsent: boolean;
}) {
  const subject = `Nuova richiesta dal sito — ${input.name}`;
  const html = layout({
    salonName: input.salonName,
    preheader: `${input.categoryLabel}: ${input.message.slice(0, 80)}`,
    title: "Nuova richiesta dal sito",
    bodyHtml: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
${row("Nome", escapeHtml(input.name))}
${row("Email", `<a href="mailto:${escapeHtml(input.email)}" style="color:${C.mocha};">${escapeHtml(input.email)}</a>`)}
${input.phone ? row("Telefono", escapeHtml(input.phone)) : ""}
${row("Argomento", escapeHtml(input.categoryLabel))}
${row("Marketing", input.marketingConsent ? "Consenso dato" : "Nessun consenso")}
</table>
<p style="margin:24px 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${C.muted};">Messaggio</p>
<p style="margin:0;white-space:pre-wrap;">${escapeHtml(input.message)}</p>
<p style="margin:32px 0 0;"><a href="${escapeHtml(input.adminUrl)}" style="display:inline-block;background:${C.espresso};color:${C.ivory};text-decoration:none;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;padding:14px 26px;">Apri nel pannello</a></p>`,
  });
  const text = `Nuova richiesta dal sito\n\nNome: ${input.name}\nEmail: ${input.email}\n${input.phone ? `Telefono: ${input.phone}\n` : ""}Argomento: ${input.categoryLabel}\nMarketing: ${input.marketingConsent ? "sì" : "no"}\n\n${input.message}\n\n${input.adminUrl}`;
  return { subject, html, text };
}

export function enquiryAcknowledgementEmail(input: { salonName: string; name: string; bookingUrl: string | null }) {
  const subject = `Abbiamo ricevuto il tuo messaggio — ${input.salonName}`;
  const firstName = input.name.split(/\s+/)[0] ?? input.name;
  const html = layout({
    salonName: input.salonName,
    preheader: "Grazie per averci scritto. Ti risponderemo al più presto.",
    title: `Grazie, ${firstName}.`,
    bodyHtml: `<p style="margin:0 0 16px;">Abbiamo ricevuto il tuo messaggio e ti risponderemo al più presto.</p>
<p style="margin:0 0 16px;">Questa è una conferma automatica: non è necessario rispondere a questa email.</p>
${input.bookingUrl ? `<p style="margin:28px 0 0;"><a href="${escapeHtml(input.bookingUrl)}" style="display:inline-block;background:${C.espresso};color:${C.ivory};text-decoration:none;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;padding:14px 26px;">Prenota online su Fresha</a></p>` : ""}`,
  });
  const text = `Grazie, ${firstName}.\n\nAbbiamo ricevuto il tuo messaggio e ti risponderemo al più presto.\nQuesta è una conferma automatica.${input.bookingUrl ? `\n\nPrenota online: ${input.bookingUrl}` : ""}`;
  return { subject, html, text };
}

export function adminNoticeEmail(input: { salonName: string; title: string; message: string; actionUrl?: string; actionLabel?: string }) {
  const html = layout({
    salonName: input.salonName,
    preheader: input.message.slice(0, 90),
    title: input.title,
    bodyHtml: `<p style="margin:0;white-space:pre-wrap;">${escapeHtml(input.message)}</p>${
      input.actionUrl
        ? `<p style="margin:28px 0 0;"><a href="${escapeHtml(input.actionUrl)}" style="display:inline-block;background:${C.espresso};color:${C.ivory};text-decoration:none;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;padding:14px 26px;">${escapeHtml(input.actionLabel ?? "Apri")}</a></p>`
        : ""
    }`,
  });
  return { subject: input.title, html, text: `${input.title}\n\n${input.message}${input.actionUrl ? `\n\n${input.actionUrl}` : ""}` };
}
