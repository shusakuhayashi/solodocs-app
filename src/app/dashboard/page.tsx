import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, FileCheck, Users, Plus, TrendingUp, Clock, Crown } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [
    { data: profile },
    { data: invoices },
    { data: contracts },
    { data: clients },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase.from("invoices").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(5),
    supabase.from("contracts").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(5),
    supabase.from("clients").select("id").eq("user_id", user!.id),
  ]);

  const totalInvoiceAmount = invoices?.reduce((sum, inv) => sum + (inv.total || 0), 0) ?? 0;
  const pendingInvoices = invoices?.filter(inv => inv.status === "sent" || inv.status === "overdue") ?? [];
  const isPro = profile?.plan === "pro";

  return (
    <div className="space-y-8">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            こんにちは、{profile?.full_name ?? "さん"} 👋
          </h1>
          <p className="text-slate-500 mt-1">書類を作成して、仕事をスムーズに進めましょう</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/invoices/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              請求書を作成
            </Button>
          </Link>
          <Link href="/dashboard/contracts/new">
            <Button variant="outline" className="gap-2">
              <Plus className="h-4 w-4" />
              契約書を作成
            </Button>
          </Link>
        </div>
      </div>

      {/* 無料プランの使用状況 */}
      {!isPro && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <FileText className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-amber-900">
                    今月 {profile?.documents_used_this_month ?? 0} / 3 枚 使用
                  </p>
                  <p className="text-sm text-amber-700">Proプランで無制限に書類を作成できます</p>
                </div>
              </div>
              <Link href="/dashboard/billing">
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700 gap-2">
                  <Crown className="h-4 w-4" />
                  Proにアップグレード ¥700/月
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 統計カード */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">請求書</CardTitle>
            <FileText className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices?.length ?? 0}枚</div>
            {pendingInvoices.length > 0 && (
              <p className="text-xs text-amber-600 mt-1">
                <Clock className="h-3 w-3 inline mr-1" />
                {pendingInvoices.length}件が未払い
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">契約書</CardTitle>
            <FileCheck className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contracts?.length ?? 0}件</div>
            <p className="text-xs text-slate-500 mt-1">フリーランス新法対応</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">請求合計</CardTitle>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalInvoiceAmount)}</div>
            <p className="text-xs text-slate-500 mt-1">{clients?.length ?? 0}社の取引先</p>
          </CardContent>
        </Card>
      </div>

      {/* 最近の請求書 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>最近の請求書</CardTitle>
              <CardDescription>最新5件</CardDescription>
            </div>
            <Link href="/dashboard/invoices">
              <Button variant="ghost" size="sm">すべて見る</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {invoices && invoices.length > 0 ? (
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <Link key={invoice.id} href={`/dashboard/invoices/${invoice.id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div>
                        <p className="font-medium text-sm">{invoice.invoice_number}</p>
                        <p className="text-xs text-slate-500">{formatDate(invoice.issue_date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">{formatCurrency(invoice.total)}</p>
                        <StatusBadge status={invoice.status} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                message="請求書がまだありません"
                href="/dashboard/invoices/new"
                action="最初の請求書を作成"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>最近の契約書</CardTitle>
              <CardDescription>最新5件</CardDescription>
            </div>
            <Link href="/dashboard/contracts">
              <Button variant="ghost" size="sm">すべて見る</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {contracts && contracts.length > 0 ? (
              <div className="space-y-3">
                {contracts.map((contract) => (
                  <Link key={contract.id} href={`/dashboard/contracts/${contract.id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div>
                        <p className="font-medium text-sm">{contract.title}</p>
                        <p className="text-xs text-slate-500">{formatDate(contract.start_date)}</p>
                      </div>
                      <ContractStatusBadge status={contract.status} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileCheck}
                message="契約書がまだありません"
                href="/dashboard/contracts/new"
                action="最初の契約書を作成"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    draft: { label: "下書き", className: "bg-slate-100 text-slate-600" },
    sent: { label: "送付済み", className: "bg-blue-100 text-blue-600" },
    paid: { label: "支払済", className: "bg-green-100 text-green-600" },
    overdue: { label: "期限超過", className: "bg-red-100 text-red-600" },
  };
  const item = map[status] ?? map.draft;
  return <Badge className={`text-xs ${item.className} border-0`}>{item.label}</Badge>;
}

function ContractStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    draft: { label: "下書き", className: "bg-slate-100 text-slate-600" },
    sent: { label: "送付済み", className: "bg-blue-100 text-blue-600" },
    signed: { label: "締結済み", className: "bg-green-100 text-green-600" },
  };
  const item = map[status] ?? map.draft;
  return <Badge className={`text-xs ${item.className} border-0`}>{item.label}</Badge>;
}

function EmptyState({
  icon: Icon,
  message,
  href,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  message: string;
  href: string;
  action: string;
}) {
  return (
    <div className="text-center py-8">
      <Icon className="h-10 w-10 text-slate-300 mx-auto mb-3" />
      <p className="text-sm text-slate-500 mb-3">{message}</p>
      <Link href={href}>
        <Button variant="outline" size="sm" className="gap-1">
          <Plus className="h-3 w-3" />
          {action}
        </Button>
      </Link>
    </div>
  );
}
