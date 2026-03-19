"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AddClientDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [invoiceRegNumber, setInvoiceRegNumber] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSave = async () => {
    if (!companyName) { toast.error("会社名を入力してください"); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("clients").insert({
      user_id: user!.id,
      company_name: companyName,
      contact_name: contactName || null,
      email: email || null,
      address: address || null,
      invoice_registration_number: invoiceRegNumber || null,
    });

    if (error) {
      toast.error("保存に失敗しました");
      setLoading(false);
      return;
    }

    toast.success("取引先を追加しました");
    setOpen(false);
    setCompanyName(""); setContactName(""); setEmail(""); setAddress(""); setInvoiceRegNumber("");
    router.refresh();
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          取引先を追加
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>取引先を追加</DialogTitle>
          <DialogDescription>クライアントの情報を入力してください</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>会社名・屋号 *</Label>
            <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="株式会社サンプル" />
          </div>
          <div className="space-y-2">
            <Label>担当者名</Label>
            <Input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="山田 太郎" />
          </div>
          <div className="space-y-2">
            <Label>メールアドレス</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@example.com" />
          </div>
          <div className="space-y-2">
            <Label>住所</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="東京都渋谷区..." />
          </div>
          <div className="space-y-2">
            <Label>適格請求書発行事業者登録番号</Label>
            <Input value={invoiceRegNumber} onChange={(e) => setInvoiceRegNumber(e.target.value)} placeholder="T1234567890123" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            保存する
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
