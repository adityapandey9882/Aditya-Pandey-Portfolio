import { NextResponse } from "next/server";
import { createApprovalRequest } from "@/lib/admin-auth-store";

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

    // Send Telegram Notification if configured
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    let telegramSent = false;

    if (botToken && chatId) {
      const messageText = `🚨 *ADMIN LOGIN REQUEST DETECTED*\n\n` +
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
      approvalUrl,
      telegramSent,
      expiresAt: approvalReq.expiresAt,
    });
  } catch (error) {
    console.error("Error creating approval request:", error);
    return NextResponse.json({ success: false, error: "Failed to process request" }, { status: 500 });
  }
}
