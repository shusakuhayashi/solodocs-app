"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wand2, Loader2, Save, FileCheck } from "lucide-react";
import { toast } from "sonner";
import type { Client } from "@/types/database";

export default function NewContractPage() {
  const router = useRouter();
  const supabase = createClient();

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [title, setTitle] = useState("業務委託契約書");
  const [contractType, setContractType] = useState("業務委託");
  const [projectDescription, setProjectDescription] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("成果物検収後30日以内にお振込みください");
  const [generatedContent, setGeneratedContent] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClients();
    loadProfile();
  }, []);

  const [profileName, setProfileName] = useState("");

  const loadClients = async () => {
    const { data } = await supabase.from("clients").select("*").order("company_name");
    setClients(data ?? []);
  };

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase.from("profiles").select("full_name, business_name").eq("id", user!.id).single();
    setProfileName(data?.business_name || data?.full_name || "");
  };

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const handleAiGenerate = async () => {
    if (!projectDescription) { toast.error("業務内容を入力してください"); return; }
    if (!selectedClientId) { toast.error("クライアントを選択してください"); return; }

    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/generate-contract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectDescription,
          clientName: selectedClient?.company_name,
          contractType,
          startDate,
          endDate,
          amount,
          paymentTerms,
          freelancerName: profileName,
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? "AI生成に失敗しました"); return; }
      setGeneratedContent(data.content);
      toast.success("フリーランス新法対応の契約書を生成しました");
    } catch {
      toast.error("AI生成に失敗しました");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async (status: "draft" | "sent" = "draft") => {
    if (!projectDescription) { toast.error("業務内容を入力してください"); return; }
    if (!generatedContent && !projectDescription) { toast.error("契約書の内容を生成するか入力してください"); return; }

    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase.from("contracts").insert({
      user_id: user!.id,
      client_id: selectedClientId || null,
      title,
      contract_type: contractType,
      project_description: projectDescription,
      start_date: startDate,
      end_date: endDate || null,
      amount: amount ? parseInt(amount) : null,
      payment_terms: paymentTerms || null,
      content: generatedContent || `業務内容：${projectDescription}`,
      status,
      ai_generated: generatedContent.length > 0,
    }).select().single();

    if (error) { toast.error("保存に失敗しました"); setSaving(false); return; }

    await fetch("/api/documents/increment-usage", { method: "POST" });
    toast.success("契約書を保存しました");
    router.push(`/dashboard/contracts/${data.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">契約書を作成</h1>
          <p className="text-slate-500 mt-1">フリーランス保護新法（2024年11月施行）対応</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleSave("draft")} disabled={saving || !generatedContent}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            下書き保存
          </Button>
          <Button onClick={() => handleSave("sent")} disabled={saving || !generatedContent}>
            <Save className="mr-2 h-4 w-4" />
            保存して送付済みにする
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 入力フォーム */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>基本情報</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>タイトル</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>契約形態</Label>
                <Select value={contractType} onValueChange={(v) => v && setContractType(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="業務委託">業務委託（請負）</SelectItem>
                    <SelectItem value="準委任">業務委託（準委任）</SelectItem>
                    <SelectItem value="顧問契約">顧問契約</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>取引先（委託者）*</Label>
                <Select value={selectedClientId} onValueChange={(v) => v && setSelectedClientId(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="取引先を選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map(client => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>業務内容 *</Label>
                <Textarea
                  placeholder="例：Webサイトのフロントエンド開発。ReactとTypeScriptを使用したSPAの実装。デザインはFigmaから提供される予定。"
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>開始日</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>終了日</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} placeholder="継続の場合は空欄" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>報酬額（円）</Label>
                  <Input type="number" placeholder="例：300000" value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>支払条件</Label>
                  <Input value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200 bg-purple-50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <Wand2 className="h-5 w-5" />
                AIで契約書を生成
              </CardTitle>
              <CardDescription className="text-purple-600">
                フリーランス新法の必須条項を自動的に含めます
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleAiGenerate}
                disabled={aiLoading || !projectDescription || !selectedClientId}
                className="bg-purple-600 hover:bg-purple-700 gap-2 w-full"
              >
                {aiLoading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" />AIが生成中（30秒ほどかかります）...</>
                ) : (
                  <><Wand2 className="h-4 w-4" />フリーランス新法対応の契約書を生成</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 生成された契約書 */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-blue-600" />
              生成された契約書
            </CardTitle>
            <CardDescription>
              AIが生成した内容を確認・編集してください
            </CardDescription>
          </CardHeader>
          <CardContent>
            {generatedContent ? (
              <Textarea
                value={generatedContent}
                onChange={(e) => setGeneratedContent(e.target.value)}
                rows={30}
                className="font-mono text-xs leading-relaxed"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <FileCheck className="h-12 w-12 mb-3 opacity-30" />
                <p className="text-sm">左側のフォームを入力して</p>
                <p className="text-sm">「AIで契約書を生成」ボタンを押してください</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
