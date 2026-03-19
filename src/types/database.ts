export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          business_name: string | null;
          invoice_registration_number: string | null;
          postal_code: string | null;
          address: string | null;
          phone: string | null;
          bank_name: string | null;
          bank_branch: string | null;
          bank_account_type: string;
          bank_account_number: string | null;
          bank_account_name: string | null;
          plan: string;
          documents_used_this_month: number;
          billing_period_start: string | null;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      clients: {
        Row: {
          id: string;
          user_id: string;
          company_name: string;
          contact_name: string | null;
          email: string | null;
          postal_code: string | null;
          address: string | null;
          phone: string | null;
          invoice_registration_number: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["clients"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["clients"]["Insert"]>;
      };
      invoices: {
        Row: {
          id: string;
          user_id: string;
          client_id: string | null;
          invoice_number: string;
          title: string;
          issue_date: string;
          due_date: string;
          items: InvoiceItem[];
          subtotal: number;
          tax_amount: number;
          total: number;
          notes: string | null;
          status: "draft" | "sent" | "paid" | "overdue";
          html_content: string | null;
          ai_generated: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["invoices"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
      };
      contracts: {
        Row: {
          id: string;
          user_id: string;
          client_id: string | null;
          title: string;
          contract_type: string;
          project_description: string;
          start_date: string;
          end_date: string | null;
          amount: number | null;
          payment_terms: string | null;
          intellectual_property: string | null;
          confidentiality: string | null;
          other_terms: string | null;
          content: string;
          status: "draft" | "sent" | "signed";
          ai_generated: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["contracts"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contracts"]["Insert"]>;
      };
    };
  };
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number; // 0.10 or 0.08
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Invoice = Database["public"]["Tables"]["invoices"]["Row"];
export type Contract = Database["public"]["Tables"]["contracts"]["Row"];
