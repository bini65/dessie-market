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
      const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "9126690710:AAHPjZEg5gk7bX-TxQd8ltiJsSTVldmcrjo";

      const callbackId = body.callback_query.id;
      const data: string = body.callback_query.data || ""; // e.g. "approve_DS-123456"
      const chatId = body.callback_query.message.chat.id;
      const messageId = body.callback_query.message.message_id;

      // Stop the loading spinner on the button
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/answerCallbackQuery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callback_query_id: callbackId }),
      });

      const [action, trackCode] = data.split("_");

      // Ignore the "done" button and anything unexpected
      if ((action !== "approve" && action !== "reject") || !trackCode) {
        return NextResponse.json({ success: true });
      }

      const newStatus = action === "approve" ? "approved" : "rejected";

      // 1. Update the database and read back how much is still owed
      const { data: order, error } = await supabaseAdmin
        .from("orders")
        .update({ status: newStatus })
        .eq("track_code", trackCode)
        .select("balance_due, delivery_type")
        .single();

      if (error) throw error;

      const balance = Number(order?.balance_due ?? 0);
      const where = order?.delivery_type === "pickup" ? "pickup" : "delivery";

      const statusText =
        action === "approve"
          ? balance > 0
            ? `✅ APPROVED - collect ${balance.toLocaleString("en-US")} ETB on ${where}`
            : "✅ APPROVED - fully paid, ready"
          : "❌ REJECTED - Payment issue";

      // 2. Change the Telegram buttons to show the new status
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageReplyMarkup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [[{ text: statusText, callback_data: "done" }]],
          },
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}