"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Crown, Loader2, FileText, Zap } from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "@/types/database";

function BillingContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const searchParams = useSearchParams();
  const supabase = createClient();

  useEffect(() => {
    loadProfile();
    if (searchParams.get("success") === "true") {
      toast.success("Proプランへのアップグレードが完了しました！");
    }
    if (searchParams.get("canceled") === "true") {
      toast.info("キャンセルされました");
    }
  }, []);

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
    setProfile(data);
    setLoading(false);
  };

  const handleUpgrade = async () => {
    setCheckoutLoading(true);
    const res = await fetch("/api/stripe/create-checkout", { method: "POST" });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      toast.error("チェックアウトの作成に失敗しました");
      setCheckoutLoading(false);
    }
  };

  const isPro = profile?.plan === "pro";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">プラン・お支払い</h1>
        <p className="text-slate-500 mt-1">
          現在のプラン:{" "}
          {isPro ? (
            <Badge className="bg-amber-100 text-amber-700 border-amber-200">
              <Crown className="h-3 w-3 mr-1" />Proプラン
            </Badge>
          ) : (
            <Badge variant="outline">無料プラン</Badge>
          )}
        </p>
      </div>

      {isPro && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6 text-center space-y-2">
            <Crown className="h-12 w-12 text-amber-600 mx-auto" />
            <h3 className="text-xl font-bold text-amber-900">Proプランご利用中</h3>
            <p className="text-amber-700">請求書・契約書を無制限に作成できます</p>
          </CardContent>
        </Card>
      )}

      {/* プラン比較 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 無料プラン */}
        <Card className={!isPro ? "border-2 border-blue-500" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>無料プラン</CardTitle>
              {!isPro && <Badge className="bg-blue-100 text-blue-700 border-0">現在のプラン</Badge>}
            </div>
            <div className="text-3xl font-bold">¥0<span className="text-sm font-normal text-slate-500">/月</span></div>
          </CardHeader>
          <CardContent className="space-y-3">
            <FeatureItem text="月3枚まで書類作成（請求書・契約書合計）" />
            <FeatureItem text="インボイス制度対応請求書" />
            <FeatureItem text="フリーランス新法対応契約書" />
            <FeatureItem text="取引先管理" />
            <FeatureItem text="AIによる自動生成" />
            <FeatureItem text="印刷・PDF保存" />
          </CardContent>
        </Card>

        {/* Proプラン */}
        <Card className={`${isPro ? "border-2 border-amber-400" : "border-2 border-slate-200 hover:border-blue-400"} transition-colors`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                Proプラン
              </CardTitle>
              {isPro && <Badge className="bg-amber-100 text-amber-700 border-0">現在のプラン</Badge>}
            </div>
            <div className="text-3xl font-bold">¥700<span className="text-sm font-normal text-slate-500">/月</span></div>
            <CardDescription>月7杯のコーヒー代で副業を法的に守る</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <FeatureItem text="書類作成が無制限" highlight />
            <FeatureItem text="インボイス制度対応請求書" />
            <FeatureItem text="フリーランス新法対応契約書" />
            <FeatureItem text="取引先管理（無制限）" />
            <FeatureItem text="AIによる自動生成（高品質モデル）" />
            <FeatureItem text="印刷・PDF保存" />
            <FeatureItem text="優先サポート" highlight />

            {!isPro && (
              <div className="pt-4">
                <Button
                  className="w-full bg-amber-500 hover:bg-amber-600 gap-2"
                  onClick={handleUpgrade}
                  disabled={checkoutLoading}
                >
                  {checkoutLoading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />処理中...</>
                  ) : (
                    <><Zap className="h-4 w-4" />Proにアップグレード</>
                  )}
                </Button>
                <p className="text-xs text-center text-slate-500 mt-2">
                  いつでもキャンセル可能 ・ 翌月以降の請求なし
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 現在の使用状況 */}
      {!isPro && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">今月の使用状況</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">書類作成数</span>
              <span className="font-bold">{profile?.documents_used_this_month ?? 0} / 3 枚</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(((profile?.documents_used_this_month ?? 0) / 3) * 100, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function FeatureItem({ text, highlight }: { text: string; highlight?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${highlight ? "text-amber-500" : "text-green-500"}`} />
      <span className={`text-sm ${highlight ? "font-medium" : ""}`}>{text}</span>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <BillingContent />
    </Suspense>
  );
}
