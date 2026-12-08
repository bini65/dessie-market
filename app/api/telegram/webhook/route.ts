import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const BOT_TOKEN = "9126690710:AAHPjZEg5gk7bX-TxQd8ltiJsSTVldmcrjo"; // <-- MAKE SURE YOUR FULL TOKEN IS HERE

async function updateTelegramMessage(chatId: number, messageId: number, text: string, buttons: any[]) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      message_id: messageId,
      text: text,
      parse_mode: "Markdown",
      reply_markup: { inline_keyboard: [buttons] },
    }),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.callback_query) {
      const data = body.callback_query.data; 
      const chatId = body.callback_query.message.chat.id;
      const messageId = body.callback_query.message.message_id;
      const originalText = body.callback_query.message.text;
      
      // We use the last underscore to separate the action from the track code.
      // Example: "out_delivery_DS-123" becomes action="out_delivery", trackCode="DS-123"
      const lastUnderscore = data.lastIndexOf("_");
      const action = data.substring(0, lastUnderscore);
      const trackCode = data.substring(lastUnderscore + 1);

      let newStatus = "";
      let newText = "";
      let newButtons: any[] = [];

      // Find the order first to get delivery type and ID
      const { data: order } = await supabaseAdmin
        .from("orders")
        .select("id, delivery_type")
        .eq("track_code", trackCode)
        .single();

      const isPickup = order?.delivery_type === "pickup";
      const orderId = order?.id;

      // --- HANDLE THE BUTTON CLICKS ---
      if (action === "reject") {
        newStatus = "rejected";
        newText = originalText + "\n\n❌ *REJECTED*";
        newButtons = [{ text: "❌ Rejected", callback_data: "done" }];
      } 
      else if (action === "approve") {
        newStatus = "payment_confirmed";
        newText = originalText + "\n\n✅ *PAYMENT CONFIRMED*";
        newButtons = [{ text: "📦 Start Preparing", callback_data: `preparing_${trackCode}` }];
      } 
      else if (action === "preparing") {
        newStatus = "preparing";
        newText = originalText + "\n\n✅ *PAYMENT CONFIRMED*\n📦 *PREPARING ORDER*";
        newButtons = [{ 
          text: isPickup ? "🏪 Ready for Pickup" : "🛵 Out for Delivery", 
          callback_data: isPickup ? `ready_pickup_${trackCode}` : `out_delivery_${trackCode}` 
        }];
      } 
      else if (action === "out_delivery") {
        newStatus = "out_for_delivery";
        newText = originalText + "\n\n✅ *PAYMENT CONFIRMED*\n📦 *PREPARED*\n🛵 *OUT FOR DELIVERY*";
        newButtons = [{ text: "✅ Mark Delivered", callback_data: `delivered_${trackCode}` }];
      } 
      else if (action === "ready_pickup") {
        newStatus = "ready_for_pickup";
        newText = originalText + "\n\n✅ *PAYMENT CONFIRMED*\n📦 *PREPARED*\n🏪 *READY FOR PICKUP*";
        newButtons = [{ text: "✅ Mark Picked Up", callback_data: `picked_up_${trackCode}` }];
      } 
      else if (action === "delivered") {
        newStatus = "delivered";
        newText = originalText + "\n\n✅ *DELIVERED SUCCESSFULLY*";
        newButtons = [{ text: "🎉 Order Complete", callback_data: "done" }];
      } 
      else if (action === "picked") {
        newStatus = "picked_up";
        newText = originalText + "\n\n✅ *PICKED UP SUCCESSFULLY*";
        newButtons = [{ text: "🎉 Order Complete", callback_data: "done" }];
      }
            else if (action === "done") {
        // Do nothing, just update the text
        await updateTelegramMessage(chatId, messageId, originalText, []);
        return NextResponse.json({ success: true });
      }

      if (newStatus) {
        // 1. Update the order status
        await supabaseAdmin.from("orders").update({ status: newStatus }).eq("track_code", trackCode);
        
        // 2. Save it to the history timeline
        if (orderId) {
          await supabaseAdmin.from("order_status_history").insert({ order_id: orderId, status: newStatus });
        }

        // 3. Update the Telegram message with new buttons
        await updateTelegramMessage(chatId, messageId, newText, newButtons);
      }
    } // <--- THIS WAS THE MISSING BRACE

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}