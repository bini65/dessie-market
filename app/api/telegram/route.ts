import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { trackCode, customerName, phone, deliveryType, address, total, screenshotUrl, items } = body;

    // PASTE YOUR BOT TOKEN HERE
    const BOT_TOKEN = "9126690710:AAHPjZEg5gk7bX-TxQd8ltiJsSTVldmcrjo"; 
    const CHAT_ID = "-1006010673561";

    const itemsList = items.map((item: any) => `- ${item.name} (x${item.qty})`).join("\n");

    const message = `
🛒 *NEW ORDER: ${trackCode}*

👤 *Customer:* ${customerName}
📞 *Phone:* ${phone}
🚚 *Delivery:* ${deliveryType.toUpperCase()}
📍 *Address:* ${address || "N/A"}

📦 *Items:*
${itemsList}

💰 *Total:* ${total} ETB
    `;

    // 1. Send the text message with the buttons
    const textResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [
              { text: "✅ Approve", callback_data: `approve_${trackCode}` },
              { text: "❌ Reject", callback_data: `reject_${trackCode}` }
            ]
          ]
        }
      }),
    });

    if (!textResponse.ok) {
      throw new Error("Failed to send text message to Telegram");
    }

    // 2. Send the payment screenshot image (LEAVE THIS AS IT IS)
    if (screenshotUrl) {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          photo: screenshotUrl,
          caption: `Payment screenshot for order ${trackCode}`,
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Telegram Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}