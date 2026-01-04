import { sendEmailViaResend } from "@/lib/alerts/providers/resendEmail";

export async function sendOTPEmail(to: string, otp: string, type: "signup" | "reset" | "verify") {
  const subject =
    type === "signup"
      ? "Verify your Salone DRMS account"
      : type === "reset"
      ? "Reset your Salone DRMS password"
      : "Verify your email address";

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">Salone DRMS</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb; border-top: none;">
          <h2 style="color: #111827; margin-top: 0;">${subject}</h2>
          <p style="color: #4b5563;">
            ${
              type === "signup"
                ? "Thank you for signing up! Please use the following code to verify your email address:"
                : type === "reset"
                ? "You requested to reset your password. Please use the following code to reset your password:"
                : "Please use the following code to verify your email address:"
            }
          </p>
          <div style="background: white; border: 2px dashed #10b981; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0;">
            <div style="font-size: 32px; font-weight: bold; color: #10b981; letter-spacing: 8px; font-family: 'Courier New', monospace;">
              ${otp}
            </div>
          </div>
          <p style="color: #6b7280; font-size: 14px;">
            This code will expire in 10 minutes. If you didn't request this code, please ignore this email.
          </p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
            Sierra Leone Disaster Response Management System
          </p>
        </div>
      </body>
    </html>
  `;

  try {
    await sendEmailViaResend({
      to: [to],
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to send OTP email:", error);
    return { success: false, error: "Failed to send email" };
  }
}

