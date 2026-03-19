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
  const {
    projectDescription,
    clientName,
    contractType,
    startDate,
    endDate,
    amount,
    paymentTerms,
    freelancerName,
    freelancerBusinessName,
  } = body;

  const prompt = `あなたは日本の法律に精通した書類作成の専門家です。
以下の情報をもとに、2024年11月施行の「特定受託事業者に係る取引の適正化等に関する法律（フリーランス保護新法）」に準拠した業務委託契約書を作成してください。

【基本情報】
- 契約形態: ${contractType || "業務委託"}
- 業務内容: ${projectDescription}
- クライアント（委託者）: ${clientName}
- フリーランス（受託者）: ${freelancerBusinessName || freelancerName}
- 業務開始日: ${startDate}
- 業務終了日: ${endDate || "成果物納品時"}
- 報酬額: ${amount ? `${parseInt(amount).toLocaleString()}円（税別）` : "別途協議"}
- 支払条件: ${paymentTerms || "成果物検収後30日以内"}

【必須要件】
フリーランス新法に基づき、以下を必ず明記してください：
1. 業務内容の具体的記載
2. 報酬額と支払期日（法定：60日以内）
3. 成果物の種類・量・品質
4. 業務の実施場所・方法
5. 契約解除条件と予告期間（継続的契約の場合は30日前）
6. 知的財産権の帰属
7. 秘密保持義務
8. 禁止事項（ハラスメント防止条項）

日本語で、正式な契約書形式（条文形式）で作成してください。
条項は「第1条」「第2条」の形式で番号を振ってください。
最後に署名欄を設けてください。

契約書の本文のみを返してください（説明文・前置き不要）。`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "AI response error" }, { status: 500 });
  }

  return NextResponse.json({ content: content.text });
}
