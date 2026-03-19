import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText, FileCheck, Wand2, ArrowRight, Zap, CheckCircle
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ナビゲーション */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-blue-600 text-xl">
            <FileText className="h-6 w-6" />
            SoloDocs
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost">ログイン</Button>
            </Link>
            <Link href="/auth/signup">
              <Button className="gap-2">
                無料で始める
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ヒーロー */}
      <section className="pt-32 pb-24 px-4 text-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-4xl mx-auto space-y-6">
          <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-sm px-4 py-1">
            🎉 フリーランス新法（2024年11月）完全対応
          </Badge>
          <h1 className="text-5xl font-bold text-slate-900 leading-tight">
            フリーランスの書類作成を
            <br />
            <span className="text-blue-600">AIが3分で完了</span>させる
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            インボイス制度対応の請求書・フリーランス新法対応の契約書を、
            AIが業務内容から自動生成。法律の知識は不要です。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="gap-2 text-base px-8 py-6">
                <Zap className="h-5 w-5" />
                無料で始める（月3枚まで無料）
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-base px-8 py-6">
                機能を見る
              </Button>
            </Link>
          </div>
          <p className="text-sm text-slate-500">
            クレジットカード不要 ・ 登録30秒 ・ いつでも解約可能
          </p>
        </div>
      </section>

      {/* 痛みポイント */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          <h2 className="text-3xl font-bold text-slate-900">
            こんな悩み、ありませんか？
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                emoji: "😰",
                title: "インボイス制度の対応が面倒",
                desc: "適格請求書の書き方がわからない。登録番号の記載漏れが怖い。",
              },
              {
                emoji: "😓",
                title: "フリーランス新法って何？",
                desc: "2024年から義務化された条項を知らないまま契約書を使っていて大丈夫？",
              },
              {
                emoji: "⏰",
                title: "書類作成に時間がかかる",
                desc: "本業に集中したいのに、毎回請求書と契約書の作成で時間を取られる。",
              },
            ].map((item) => (
              <Card key={item.title} className="text-center">
                <CardContent className="pt-6 space-y-3">
                  <div className="text-4xl">{item.emoji}</div>
                  <h3 className="font-bold text-slate-800">{item.title}</h3>
                  <p className="text-sm text-slate-600">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-2xl font-bold text-slate-700">
            ↓ SoloDocs がすべて解決します
          </div>
        </div>
      </section>

      {/* 機能 */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">主な機能</h2>
            <p className="text-slate-600">法律に完全対応した書類を、AIが数クリックで生成</p>
          </div>

          {/* 機能1：請求書 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              <Badge className="bg-blue-100 text-blue-700 border-0">請求書</Badge>
              <h3 className="text-2xl font-bold text-slate-900">
                インボイス制度対応の請求書を
                <br />AIが自動生成
              </h3>
              <p className="text-slate-600">
                業務内容を入力するだけで、消費税の内訳・登録番号・適格請求書の必須項目をすべて含んだ請求書を自動作成。
              </p>
              <ul className="space-y-2">
                {[
                  "適格請求書発行事業者番号の自動記載",
                  "10%・8%（軽減税率）の自動計算",
                  "ブラウザから印刷・PDF保存",
                  "支払状況の管理（送付済み・支払済み）",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-blue-50 rounded-2xl p-6 space-y-3">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 text-purple-700 font-medium mb-3 text-sm">
                  <Wand2 className="h-4 w-4" />
                  AIで明細を自動生成
                </div>
                <div className="text-sm text-slate-600 space-y-2">
                  <div className="bg-slate-50 rounded-md p-2 text-xs">業務内容: Webサイトのデザイン制作</div>
                  <div className="bg-slate-50 rounded-md p-2 text-xs">金額目安: 30万円</div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm text-xs">
                <div className="font-medium mb-2 text-slate-800">生成された明細</div>
                <div className="space-y-1 text-slate-600">
                  <div className="flex justify-between">
                    <span>Webデザイン（トップページ）</span><span>¥150,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Webデザイン（下層ページ×3）</span><span>¥120,000</span>
                  </div>
                  <div className="border-t pt-1 flex justify-between font-bold">
                    <span>合計（税込）</span><span className="text-blue-600">¥297,000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 機能2：契約書 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="bg-green-50 rounded-2xl p-6 order-2 lg:order-1 space-y-3">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-center font-bold text-slate-800 mb-3 border-b pb-2 text-sm">業務委託契約書</div>
                <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
                  <p><strong>第1条（業務内容）</strong><br />委託者は受託者に対し、Webサイトのフロントエンド開発業務を委託する。</p>
                  <p><strong>第2条（報酬・支払条件）</strong><br />報酬は月額300,000円（税別）とし、検収後30日以内に支払う。</p>
                  <p><strong>第3条（契約解除）</strong><br />継続的業務の場合、解除は30日前通知を要する。（フリーランス新法準拠）</p>
                </div>
              </div>
              <Badge className="bg-amber-100 text-amber-700 border-amber-200 w-full justify-center py-1.5 text-xs">
                ⚖️ フリーランス保護新法（2024年11月）準拠
              </Badge>
            </div>
            <div className="space-y-4 order-1 lg:order-2">
              <Badge className="bg-green-100 text-green-700 border-0">契約書</Badge>
              <h3 className="text-2xl font-bold text-slate-900">
                フリーランス新法に対応した
                <br />契約書をAIが自動作成
              </h3>
              <p className="text-slate-600">
                2024年11月施行の「フリーランス保護新法」で義務化された条項を自動で含めます。法律の専門知識は一切不要。
              </p>
              <ul className="space-y-2">
                {[
                  "フリーランス新法の必須条項を自動記載",
                  "業務内容・報酬・支払条件を自動生成",
                  "著作権・秘密保持条項も自動で含まれる",
                  "生成後に自由に編集可能",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 料金 */}
      <section id="pricing" className="py-24 px-4 bg-slate-50">
        <div className="max-w-4xl mx-auto space-y-12 text-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">シンプルな料金体系</h2>
            <p className="text-slate-600">まずは無料で試してください</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <Card className="text-left">
              <CardContent className="pt-8 space-y-4">
                <h3 className="font-bold text-lg">無料プラン</h3>
                <div className="text-4xl font-bold">¥0<span className="text-base font-normal text-slate-500">/月</span></div>
                <ul className="space-y-2">
                  {["月3枚まで書類作成", "インボイス対応請求書", "フリーランス新法対応契約書", "取引先管理"].map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle className="h-4 w-4 text-green-500" />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/signup" className="block">
                  <Button variant="outline" className="w-full">無料で始める</Button>
                </Link>
              </CardContent>
            </Card>
            <Card className="text-left border-2 border-blue-500 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-blue-500 text-white border-0 px-4">おすすめ</Badge>
              </div>
              <CardContent className="pt-8 space-y-4">
                <h3 className="font-bold text-lg">Proプラン</h3>
                <div className="text-4xl font-bold">¥700<span className="text-base font-normal text-slate-500">/月</span></div>
                <ul className="space-y-2">
                  {["書類作成が無制限", "インボイス対応請求書", "フリーランス新法対応契約書", "取引先管理（無制限）", "優先サポート"].map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle className="h-4 w-4 text-blue-500" />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/signup" className="block">
                  <Button className="w-full gap-2">
                    <Zap className="h-4 w-4" />
                    Proで始める
                  </Button>
                </Link>
                <p className="text-xs text-center text-slate-500">いつでもキャンセル可能</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-blue-600 text-white text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold">今すぐ無料で始めよう</h2>
          <p className="text-blue-100">
            クレジットカード不要。30秒で登録できます。
            フリーランスとして正しく、スマートに働きましょう。
          </p>
          <Link href="/auth/signup">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 gap-2 text-base px-8 py-6">
              <ArrowRight className="h-5 w-5" />
              無料アカウントを作成する
            </Button>
          </Link>
        </div>
      </section>

      {/* フッター */}
      <footer className="py-12 px-4 bg-slate-900 text-slate-400 text-sm text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-2 text-white font-bold text-lg">
            <FileText className="h-5 w-5" />
            SoloDocs
          </div>
          <p>フリーランスの書類作成をAIで簡単に</p>
          <div className="flex justify-center gap-6">
            <Link href="/terms" className="hover:text-white transition-colors">利用規約</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">プライバシーポリシー</Link>
          </div>
          <p className="text-xs">© 2026 SoloDocs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
