import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const { trackCode, userId } = await request.json();
    
    // NOW we can print them because they are loaded!
    console.log("API LINK ORDER CALLED WITH:", trackCode, userId);

    if (!trackCode || !userId) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from("orders")
      .update({ user_id: userId })
      .eq("track_code", trackCode)
      .is("user_id", null);

    if (error) throw error;

    console.log("SUCCESSFULLY UPDATED ORDER!");
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("API ERROR:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}