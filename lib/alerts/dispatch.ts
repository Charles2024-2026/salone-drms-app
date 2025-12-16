import { prisma } from "@/lib/prisma";
import { sendEmailViaResend } from "@/lib/alerts/providers/resendEmail";
import { sendSmsViaTwilio } from "@/lib/alerts/providers/twilioSms";

type AlertChannelConfig = {
  inApp: boolean;
  email: boolean;
  sms: boolean;
};

type AlertAudience = {
  userIds?: string[];
  roles?: string[];
  agencyIds?: string[];
  regions?: string[]; // matches Agency.region
};

export async function dispatchAlert(params: {
  senderId: string;
  type: string;
  priority: string;
  title: string;
  message: string;
  incidentId?: string | null;
  channels: AlertChannelConfig;
  audience: AlertAudience;
}) {
  const { senderId, type, priority, title, message, incidentId, channels, audience } = params;

  const recipients = await prisma.user.findMany({
    where: {
      isActive: true,
      ...(audience.userIds?.length ? { id: { in: audience.userIds } } : {}),
      ...(audience.roles?.length ? { role: { in: audience.roles as any } } : {}),
      ...(audience.agencyIds?.length ? { agencyId: { in: audience.agencyIds } } : {}),
      ...(audience.regions?.length ? { agency: { region: { in: audience.regions } } } : {}),
    },
    select: { id: true, email: true, phone: true },
  });

  const alert = await prisma.alert.create({
    data: {
      type: type as any,
      priority: priority as any,
      title,
      message,
      senderId,
      incidentId: incidentId || null,
      emailSent: false,
      smsSent: false,
      inAppSent: channels.inApp,
    },
  });

  const actionUrl = incidentId ? `/dashboard/incidents/${incidentId}` : "/dashboard/alerts";

  if (channels.inApp && recipients.length > 0) {
    await prisma.notification.createMany({
      data: recipients.map((u) => ({
        userId: u.id,
        alertId: alert.id,
        type: "ALERT",
        title,
        message,
        isRead: false,
        actionUrl,
      })),
    });
  }

  let emailOk = false;
  let smsOk = false;
  const errors: string[] = [];

  if (channels.email) {
    const to = recipients.map((r) => r.email).filter(Boolean) as string[];
    if (to.length === 0) {
      errors.push("No recipient emails available");
    } else {
      const res = await sendEmailViaResend({
        to,
        subject: `[${priority}] ${title}`,
        html: `<p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p><p><a href="${actionUrl}">Open in Salone DRMS</a></p>`,
      }).catch((e: unknown) => ({ ok: false as const, error: String(e) }));

      if (res.ok) emailOk = true;
      else errors.push(res.error);
    }
  }

  if (channels.sms) {
    const smsRecipients = recipients.map((r) => ({ userId: r.id, phone: r.phone })).filter((r) => !!r.phone) as {
      userId: string;
      phone: string;
    }[];

    if (smsRecipients.length === 0) {
      errors.push("No recipient phone numbers available");
    } else {
      // best-effort: send sequentially to reduce provider throttling + keep logs consistent
      let sentCount = 0;
      for (const r of smsRecipients) {
        const smsLog = await prisma.sMSLog.create({
          data: {
            userId: r.userId,
            phoneNumber: r.phone,
            message,
            messageType: "ALERT",
            status: "PENDING",
            provider: "Twilio",
          },
        });

        const res = await sendSmsViaTwilio({ to: r.phone, body: message }).catch((e: unknown) => ({
          ok: false as const,
          error: String(e),
        }));

        if (res.ok) {
          sentCount += 1;
          await prisma.sMSLog.update({
            where: { id: smsLog.id },
            data: { status: "SENT", sentAt: new Date(), providerId: res.providerId || null },
          });
        } else {
          await prisma.sMSLog.update({
            where: { id: smsLog.id },
            data: { status: "FAILED", errorMessage: res.error },
          });
        }
      }
      smsOk = sentCount > 0;
      if (!smsOk) errors.push("All SMS deliveries failed or provider not configured");
    }
  }

  await prisma.alert.update({
    where: { id: alert.id },
    data: {
      emailSent: channels.email ? emailOk : false,
      smsSent: channels.sms ? smsOk : false,
      inAppSent: channels.inApp,
    },
  });

  return {
    alertId: alert.id,
    recipientCount: recipients.length,
    channelStatus: { inApp: channels.inApp, email: emailOk, sms: smsOk },
    errors,
  };
}

function escapeHtml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


