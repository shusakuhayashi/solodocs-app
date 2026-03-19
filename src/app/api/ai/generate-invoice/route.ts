import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 無料プランの使用制限チェック
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  const profile = profileData as Profile | null;

  if (profile?.plan === "free" && (profile?.documents_used_this_month ?? 0) >= 3) {
    return NextResponse.json(
      { error: "無料プランの月間制限（3枚）に達しました。Proプランにアップグレードしてください。" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { description, clientName, amount, workDetails } = body;

  const prompt = `あなたは日本のフリーランサーをサポートする書類作成アシスタントです。
以下の情報をもとに、インボイス制度（適格請求書等保存方式）に対応した請求書の明細アイテムを生成してください。

入力情報:
- 業務概要: ${description || "未指定"}
- クライアント名: ${clientName || "未指定"}
- 金額目安: ${amount ? `${amount}円` : "未指定"}
- 業務詳細: ${workDetails || "未指定"}

以下のJSON形式で、請求書の明細アイテムを3〜5件生成してください。
消費税は10%（標準税率）を使用し、日本の商慣行に合った項目名にしてください。

必ず以下のJSON形式のみで返答してください（説明文は不要）:
{
  "items": [
    {
      "description": "作業項目名",
      "quantity": 1,
      "unit_price": 100000,
      "tax_rate": 0.10
    }
  ],
  "notes": "備考欄に入れるべき事項（インボイス制度の注記など）"
}`;

  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "AI response error" }, { status: 500 });
  }

  // JSONを抽出
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "AI response parse error" }, { status: 500 });
  }

  const result = JSON.parse(jsonMatch[0]);
  return NextResponse.json(result);
}
