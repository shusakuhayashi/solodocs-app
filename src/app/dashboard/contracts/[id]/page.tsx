import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Printer } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Client } from "@/types/database";
import { PrintButton } from "@/components/invoice/print-button";
import { ContractActions } from "@/components/contract/actions";

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: contract } = await supabase
    .from("contracts")
    .select("*, clients(*)")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single();

  if (!contract) notFound();

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
  const client = contract.clients as Client | null;

  const statusMap: Record<string, { label: string; className: string }> = {
    draft: { label: "下書き", className: "bg-slate-100 text-slate-600" },
    sent: { label: "送付済み", className: "bg-blue-100 text-blue-600" },
    signed: { label: "締結済み", className: "bg-green-100 text-green-600" },
  };
  const status = statusMap[contract.status] ?? statusMap.draft;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/contracts">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{contract.title}</h1>
              <Badge className={`${status.className} border-0`}>{status.label}</Badge>
            </div>
            <p className="text-sm text-slate-500">{formatDate(contract.start_date)}〜{contract.end_date ? formatDate(contract.end_date) : "継続"}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <PrintButton />
          <ContractActions contractId={contract.id} status={contract.status} />
        </div>
      </div>

      <Card className="bg-white shadow-md print:shadow-none">
        <CardContent className="p-8 space-y-6">
          <div className="text-center border-b pb-6">
            <h2 className="text-2xl font-bold">{contract.title}</h2>
            <p className="text-sm text-slate-500 mt-2">{contract.contract_type}契約書</p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="font-medium text-slate-500 mb-1">委託者（クライアント）</p>
              <p className="font-bold">{client?.company_name ?? "未設定"}</p>
              {client?.address && <p className="text-slate-600">{client.address}</p>}
            </div>
            <div>
              <p className="font-medium text-slate-500 mb-1">受託者（フリーランス）</p>
              <p className="font-bold">{profile?.business_name || profile?.full_name}</p>
              {profile?.address && <p className="text-slate-600">{profile.address}</p>}
            </div>
          </div>

          {contract.amount && (
            <div className="bg-green-50 rounded-lg p-4 flex justify-between items-center">
              <span className="text-green-700 font-medium">報酬額（税別）</span>
              <span className="text-green-800 font-bold text-xl">{formatCurrency(contract.amount)}</span>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
            ⚖️ 本契約書は「特定受託事業者に係る取引の適正化等に関する法律（フリーランス保護新法）」に準拠して作成されています。
          </div>

          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
              {contract.content}
            </pre>
          </div>

          <div className="border-t pt-6 mt-8">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-sm font-medium mb-6">委託者</p>
                <div className="border-t border-slate-400 pt-2">
                  <p className="text-sm text-slate-600">{client?.company_name}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-6">受託者</p>
                <div className="border-t border-slate-400 pt-2">
                  <p className="text-sm text-slate-600">{profile?.business_name || profile?.full_name}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
