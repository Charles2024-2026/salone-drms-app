export async function sendEmailViaResend(params: {
  to: string[];
  subject: string;
  html: string;
  from?: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false as const, error: "RESEND_API_KEY not configured" };
  }

  const from = params.from || process.env.ALERT_EMAIL_FROM || "Salone DRMS <alerts@salonedrms.local>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { ok: false as const, error: `Resend error (${res.status}): ${text || res.statusText}` };
  }

  return { ok: true as const };
}


