import { NextResponse } from "next/server";
import { createApprovalRequest } from "@/lib/admin-auth-store";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const userAgent = req.headers.get("user-agent") || "Unknown Browser";
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0] : "127.0.0.1";

    const approvalReq = createApprovalRequest(userAgent, ip);

    // Host protocol & domain
    const host = req.headers.get("host") || "localhost:3000";
    const protocol = host.includes("localhost") ? "http" : "https";
    const approvalUrl = `${protocol}://${host}/admin/approve?id=${approvalReq.id}`;

    let emailSent = false;
    let telegramSent = false;

    const adminEmail =
      process.env.ADMIN_NOTIFY_EMAIL ||
      process.env.NEXT_PUBLIC_ADMIN_EMAIL ||
      "aditya@admin.com";

    // 1. Send Email Notification via SMTP if configured
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    let smtpHost = process.env.SMTP_HOST;

    if (!smtpHost && smtpUser && smtpUser.includes("@gmail.com")) {
      smtpHost = "smtp.gmail.com";
    }

    const resendApiKey = process.env.RESEND_API_KEY;

    if (smtpHost && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: parseInt(process.env.SMTP_PORT || "587", 10),
          secure: process.env.SMTP_SECURE === "true",
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: `"Stealth Admin Security" <${smtpUser}>`,
          to: adminEmail,
          subject: "🚨 Urgent: Admin Login Authorization Request",
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #090d16; color: #f8fafc; padding: 32px; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1px solid #1e293b;">
              <div style="text-align: center; margin-bottom: 24px;">
                <span style="background: rgba(99, 102, 241, 0.15); color: #818cf8; font-weight: bold; font-size: 12px; padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(99, 102, 241, 0.3);">🛡️ Stealth Admin Security</span>
                <h2 style="color: #ffffff; margin-top: 16px; font-size: 22px; font-weight: 800;">Admin Login Attempt Detected</h2>
              </div>
              <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">
                An admin login request was initiated on your portfolio PC. Please verify and approve this session from your phone:
              </p>
              <div style="background: #0f172a; padding: 16px; border-radius: 12px; font-size: 12px; color: #cbd5e1; margin-bottom: 24px; border: 1px solid #334155;">
                <p style="margin: 4px 0;"><strong>Browser:</strong> ${userAgent.slice(0, 50)}</p>
                <p style="margin: 4px 0;"><strong>IP Address:</strong> ${ip}</p>
                <p style="margin: 4px 0;"><strong>Time:</strong> ${new Date().toLocaleString("en-IN")}</p>
              </div>
              <div style="text-align: center; margin-bottom: 24px;">
                <a href="${approvalUrl}" target="_blank" style="background: linear-gradient(135deg, #10b981, #059669); color: #ffffff; text-decoration: none; padding: 14px 28px; font-weight: bold; border-radius: 12px; display: inline-block; font-size: 14px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
                  ✅ Approve Admin Login Access
                </a>
              </div>
              <p style="color: #64748b; font-size: 11px; text-align: center; margin: 0;">
                If you did not initiate this request, ignore this email. The link expires in 5 minutes.
              </p>
            </div>
          `,
        });
        emailSent = true;
      } catch (err) {
        console.warn("SMTP email dispatch error:", err);
      }
    } else if (resendApiKey) {
      // Send via Resend HTTP API
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Portfolio Admin Security <security@resend.dev>",
            to: [adminEmail],
            subject: "🚨 Urgent: Admin Login Authorization Request",
            html: `<p>Admin Login Requested. Tap to approve: <a href="${approvalUrl}">${approvalUrl}</a></p>`,
          }),
        });
        if (resendRes.ok) emailSent = true;
      } catch (err) {
        console.warn("Resend email dispatch error:", err);
      }
    }

    // 2. Send Telegram Notification if configured
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (botToken && chatId) {
      const messageText =
        `🚨 *ADMIN LOGIN REQUEST DETECTED*\n\n` +
        `📱 *Device:* ${userAgent.slice(0, 60)}\n` +
        `🌐 *IP:* \`${ip}\` \n` +
        `⏰ *Time:* ${new Date().toLocaleTimeString("en-IN")}\n\n` +
        `Tap below to approve or decline this session request:`;

      const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

      const tgRes = await fetch(telegramApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: messageText,
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "✅ Approve Admin Login",
                  url: approvalUrl,
                },
              ],
            ],
          },
        }),
      });

      if (tgRes.ok) {
        telegramSent = true;
      }
    }

    return NextResponse.json({
      success: true,
      requestId: approvalReq.id,
      emailSent,
      telegramSent,
      expiresAt: approvalReq.expiresAt,
    });
  } catch (error) {
    console.error("Error creating approval request:", error);
    return NextResponse.json({ success: false, error: "Failed to process request" }, { status: 500 });
  }
}
