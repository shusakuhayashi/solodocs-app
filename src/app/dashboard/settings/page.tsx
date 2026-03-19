"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, Save, User, Building, CreditCard } from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "@/types/database";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
    if (data) setProfile(data);
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("profiles").update({
      full_name: profile.full_name,
      business_name: profile.business_name,
      invoice_registration_number: profile.invoice_registration_number,
      postal_code: profile.postal_code,
      address: profile.address,
      phone: profile.phone,
      bank_name: profile.bank_name,
      bank_branch: profile.bank_branch,
      bank_account_type: profile.bank_account_type,
      bank_account_number: profile.bank_account_number,
      bank_account_name: profile.bank_account_name,
    }).eq("id", user!.id);

    if (error) {
      toast.error("保存に失敗しました");
    } else {
      toast.success("設定を保存しました");
    }
    setSaving(false);
  };

  const update = (field: keyof Profile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">設定</h1>
          <p className="text-slate-500 mt-1">請求書・契約書に表示される情報を登録してください</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <Save className="h-4 w-4" />
          保存する
        </Button>
      </div>

      {/* 基本情報 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            基本情報
          </CardTitle>
          <CardDescription>請求書・契約書の「受託者」として表示されます</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>お名前</Label>
              <Input value={profile.full_name ?? ""} onChange={(e) => update("full_name", e.target.value)} placeholder="山田 太郎" />
            </div>
            <div className="space-y-2">
              <Label>屋号（任意）</Label>
              <Input value={profile.business_name ?? ""} onChange={(e) => update("business_name", e.target.value)} placeholder="山田デザイン事務所" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>適格請求書発行事業者登録番号</Label>
            <Input
              value={profile.invoice_registration_number ?? ""}
              onChange={(e) => update("invoice_registration_number", e.target.value)}
              placeholder="T1234567890123（Tから始まる13桁）"
            />
            <p className="text-xs text-slate-500">
              インボイス制度に登録している場合は入力してください。未登録の場合は空欄にしてください。
            </p>
          </div>
          <div className="space-y-2">
            <Label>住所</Label>
            <Input value={profile.address ?? ""} onChange={(e) => update("address", e.target.value)} placeholder="東京都渋谷区○○ 1-2-3" />
          </div>
          <div className="space-y-2">
            <Label>電話番号</Label>
            <Input value={profile.phone ?? ""} onChange={(e) => update("phone", e.target.value)} placeholder="03-1234-5678" />
          </div>
        </CardContent>
      </Card>

      {/* 振込先口座 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            振込先口座
          </CardTitle>
          <CardDescription>請求書の備考欄に自動的に追加されます</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>銀行名</Label>
              <Input value={profile.bank_name ?? ""} onChange={(e) => update("bank_name", e.target.value)} placeholder="三菱UFJ銀行" />
            </div>
            <div className="space-y-2">
              <Label>支店名</Label>
              <Input value={profile.bank_branch ?? ""} onChange={(e) => update("bank_branch", e.target.value)} placeholder="渋谷支店" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>口座種別</Label>
              <Select value={profile.bank_account_type ?? "普通"} onValueChange={(v) => v && update("bank_account_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="普通">普通</SelectItem>
                  <SelectItem value="当座">当座</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>口座番号</Label>
              <Input value={profile.bank_account_number ?? ""} onChange={(e) => update("bank_account_number", e.target.value)} placeholder="1234567" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>口座名義（カタカナ）</Label>
            <Input value={profile.bank_account_name ?? ""} onChange={(e) => update("bank_account_name", e.target.value)} placeholder="ヤマダ タロウ" />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="gap-2 w-full">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        <Save className="h-4 w-4" />
        設定を保存する
      </Button>
    </div>
  );
}
