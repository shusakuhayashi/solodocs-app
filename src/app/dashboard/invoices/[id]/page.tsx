import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Printer } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Client, Profile, InvoiceItem } from "@/types/database";
import { InvoiceActions } from "@/components/invoice/actions";
import { PrintButton } from "@/components/invoice/print-button";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: invoice } = await supabase
    .from("invoices")
    .select("*, clients(*)")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single();

  if (!invoice) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const client = invoice.clients as Client | null;

  const statusMap: Record<string, { label: string; className: string }> = {
    draft: { label: "下書き", className: "bg-slate-100 text-slate-600" },
    sent: { label: "送付済み", className: "bg-blue-100 text-blue-600" },
    paid: { label: "支払済", className: "bg-green-100 text-green-600" },
    overdue: { label: "期限超過", className: "bg-red-100 text-red-600" },
  };
  const status = statusMap[invoice.status] ?? statusMap.draft;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/invoices">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{invoice.invoice_number}</h1>
              <Badge className={`${status.className} border-0`}>{status.label}</Badge>
            </div>
            <p className="text-sm text-slate-500">発行日: {formatDate(invoice.issue_date)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <PrintButton />
          <InvoiceActions invoiceId={invoice.id} status={invoice.status} />
        </div>
      </div>

      {/* 請求書プレビュー */}
      <Card id="invoice-preview" className="bg-white shadow-md print:shadow-none">
        <CardContent className="p-8 space-y-8">
          {/* ヘッダー */}
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-slate-800">請求書</h2>
              <p className="text-slate-500 mt-1">INVOICE</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-slate-800">
                {profile?.business_name || profile?.full_name}
              </p>
              {profile?.invoice_registration_number && (
                <p className="text-sm text-slate-600">
                  登録番号: {profile.invoice_registration_number}
                </p>
              )}
              {profile?.address && (
                <p className="text-sm text-slate-500 mt-1">{profile.address}</p>
              )}
              {profile?.phone && (
                <p className="text-sm text-slate-500">{profile.phone}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* 請求先・請求書情報 */}
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-2">請求先</p>
              {client ? (
                <div>
                  <p className="text-lg font-bold">{client.company_name} 御中</p>
                  {client.contact_name && (
                    <p className="text-slate-600">{client.contact_name} 様</p>
                  )}
                  {client.address && (
                    <p className="text-sm text-slate-500 mt-1">{client.address}</p>
                  )}
                  {client.invoice_registration_number && (
                    <p className="text-xs text-slate-400 mt-1">
                      登録番号: {client.invoice_registration_number}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-slate-500">取引先未設定</p>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">請求書番号</span>
                <span className="font-medium">{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">発行日</span>
                <span className="font-medium">{formatDate(invoice.issue_date)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">支払期限</span>
                <span className="font-bold text-red-600">{formatDate(invoice.due_date)}</span>
              </div>
            </div>
          </div>

          {/* 請求金額（強調） */}
          <div className="bg-blue-50 rounded-lg p-6 text-center">
            <p className="text-sm text-blue-600 font-medium">ご請求金額（税込）</p>
            <p className="text-4xl font-bold text-blue-700 mt-1">
              {formatCurrency(invoice.total)}
            </p>
          </div>

          {/* 明細テーブル */}
          <div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="text-left py-3 text-slate-600 font-medium">内容</th>
                  <th className="text-right py-3 text-slate-600 font-medium">数量</th>
                  <th className="text-right py-3 text-slate-600 font-medium">単価</th>
                  <th className="text-right py-3 text-slate-600 font-medium">税率</th>
                  <th className="text-right py-3 text-slate-600 font-medium">金額（税抜）</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.items as InvoiceItem[]).map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-3">{item.description}</td>
                    <td className="py-3 text-right">{item.quantity}</td>
                    <td className="py-3 text-right">{formatCurrency(item.unit_price)}</td>
                    <td className="py-3 text-right">{(item.tax_rate * 100).toFixed(0)}%</td>
                    <td className="py-3 text-right font-medium">
                      {formatCurrency(item.quantity * item.unit_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* 合計 */}
            <div className="mt-4 space-y-2">
              <div className="flex justify-end gap-4 text-sm">
                <span className="text-slate-500">小計（税抜）</span>
                <span className="w-32 text-right font-medium">{formatCurrency(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-end gap-4 text-sm">
                <span className="text-slate-500">消費税（10%）</span>
                <span className="w-32 text-right font-medium">{formatCurrency(invoice.tax_amount)}</span>
              </div>
              <div className="flex justify-end gap-4 border-t border-slate-200 pt-2">
                <span className="font-bold">合計（税込）</span>
                <span className="w-32 text-right font-bold text-blue-600 text-lg">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
            </div>
          </div>

          {/* 備考・振込先 */}
          {(invoice.notes || profile?.bank_name) && (
            <div className="border-t border-slate-100 pt-6 space-y-4">
              {profile?.bank_name && (
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">お振込先</p>
                  <p className="text-sm text-slate-700">
                    {profile.bank_name} {profile.bank_branch}
                    {" "}（{profile.bank_account_type}）
                    {" "}{profile.bank_account_number}
                    {" "}{profile.bank_account_name}
                  </p>
                </div>
              )}
              {invoice.notes && (
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">備考</p>
                  <p className="text-sm text-slate-700 whitespace-pre-line">{invoice.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* インボイス制度の注記 */}
          <div className="bg-slate-50 rounded-md p-3 text-xs text-slate-500">
            <p>※ 本書は「適格請求書等保存方式」（インボイス制度）に基づいて発行された適格請求書です。</p>
            {profile?.invoice_registration_number && (
              <p>適格請求書発行事業者登録番号: {profile.invoice_registration_number}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
