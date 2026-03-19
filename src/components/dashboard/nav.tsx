"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FileText, Users, FileCheck, Settings, LogOut, LayoutDashboard, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/types/database";
import type { User } from "@supabase/supabase-js";

interface DashboardNavProps {
  user: User;
  profile: Profile | null;
}

const navItems = [
  { href: "/dashboard", label: "ホーム", icon: LayoutDashboard },
  { href: "/dashboard/invoices", label: "請求書", icon: FileText },
  { href: "/dashboard/contracts", label: "契約書", icon: FileCheck },
  { href: "/dashboard/clients", label: "取引先", icon: Users },
  { href: "/dashboard/settings", label: "設定", icon: Settings },
];

export function DashboardNav({ user, profile }: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const isPro = profile?.plan === "pro";

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-blue-600">
            <FileText className="h-6 w-6" />
            <span className="text-lg">SoloDocs</span>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === href
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isPro ? (
              <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                <Crown className="h-3 w-3 mr-1" />
                Proプラン
              </Badge>
            ) : (
              <Link href="/dashboard/billing">
                <Badge variant="outline" className="text-blue-600 border-blue-300 hover:bg-blue-50 cursor-pointer">
                  無料プラン（{profile?.documents_used_this_month ?? 0}/3枚）
                </Badge>
              </Link>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-slate-600"
            >
              <LogOut className="h-4 w-4 mr-1" />
              ログアウト
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
