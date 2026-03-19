import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, ExternalLink } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

export default async function InvoicesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: invoices } = await supabase
    .from("invoices")
    .select(`
      *,
      clients(company_name)
    `)
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const statusLabels: Record<string, { label: string; className: string }> = {
    draft: { label: "下書き", className: "bg-slate-100 text-slate-600" },
    sent: { label: "送付済み", className: "bg-blue-100 text-blue-600" },
    paid: { label: "支払済", className: "bg-green-100 text-green-600" },
    overdue: { label: "期限超過", className: "bg-red-100 text-red-600" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">請求書一覧</h1>
          <p className="text-slate-500 mt-1">インボイス制度対応の請求書を管理</p>
        </div>
        <Link href="/dashboard/invoices/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            新しい請求書を作成
          </Button>
        </Link>
      </div>

      {invoices && invoices.length > 0 ? (
        <div className="grid gap-4">
          {invoices.map((invoice) => {
            const status = statusLabels[invoice.status] ?? statusLabels.draft;
            const client = invoice.clients as { company_name: string } | null;
            return (
              <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{invoice.invoice_number}</p>
                          <Badge className={`text-xs ${status.className} border-0`}>
                            {status.label}
                          </Badge>
                          {invoice.ai_generated && (
                            <Badge className="text-xs bg-purple-100 text-purple-600 border-0">
                              AI生成
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-500">
                          {client?.company_name ?? "取引先未設定"} ・ {formatDate(invoice.issue_date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-lg">{formatCurrency(invoice.total)}</p>
                        <p className="text-xs text-slate-500">支払期限: {formatDate(invoice.due_date)}</p>
                      </div>
                      <Link href={`/dashboard/invoices/${invoice.id}`}>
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
            <FileText className="h-16 w-16 text-slate-200 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-700 mb-2">請求書がまだありません</h3>
            <p className="text-sm text-slate-500 mb-6">
              AIが業務内容から請求書の明細を自動生成します
            </p>
            <Link href="/dashboard/invoices/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                最初の請求書を作成する
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
