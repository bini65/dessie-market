import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const botToken = process.env.TELEGRAM_BOT_TOKEN;

const supabaseAdmin =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey)
    : null;

type TelegramButton = { text: string; callback_data: string };

async function telegramRequest(method: string, payload: Record<string, unknown>) {
  if (!botToken) throw new Error("TELEGRAM_BOT_TOKEN is not configured");

  const response = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(`Telegram ${method} failed: ${result.description || response.statusText}`);
  }
  return result;
}

async function updateTelegramMessage(
  chatId: number,
  messageId: number,
  text: string,
  buttons: TelegramButton[],
) {
  await telegramRequest("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "Markdown",
    reply_markup: { inline_keyboard: buttons.length ? [buttons] : [] },
  });
}

export async function POST(request: Request) {
  try {
    if (!supabaseAdmin) throw new Error("Supabase admin environment is not configured");
    const body = await request.json();
    const callback = body.callback_query;
    if (!callback) return NextResponse.json({ success: true });

    const callbackId = callback.id as string | undefined;
    const data = String(callback.data || "");
    const message = callback.message;
    const chatId = message?.chat?.id as number | undefined;
    const messageId = message?.message_id as number | undefined;
    const originalText = String(message?.text || "");
    if (callbackId) {
      // Clear Telegram's loading spinner right away, even if a later database or edit call fails.
      await telegramRequest("answerCallbackQuery", { callback_query_id: callbackId });
    }

    let action: string;
    let trackCode: string;
    if (data === "done") {
      // Old Telegram messages used `done` for the final button. Recover the code
      // from the order message so those buttons still complete the order.
        const legacyTrackCode = originalText.match(/\b[A-Z]{2}-\d+\b/i)?.[0];
      const isFinalOrderMessage = /DELIVERED SUCCESSFULLY|PICKED UP SUCCESSFULLY/i.test(originalText);
      if (!isFinalOrderMessage || !legacyTrackCode) {
        if (chatId !== undefined && messageId !== undefined) {
          await updateTelegramMessage(chatId, messageId, originalText, []);
        }
        return NextResponse.json({ success: true });
      }
      action = "complete";
      trackCode = legacyTrackCode;
    } else {
      // Track codes do not contain underscores, so the final underscore separates the code.
      const separator = data.lastIndexOf("_");
      if (separator < 1 || separator === data.length - 1) {
        return NextResponse.json({ success: false, error: "Invalid callback data" }, { status: 400 });
      }
      action = data.slice(0, separator);
      trackCode = data.slice(separator + 1);
    }

    const { data: order, error: lookupError } = await supabaseAdmin
      .from("orders")
      .select("id, delivery_type, status")
      .eq("track_code", trackCode)
      .single();
    if (lookupError || !order) throw new Error(`Order ${trackCode} was not found`);

    const isPickup = order.delivery_type === "pickup";
    let newStatus = "";
    let statusNote = "";
    let nextButton: TelegramButton | null = null;

    switch (action) {
      case "reject":
        newStatus = "rejected";
        statusNote = "\n\n❌ *REJECTED*";
        break;
      case "approve":
        newStatus = "payment_confirmed";
        statusNote = "\n\n✅ *PAYMENT CONFIRMED*";
        nextButton = { text: "📦 Start Preparing", callback_data: `preparing_${trackCode}` };
        break;
      case "preparing":
        newStatus = "preparing";
        statusNote = "\n\n✅ *PAYMENT CONFIRMED*\n📦 *PREPARING ORDER*";
        nextButton = {
          text: isPickup ? "🏪 Ready for Pickup" : "🛵 Out for Delivery",
          callback_data: isPickup ? `ready_pickup_${trackCode}` : `out_delivery_${trackCode}`,
        };
        break;
      case "out_delivery":
        newStatus = "out_for_delivery";
        statusNote = "\n\n✅ *PAYMENT CONFIRMED*\n📦 *PREPARED*\n🛵 *OUT FOR DELIVERY*";
        nextButton = { text: "✅ Mark Delivered", callback_data: `delivered_${trackCode}` };
        break;
      case "ready_pickup":
        newStatus = "ready_for_pickup";
        statusNote = "\n\n✅ *PAYMENT CONFIRMED*\n📦 *PREPARED*\n🏪 *READY FOR PICKUP*";
        nextButton = { text: "✅ Mark Picked Up", callback_data: `picked_up_${trackCode}` };
        break;
      case "delivered":
        newStatus = "delivered";
        statusNote = "\n\n✅ *DELIVERED SUCCESSFULLY*";
        nextButton = { text: "🎉 Order Complete", callback_data: `complete_${trackCode}` };
        break;
      case "picked_up":
      case "picked": // Accept buttons created by older webhook versions too.
        newStatus = "picked_up";
        statusNote = "\n\n✅ *PICKED UP SUCCESSFULLY*";
        nextButton = { text: "🎉 Order Complete", callback_data: `complete_${trackCode}` };
        break;
      case "complete":
        // Keep the established delivered/picked_up database status. The final
        // button confirms the presentation and thanks the customer without
        // requiring a new status value that may violate a database constraint.
        newStatus = "completed";
        statusNote = "\n\n🎉 *ORDER COMPLETED*\nThank you for using Dessie Market!";
        break;
      default:
        return NextResponse.json({ success: false, error: "Unknown order action" }, { status: 400 });
    }

    if (action !== "complete") {
      const { error: updateError } = await supabaseAdmin
        .from("orders")
        .update({ status: newStatus })
        .eq("id", order.id);
      if (updateError) throw updateError;

      const { error: historyError } = await supabaseAdmin
        .from("order_status_history")
        .insert({ order_id: order.id, status: newStatus });
      if (historyError) throw historyError;
    }

    if (chatId !== undefined && messageId !== undefined) {
      await updateTelegramMessage(
        chatId,
        messageId,
        `${originalText}${statusNote}`,
        nextButton ? [nextButton] : newStatus === "completed" ? [] : [{ text: "❌ Rejected", callback_data: "done" }],
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
