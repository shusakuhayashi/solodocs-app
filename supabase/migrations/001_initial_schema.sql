-- SoloDocs Initial Schema
-- フリーランサー向けAI書類生成SaaS

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES: ユーザープロフィール（Supabase Authと連携）
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  business_name TEXT,             -- 屋号
  invoice_registration_number TEXT, -- 適格請求書発行事業者番号（Tから始まる13桁）
  postal_code TEXT,
  address TEXT,
  phone TEXT,
  bank_name TEXT,
  bank_branch TEXT,
  bank_account_type TEXT DEFAULT '普通',
  bank_account_number TEXT,
  bank_account_name TEXT,
  plan TEXT NOT NULL DEFAULT 'free', -- free | pro
  documents_used_this_month INTEGER NOT NULL DEFAULT 0,
  billing_period_start TIMESTAMPTZ,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CLIENTS: 取引先（クライアント）情報
-- ============================================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,           -- 会社名・屋号
  contact_name TEXT,                    -- 担当者名
  email TEXT,
  postal_code TEXT,
  address TEXT,
  phone TEXT,
  invoice_registration_number TEXT,     -- クライアントの適格請求書番号（任意）
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INVOICES: 請求書
-- ============================================================
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  invoice_number TEXT NOT NULL,         -- 請求書番号（例：INV-2024-001）
  title TEXT NOT NULL DEFAULT '請求書',
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',    -- [{description, quantity, unit_price, tax_rate}]
  subtotal INTEGER NOT NULL DEFAULT 0,  -- 小計（税抜）
  tax_amount INTEGER NOT NULL DEFAULT 0, -- 消費税額
  total INTEGER NOT NULL DEFAULT 0,     -- 合計（税込）
  notes TEXT,                           -- 備考
  status TEXT NOT NULL DEFAULT 'draft', -- draft | sent | paid | overdue
  html_content TEXT,                    -- 生成されたHTML
  ai_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CONTRACTS: 業務委託契約書
-- ============================================================
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT '業務委託契約書',
  contract_type TEXT NOT NULL DEFAULT '業務委託', -- 業務委託 | 準委任 | 請負
  project_description TEXT NOT NULL,    -- 業務内容
  start_date DATE NOT NULL,
  end_date DATE,                        -- 終了日（任意：継続の場合は空）
  amount INTEGER,                       -- 報酬額
  payment_terms TEXT,                   -- 支払条件
  intellectual_property TEXT,           -- 著作権・知的財産の帰属
  confidentiality TEXT,                 -- 秘密保持
  other_terms TEXT,                     -- その他条項
  content TEXT NOT NULL,               -- 生成された契約書本文（Markdown or HTML）
  status TEXT NOT NULL DEFAULT 'draft', -- draft | sent | signed
  ai_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Profiles: 自分のデータのみアクセス可
CREATE POLICY "profiles_own" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Clients: 自分のデータのみアクセス可
CREATE POLICY "clients_own" ON clients
  FOR ALL USING (auth.uid() = user_id);

-- Invoices: 自分のデータのみアクセス可
CREATE POLICY "invoices_own" ON invoices
  FOR ALL USING (auth.uid() = user_id);

-- Contracts: 自分のデータのみアクセス可
CREATE POLICY "contracts_own" ON contracts
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- Functions & Triggers
-- ============================================================

-- 新規ユーザー登録時にprofileを自動作成
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- updated_at 自動更新
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER contracts_updated_at BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_invoices_user_id ON invoices(user_id);
CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_contracts_user_id ON contracts(user_id);
CREATE INDEX idx_contracts_client_id ON contracts(client_id);
