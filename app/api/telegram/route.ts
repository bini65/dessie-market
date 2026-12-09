import { NextResponse } from "next/server";

// Escape text so names/addresses with special characters can't break the message
const esc = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const fmt = (n: unknown) => Number(n ?? 0).toLocaleString("en-US");

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const {
      trackCode,
      customerName,
      phone,
      deliveryType,
      address,
      total,
      screenshotUrl,
      items,
      // New payment fields
      paymentBankLabel,
      paymentBank,
      paymentPercent,
      amountPaidNow,
      balanceDue,
    } = body;

    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = process.env.TELEGRAM_CHAT_ID || "-1006010673561";
    if (!BOT_TOKEN) throw new Error("TELEGRAM_BOT_TOKEN is not configured");

    const orderItems = Array.isArray(items) ? items as Array<Record<string, unknown>> : [];
    const itemsList = orderItems
      .map((item) => `- ${esc(item.name)} (x${esc(item.qty)})`)
      .join("\n");

    const percent = Number(paymentPercent ?? 100);
    const planText =
      percent === 100
        ? "Full payment (100%)"
        : `Deposit ${percent}% now / ${100 - percent}% on ${deliveryType === "pickup" ? "pickup" : "delivery"}`;

    const balance = Number(balanceDue ?? 0);

    const message = `
🛒 <b>NEW ORDER: ${esc(trackCode)}</b>

👤 <b>Customer:</b> ${esc(customerName)}
📞 <b>Phone:</b> ${esc(phone)}
🚚 <b>Delivery:</b> ${esc(String(deliveryType || "").toUpperCase())}
📍 <b>Address:</b> ${esc(address || "N/A")}

📦 <b>Items:</b>
${itemsList}

💳 <b>PAYMENT</b>
🏦 <b>Bank:</b> ${esc(paymentBankLabel || paymentBank || "N/A")}
📊 <b>Plan:</b> ${esc(planText)}
💰 <b>Order total:</b> ${fmt(total)} ETB
✅ <b>Paid now (check screenshot):</b> ${fmt(amountPaidNow)} ETB
🚚 <b>To collect on ${deliveryType === "pickup" ? "pickup" : "delivery"}:</b> ${fmt(balanceDue)} ETB${
      balance === 0 ? " (fully paid)" : ""
    }
    `.trim();

    // 1. Send the text message with the buttons
    const textResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [
              { text: "✅ Approve", callback_data: `approve_${trackCode}` },
              { text: "❌ Reject", callback_data: `reject_${trackCode}` },
            ],
          ],
        },
      }),
    });

    if (!textResponse.ok) {
      const details = await textResponse.text();
      throw new Error("Failed to send text message to Telegram: " + details);
    }

    // 2. Send the payment screenshot image (LEFT AS IT WAS)
    if (screenshotUrl) {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          photo: screenshotUrl,
          caption: `Payment screenshot for order ${trackCode} - expected ${fmt(amountPaidNow)} ETB`,
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Telegram Error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
