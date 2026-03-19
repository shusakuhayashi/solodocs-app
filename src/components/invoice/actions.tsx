"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Check } from "lucide-react";

interface InvoiceActionsProps {
  invoiceId: string;
  status: string;
}

export function InvoiceActions({ invoiceId, status }: InvoiceActionsProps) {
  const [updating, setUpdating] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleStatusChange = async (newStatus: string) => {
    setUpdating(true);
    const { error } = await supabase
      .from("invoices")
      .update({ status: newStatus })
      .eq("id", invoiceId);

    if (error) {
      toast.error("更新に失敗しました");
    } else {
      toast.success("ステータスを更新しました");
      router.refresh();
    }
    setUpdating(false);
  };

  return (
    <Select value={status} onValueChange={(v) => v && handleStatusChange(v)} disabled={updating}>
      <SelectTrigger className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="draft">下書き</SelectItem>
        <SelectItem value="sent">送付済み</SelectItem>
        <SelectItem value="paid">支払済</SelectItem>
        <SelectItem value="overdue">期限超過</SelectItem>
      </SelectContent>
    </Select>
  );
}
