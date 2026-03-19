import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileCheck, ExternalLink } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

export default async function ContractsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: contracts } = await supabase
    .from("contracts")
    .select("*, clients(company_name)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const statusMap: Record<string, { label: string; className: string }> = {
    draft: { label: "下書き", className: "bg-slate-100 text-slate-600" },
    sent: { label: "送付済み", className: "bg-blue-100 text-blue-600" },
    signed: { label: "締結済み", className: "bg-green-100 text-green-600" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">契約書一覧</h1>
          <p className="text-slate-500 mt-1">フリーランス保護新法（2024年11月施行）対応</p>
        </div>
        <Link href="/dashboard/contracts/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            新しい契約書を作成
          </Button>
        </Link>
      </div>

      {contracts && contracts.length > 0 ? (
        <div className="grid gap-4">
          {contracts.map((contract) => {
            const status = statusMap[contract.status] ?? statusMap.draft;
            const client = contract.clients as { company_name: string } | null;
            return (
              <Card key={contract.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <FileCheck className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{contract.title}</p>
                          <Badge className={`text-xs ${status.className} border-0`}>{status.label}</Badge>
                          {contract.ai_generated && (
                            <Badge className="text-xs bg-purple-100 text-purple-600 border-0">AI生成</Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-500">
                          {client?.company_name ?? "取引先未設定"} ・ {contract.contract_type} ・ {formatDate(contract.start_date)}〜
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {contract.amount && (
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(contract.amount)}</p>
                          <p className="text-xs text-slate-500">税別</p>
                        </div>
                      )}
                      <Link href={`/dashboard/contracts/${contract.id}`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          <ExternalLink className="h-3 w-3" />
                          開く
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-16">
          <CardContent>
            <FileCheck className="h-16 w-16 text-slate-200 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-700 mb-2">契約書がまだありません</h3>
            <p className="text-sm text-slate-500 mb-6">
              フリーランス新法に対応した契約書をAIが自動生成します
            </p>
            <Link href="/dashboard/contracts/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                最初の契約書を作成する
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
