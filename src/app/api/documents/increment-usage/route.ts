import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  const profile = profileData as Profile | null;

  if (profile?.plan === "free") {
    await supabase
      .from("profiles")
      .update({ documents_used_this_month: (profile.documents_used_this_month || 0) + 1 })
      .eq("id", user.id);
  }

  return NextResponse.json({ success: true });
}
