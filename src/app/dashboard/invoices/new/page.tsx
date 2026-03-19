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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Wand2, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import type { Client, InvoiceItem } from "@/types/database";

const DEFAULT_ITEM: InvoiceItem = {
  description: "",
  quantity: 1,
  unit_price: 0,
  tax_rate: 0.10,
};

export default function NewInvoicePage() {
  const router = useRouter();
  const supabase = createClient();

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });
  const [items, setItems] = useState<InvoiceItem[]>([{ ...DEFAULT_ITEM }]);
  const [notes, setNotes] = useState("");

  // AI生成用
  const [aiDescription, setAiDescription] = useState("");
  const [aiAmount, setAiAmount] = useState("");
  const [aiWorkDetails, setAiWorkDetails] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClients();
    generateInvoiceNumber();
  }, []);

  const loadClients = async () => {
    const { data } = await supabase.from("clients").select("*").order("company_name");
    setClients(data ?? []);
  };

  const generateInvoiceNumber = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { count } = await supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user!.id);
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    setInvoiceNumber(`INV-${year}${month}-${String((count ?? 0) + 1).padStart(3, "0")}`);
  };

  const handleAiGenerate = async () => {
    if (!aiDescription) {
      toast.error("業務内容を入力してください");
      return;
    }
    setAiLoading(true);
    const selectedClient = clients.find(c => c.id === selectedClientId);
    try {
      const res = await fetch("/api/ai/generate-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: aiDescription,
          clientName: selectedClient?.company_name,
          amount: aiAmount,
          workDetails: aiWorkDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "AI生成に失敗しました");
        return;
      }
      setItems(data.items);
      if (data.notes) setNotes(data.notes);
      toast.success("AIが請求書の明細を生成しました");
    } catch {
      toast.error("AI生成に失敗しました");
    } finally {
      setAiLoading(false);
    }
  };

  const addItem = () => setItems([...items, { ...DEFAULT_ITEM }]);
  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };
  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const taxAmount = items.reduce((sum, item) => sum + Math.floor(item.quantity * item.unit_price * item.tax_rate), 0);
  const total = subtotal + taxAmount;

  const handleSave = async (status: "draft" | "sent" = "draft") => {
    if (!invoiceNumber) { toast.error("請求書番号を入力してください"); return; }
    if (!issueDate || !dueDate) { toast.error("日付を入力してください"); return; }
    if (items.some(item => !item.description)) { toast.error("明細の内容をすべて入力してください"); return; }

    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase.from("invoices").insert({
      user_id: user!.id,
      client_id: selectedClientId || null,
      invoice_number: invoiceNumber,
      title: "請求書",
      issue_date: issueDate,
      due_date: dueDate,
      items,
      subtotal,
      tax_amount: taxAmount,
      total,
      notes,
      status,
      ai_generated: aiDescription.length > 0,
    }).select().single();

    if (error) {
      toast.error("保存に失敗しました");
      setSaving(false);
      return;
    }

    // 使用枚数カウントアップ
    await fetch("/api/documents/increment-usage", { method: "POST" });

    toast.success("請求書を保存しました");
    router.push(`/dashboard/invoices/${data.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">請求書を作成</h1>
          <p className="text-slate-500 mt-1">インボイス制度（適格請求書）対応</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleSave("draft")} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            下書き保存
          </Button>
          <Button onClick={() => handleSave("sent")} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            保存して送付済みにする
          </Button>
        </div>
      </div>

      {/* AI生成パネル */}
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Wand2 className="h-5 w-5" />
            AIで明細を自動生成
          </CardTitle>
          <CardDescription className="text-purple-600">
            業務内容を入力するだけで、AIが請求書の明細を自動作成します
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label className="text-purple-800">業務内容 *</Label>
            <Input
              placeholder="例：Webサイトのデザイン制作、LP制作、月次レポート作成..."
              value={aiDescription}
              onChange={(e) => setAiDescription(e.target.value)}
              className="bg-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-purple-800">金額の目安</Label>
              <Input
                type="number"
                placeholder="例：150000"
                value={aiAmount}
                onChange={(e) => setAiAmount(e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-purple-800">詳細・補足</Label>
              <Input
                placeholder="例：3ページ分、修正2回込み"
                value={aiWorkDetails}
                onChange={(e) => setAiWorkDetails(e.target.value)}
                className="bg-white"
              />
            </div>
          </div>
          <Button
            onClick={handleAiGenerate}
            disabled={aiLoading || !aiDescription}
            className="bg-purple-600 hover:bg-purple-700 gap-2 w-full"
          >
            {aiLoading ? (
              <><Loader2 className="h-4 w-4 animate-spin" />AIが生成中...</>
            ) : (
              <><Wand2 className="h-4 w-4" />AIで明細を生成する</>
            )}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 基本情報 */}
        <Card>
          <CardHeader>
            <CardTitle>基本情報</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>請求書番号</Label>
              <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>取引先</Label>
              <Select value={selectedClientId} onValueChange={(v) => v && setSelectedClientId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="取引先を選択" />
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>発行日</Label>
                <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>支払期限</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 合計 */}
        <Card>
          <CardHeader>
            <CardTitle>金額サマリー</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">小計（税抜）</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">消費税</span>
              <span className="font-medium">{formatCurrency(taxAmount)}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="font-bold text-lg">合計（税込）</span>
              <span className="font-bold text-2xl text-blue-600">{formatCurrency(total)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 明細 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>明細</CardTitle>
          <Button variant="outline" size="sm" onClick={addItem} className="gap-1">
            <Plus className="h-4 w-4" />
            行を追加
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* ヘッダー */}
          <div className="grid grid-cols-12 gap-2 text-xs font-medium text-slate-500 px-2">
            <div className="col-span-5">内容</div>
            <div className="col-span-2 text-right">数量</div>
            <div className="col-span-2 text-right">単価</div>
            <div className="col-span-2 text-right">税率</div>
            <div className="col-span-1"></div>
          </div>

          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-5">
                <Input
                  placeholder="作業内容"
                  value={item.description}
                  onChange={(e) => updateItem(index, "description", e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Input
                  type="number"
                  min="0"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                  className="text-right"
                />
              </div>
              <div className="col-span-2">
                <Input
                  type="number"
                  min="0"
                  value={item.unit_price}
                  onChange={(e) => updateItem(index, "unit_price", Number(e.target.value))}
                  className="text-right"
                />
              </div>
              <div className="col-span-2">
                <Select
                  value={String(item.tax_rate)}
                  onValueChange={(v) => updateItem(index, "tax_rate", Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.10">10%</SelectItem>
                    <SelectItem value="0.08">8%（軽減税率）</SelectItem>
                    <SelectItem value="0">非課税</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1 flex justify-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
                  className="h-8 w-8 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          <div className="pt-4 space-y-2">
            <Label>備考</Label>
            <Textarea
              placeholder="支払方法、振込先口座、その他備考..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
