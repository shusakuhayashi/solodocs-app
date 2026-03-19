import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Users, Building2, Mail, ExternalLink } from "lucide-react";
import { AddClientDialog } from "@/components/clients/add-client-dialog";

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", user!.id)
    .order("company_name");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">取引先一覧</h1>
          <p className="text-slate-500 mt-1">クライアント情報を管理します</p>
        </div>
        <AddClientDialog />
      </div>

      {clients && clients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <Card key={client.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg flex-shrink-0">
                    <Building2 className="h-5 w-5 text-slate-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{client.company_name}</p>
                    {client.contact_name && (
                      <p className="text-sm text-slate-500 truncate">{client.contact_name}</p>
                    )}
                    {client.email && (
                      <div className="flex items-center gap-1 mt-1">
                        <Mail className="h-3 w-3 text-slate-400" />
                        <p className="text-xs text-slate-500 truncate">{client.email}</p>
                      </div>
                    )}
                    {client.invoice_registration_number && (
                      <p className="text-xs text-green-600 mt-1">
                        適格事業者: {client.invoice_registration_number}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-16">
          <CardContent>
            <Users className="h-16 w-16 text-slate-200 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-700 mb-2">取引先が登録されていません</h3>
            <p className="text-sm text-slate-500 mb-6">
              取引先を登録すると、請求書・契約書に自動入力できます
            </p>
            <AddClientDialog />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
