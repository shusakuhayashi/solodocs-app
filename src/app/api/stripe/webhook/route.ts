import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createServerClient } from "@supabase/ssr";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

// Supabaseサービスロールクライアント（RLS無視）
function createAdminClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    }
  );
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createAdminClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const obj = event.data.object as any;

  switch (event.type) {
    case "checkout.session.completed": {
      const userId = obj.metadata?.user_id as string | undefined;
      if (userId) {
        await supabase.from("profiles").update({
          plan: "pro",
          stripe_subscription_id: obj.subscription as string,
          billing_period_start: new Date().toISOString(),
        }).eq("id", userId);
      }
      break;
    }

    case "customer.subscription.deleted": {
      const userId = obj.metadata?.user_id as string | undefined;
      if (userId) {
        await supabase.from("profiles").update({
          plan: "free",
          stripe_subscription_id: null,
        }).eq("id", userId);
      }
      break;
    }

    case "customer.subscription.updated": {
      const userId = obj.metadata?.user_id as string | undefined;
      if (userId) {
        const plan = (obj.status as string) === "active" ? "pro" : "free";
        await supabase.from("profiles").update({ plan }).eq("id", userId);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
