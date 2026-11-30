import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.callback_query) {
      const data = body.callback_query.data; // e.g., "approve_DS-123456"
      const chatId = body.callback_query.message.chat.id;
      const messageId = body.callback_query.message.message_id;

      const [action, trackCode] = data.split("_");

      let newStatus = "";
      let statusText = "";

      if (action === "approve") {
        newStatus = "approved";
        statusText = "✅ APPROVED - Ready for delivery";
      } else if (action === "reject") {
        newStatus = "rejected";
        statusText = "❌ REJECTED - Payment issue";
      }

      // 1. Update the database securely
      const { error } = await supabaseAdmin
        .from("orders")
        .update({ status: newStatus })
        .eq("track_code", trackCode);

      if (error) throw error;

      // 2. Change the Telegram message buttons to show the new status
      const BOT_TOKEN = "9126690710:AAHPjZEg5gk7bX-TxQd8ltiJsSTVldmcrjo"; // <-- PASTE YOUR TOKEN HERE
      
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageReplyMarkup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [
              [{ text: statusText, callback_data: "done" }]
            ]
          }
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}