"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useState } from "react";

interface ContractActionsProps {
  contractId: string;
  status: string;
}

export function ContractActions({ contractId, status }: ContractActionsProps) {
  const [updating, setUpdating] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleStatusChange = async (newStatus: string) => {
    setUpdating(true);
    const { error } = await supabase
      .from("contracts")
      .update({ status: newStatus })
      .eq("id", contractId);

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
        <SelectItem value="signed">締結済み</SelectItem>
      </SelectContent>
    </Select>
  );
}
