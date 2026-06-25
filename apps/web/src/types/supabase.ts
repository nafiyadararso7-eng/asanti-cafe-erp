export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      allowance_records: {
        Row: {
          created_at: string | null
          food_cost: number
          id: string
          location_id: string
          meal_type: Database["public"]["Enums"]["meal_type"] | null
          notes: string | null
          occurred_on: string
          quantity: number
          recipe_id: string
          recipe_version: number
          recorded_by: string | null
          staff_id: string | null
          tenant_id: string
          waiter_id: string | null
        }
        Insert: {
          created_at?: string | null
          food_cost: number
          id?: string
          location_id: string
          meal_type?: Database["public"]["Enums"]["meal_type"] | null
          notes?: string | null
          occurred_on?: string
          quantity?: number
          recipe_id: string
          recipe_version: number
          recorded_by?: string | null
          staff_id?: string | null
          tenant_id: string
          waiter_id?: string | null
        }
        Update: {
          created_at?: string | null
          food_cost?: number
          id?: string
          location_id?: string
          meal_type?: Database["public"]["Enums"]["meal_type"] | null
          notes?: string | null
          occurred_on?: string
          quantity?: number
          recipe_id?: string
          recipe_version?: number
          recorded_by?: string | null
          staff_id?: string | null
          tenant_id?: string
          waiter_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "allowance_records_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allowance_records_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allowance_records_recipe_id_recipe_version_fkey"
            columns: ["recipe_id", "recipe_version"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["recipe_id", "version"]
          },
          {
            foreignKeyName: "allowance_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allowance_records_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allowance_records_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allowance_records_waiter_id_fkey"
            columns: ["waiter_id"]
            isOneToOne: false
            referencedRelation: "waiters"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          created_at: string | null
          entity_id: string | null
          entity_table: string
          id: number
          tenant_id: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string | null
          entity_id?: string | null
          entity_table: string
          id?: number
          tenant_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string | null
          entity_id?: string | null
          entity_table?: string
          id?: number
          tenant_id?: string | null
        }
        Relationships: []
      }
      expenses_records: {
        Row: {
          amount: number
          category: string
          created_at: string | null
          id: string
          location_id: string
          name: string
          occurred_on: string
          reason: string | null
          receipt_url: string | null
          recorded_by: string | null
          tenant_id: string
        }
        Insert: {
          amount: number
          category: string
          created_at?: string | null
          id?: string
          location_id: string
          name: string
          occurred_on?: string
          reason?: string | null
          receipt_url?: string | null
          recorded_by?: string | null
          tenant_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string | null
          id?: string
          location_id?: string
          name?: string
          occurred_on?: string
          reason?: string | null
          receipt_url?: string | null
          recorded_by?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_records_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_records_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_records: {
        Row: {
          amount: number
          category: string | null
          food_cost: number
          id: string
          location_id: string
          order_id: string | null
          profit: number
          record_type: Database["public"]["Enums"]["finance_record_type"]
          recorded_at: string
          revenue: number
          shift_id: string | null
          tenant_id: string
          vat: number
          waiter_id: string | null
        }
        Insert: {
          amount?: number
          category?: string | null
          food_cost?: number
          id?: string
          location_id: string
          order_id?: string | null
          profit?: number
          record_type: Database["public"]["Enums"]["finance_record_type"]
          recorded_at?: string
          revenue?: number
          shift_id?: string | null
          tenant_id: string
          vat?: number
          waiter_id?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          food_cost?: number
          id?: string
          location_id?: string
          order_id?: string | null
          profit?: number
          record_type?: Database["public"]["Enums"]["finance_record_type"]
          recorded_at?: string
          revenue?: number
          shift_id?: string | null
          tenant_id?: string
          vat?: number
          waiter_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_records_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_records_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_records_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_records_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_records_waiter_id_fkey"
            columns: ["waiter_id"]
            isOneToOne: false
            referencedRelation: "waiters"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory: {
        Row: {
          last_counted_at: string | null
          location_id: string
          moving_avg_cost: number
          on_hand: number
          raw_material_id: string
          updated_at: string | null
        }
        Insert: {
          last_counted_at?: string | null
          location_id: string
          moving_avg_cost?: number
          on_hand?: number
          raw_material_id: string
          updated_at?: string | null
        }
        Update: {
          last_counted_at?: string | null
          location_id?: string
          moving_avg_cost?: number
          on_hand?: number
          raw_material_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string | null
          created_at: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
          timezone: string
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
          timezone?: string
        }
        Update: {
          address?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
          timezone?: string
        }
        Relationships: [
          {
            foreignKeyName: "locations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean
          link: string | null
          location_id: string | null
          message: string
          read_at: string | null
          target_role: Database["public"]["Enums"]["user_role"] | null
          target_user_id: string | null
          tenant_id: string
          title: string
          type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          location_id?: string | null
          message: string
          read_at?: string | null
          target_role?: Database["public"]["Enums"]["user_role"] | null
          target_user_id?: string | null
          tenant_id: string
          title: string
          type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          location_id?: string | null
          message?: string
          read_at?: string | null
          target_role?: Database["public"]["Enums"]["user_role"] | null
          target_user_id?: string | null
          tenant_id?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          modifiers: Json | null
          notes: string | null
          order_id: string
          quantity: number
          ready_at: string | null
          recipe_id: string
          recipe_version: number
          sent_to_kitchen_at: string | null
          subtotal: number
          unit_price: number
        }
        Insert: {
          id?: string
          modifiers?: Json | null
          notes?: string | null
          order_id: string
          quantity: number
          ready_at?: string | null
          recipe_id: string
          recipe_version: number
          sent_to_kitchen_at?: string | null
          subtotal: number
          unit_price: number
        }
        Update: {
          id?: string
          modifiers?: Json | null
          notes?: string | null
          order_id?: string
          quantity?: number
          ready_at?: string | null
          recipe_id?: string
          recipe_version?: number
          sent_to_kitchen_at?: string | null
          subtotal?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_recipe_id_recipe_version_fkey"
            columns: ["recipe_id", "recipe_version"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["recipe_id", "version"]
          },
        ]
      }
      order_payments: {
        Row: {
          amount: number
          bank_name: string | null
          created_at: string | null
          id: string
          order_id: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          reference: string | null
        }
        Insert: {
          amount: number
          bank_name?: string | null
          created_at?: string | null
          id?: string
          order_id: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          reference?: string | null
        }
        Update: {
          amount?: number
          bank_name?: string | null
          created_at?: string | null
          id?: string
          order_id?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_refunds: {
        Row: {
          amount: number
          approved_by: string
          created_at: string | null
          id: string
          order_id: string
          reason: string
        }
        Insert: {
          amount: number
          approved_by: string
          created_at?: string | null
          id?: string
          order_id: string
          reason: string
        }
        Update: {
          amount?: number
          approved_by?: string
          created_at?: string | null
          id?: string
          order_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_refunds_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          closed_at: string | null
          discount_amount: number
          discount_approved_by: string | null
          discount_reason: string | null
          id: string
          kitchen_sent_at: string | null
          location_id: string
          notes: string | null
          opened_at: string
          opened_by: string | null
          order_number: string
          service_charge: number
          shift_id: string | null
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          table_id: string | null
          tenant_id: string
          total: number
          vat_amount: number
          vat_applied: boolean
          waiter_id: string | null
        }
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          closed_at?: string | null
          discount_amount?: number
          discount_approved_by?: string | null
          discount_reason?: string | null
          id?: string
          kitchen_sent_at?: string | null
          location_id: string
          notes?: string | null
          opened_at?: string
          opened_by?: string | null
          order_number: string
          service_charge?: number
          shift_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          table_id?: string | null
          tenant_id: string
          total?: number
          vat_amount?: number
          vat_applied?: boolean
          waiter_id?: string | null
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          closed_at?: string | null
          discount_amount?: number
          discount_approved_by?: string | null
          discount_reason?: string | null
          id?: string
          kitchen_sent_at?: string | null
          location_id?: string
          notes?: string | null
          opened_at?: string
          opened_by?: string | null
          order_number?: string
          service_charge?: number
          shift_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          table_id?: string | null
          tenant_id?: string
          total?: number
          vat_amount?: number
          vat_applied?: boolean
          waiter_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_discount_approved_by_fkey"
            columns: ["discount_approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_waiter_id_fkey"
            columns: ["waiter_id"]
            isOneToOne: false
            referencedRelation: "waiters"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          failed_pin_attempts: number
          full_name: string
          id: string
          locked_until: string | null
          phone_number: string | null
          pin_hash: string | null
          role: Database["public"]["Enums"]["user_role"]
          security_answer_hash: string | null
          security_question: string | null
          status: Database["public"]["Enums"]["staff_status"]
          tenant_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          failed_pin_attempts?: number
          full_name: string
          id: string
          locked_until?: string | null
          phone_number?: string | null
          pin_hash?: string | null
          role: Database["public"]["Enums"]["user_role"]
          security_answer_hash?: string | null
          security_question?: string | null
          status?: Database["public"]["Enums"]["staff_status"]
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          failed_pin_attempts?: number
          full_name?: string
          id?: string
          locked_until?: string | null
          phone_number?: string | null
          pin_hash?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          security_answer_hash?: string | null
          security_question?: string | null
          status?: Database["public"]["Enums"]["staff_status"]
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_order_items: {
        Row: {
          id: string
          purchase_order_id: string
          quantity_ordered: number
          quantity_received: number
          raw_material_id: string
          total_price: number | null
          unit: Database["public"]["Enums"]["unit_kind"]
          unit_price: number
        }
        Insert: {
          id?: string
          purchase_order_id: string
          quantity_ordered: number
          quantity_received?: number
          raw_material_id: string
          total_price?: number | null
          unit: Database["public"]["Enums"]["unit_kind"]
          unit_price: number
        }
        Update: {
          id?: string
          purchase_order_id?: string
          quantity_ordered?: number
          quantity_received?: number
          raw_material_id?: string
          total_price?: number | null
          unit?: Database["public"]["Enums"]["unit_kind"]
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string | null
          created_by: string | null
          expected_date: string | null
          id: string
          location_id: string
          notes: string | null
          po_number: string
          status: Database["public"]["Enums"]["po_status"]
          supplier_id: string | null
          tenant_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          expected_date?: string | null
          id?: string
          location_id: string
          notes?: string | null
          po_number: string
          status?: Database["public"]["Enums"]["po_status"]
          supplier_id?: string | null
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          expected_date?: string | null
          id?: string
          location_id?: string
          notes?: string | null
          po_number?: string
          status?: Database["public"]["Enums"]["po_status"]
          supplier_id?: string | null
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          created_at: string | null
          id: string
          location_id: string
          notes: string | null
          price_per_unit: number
          purchase_order_id: string | null
          quantity: number
          raw_material_id: string
          received_at: string
          recorded_by: string | null
          supplier_id: string | null
          tenant_id: string
          total_price: number
          unit: Database["public"]["Enums"]["unit_kind"]
        }
        Insert: {
          created_at?: string | null
          id?: string
          location_id: string
          notes?: string | null
          price_per_unit: number
          purchase_order_id?: string | null
          quantity: number
          raw_material_id: string
          received_at?: string
          recorded_by?: string | null
          supplier_id?: string | null
          tenant_id: string
          total_price: number
          unit: Database["public"]["Enums"]["unit_kind"]
        }
        Update: {
          created_at?: string | null
          id?: string
          location_id?: string
          notes?: string | null
          price_per_unit?: number
          purchase_order_id?: string | null
          quantity?: number
          raw_material_id?: string
          received_at?: string
          recorded_by?: string | null
          supplier_id?: string | null
          tenant_id?: string
          total_price?: number
          unit?: Database["public"]["Enums"]["unit_kind"]
        }
        Relationships: [
          {
            foreignKeyName: "purchases_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      raw_materials: {
        Row: {
          category: string
          created_at: string | null
          deleted_at: string | null
          id: string
          is_perishable: boolean
          min_stock_alert: number
          name: string
          piece_weight_grams: number | null
          shelf_life_days: number | null
          tenant_id: string
          unit: Database["public"]["Enums"]["unit_kind"]
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_perishable?: boolean
          min_stock_alert?: number
          name: string
          piece_weight_grams?: number | null
          shelf_life_days?: number | null
          tenant_id: string
          unit: Database["public"]["Enums"]["unit_kind"]
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_perishable?: boolean
          min_stock_alert?: number
          name?: string
          piece_weight_grams?: number | null
          shelf_life_days?: number | null
          tenant_id?: string
          unit?: Database["public"]["Enums"]["unit_kind"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "raw_materials_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_ingredients: {
        Row: {
          gram_equivalent: number | null
          id: string
          quantity: number
          raw_material_id: string
          recipe_id: string
          unit: Database["public"]["Enums"]["unit_kind"]
          version: number
        }
        Insert: {
          gram_equivalent?: number | null
          id?: string
          quantity: number
          raw_material_id: string
          recipe_id: string
          unit: Database["public"]["Enums"]["unit_kind"]
          version: number
        }
        Update: {
          gram_equivalent?: number | null
          id?: string
          quantity?: number
          raw_material_id?: string
          recipe_id?: string
          unit?: Database["public"]["Enums"]["unit_kind"]
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_version_fkey"
            columns: ["recipe_id", "version"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["recipe_id", "version"]
          },
        ]
      }
      recipe_modifiers: {
        Row: {
          affects_cost: boolean
          id: string
          name: string
          price_delta: number
          quantity_delta: number | null
          raw_material_id: string | null
          recipe_id: string
        }
        Insert: {
          affects_cost?: boolean
          id?: string
          name: string
          price_delta?: number
          quantity_delta?: number | null
          raw_material_id?: string | null
          recipe_id: string
        }
        Update: {
          affects_cost?: boolean
          id?: string
          name?: string
          price_delta?: number
          quantity_delta?: number | null
          raw_material_id?: string | null
          recipe_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_modifiers_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_modifiers_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_versions: {
        Row: {
          created_at: string | null
          food_cost: number
          recipe_id: string
          selling_price: number
          version: number
        }
        Insert: {
          created_at?: string | null
          food_cost: number
          recipe_id: string
          selling_price: number
          version: number
        }
        Update: {
          created_at?: string | null
          food_cost?: number
          recipe_id?: string
          selling_price?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipe_versions_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          category: string
          created_at: string | null
          current_version: number
          deleted_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_published: boolean
          menu_sort_order: number | null
          name: string
          selling_price: number
          tenant_id: string
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          current_version?: number
          deleted_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          menu_sort_order?: number | null
          name: string
          selling_price?: number
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          current_version?: number
          deleted_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          menu_sort_order?: number | null
          name?: string
          selling_price?: number
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recipes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      shifts: {
        Row: {
          cash_variance: number | null
          cashier_id: string
          closed_at: string | null
          declared_cash: number | null
          expected_cash: number | null
          id: string
          location_id: string
          notes: string | null
          opened_at: string
          opening_float: number
          status: Database["public"]["Enums"]["shift_status"]
        }
        Insert: {
          cash_variance?: number | null
          cashier_id: string
          closed_at?: string | null
          declared_cash?: number | null
          expected_cash?: number | null
          id?: string
          location_id: string
          notes?: string | null
          opened_at?: string
          opening_float?: number
          status?: Database["public"]["Enums"]["shift_status"]
        }
        Update: {
          cash_variance?: number | null
          cashier_id?: string
          closed_at?: string | null
          declared_cash?: number | null
          expected_cash?: number | null
          id?: string
          location_id?: string
          notes?: string | null
          opened_at?: string
          opening_float?: number
          status?: Database["public"]["Enums"]["shift_status"]
        }
        Relationships: [
          {
            foreignKeyName: "shifts_cashier_id_fkey"
            columns: ["cashier_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_count_lines: {
        Row: {
          counted_quantity: number
          id: string
          notes: string | null
          raw_material_id: string | null
          stock_count_id: string
          system_quantity: number
          variance: number | null
        }
        Insert: {
          counted_quantity: number
          id?: string
          notes?: string | null
          raw_material_id?: string | null
          stock_count_id: string
          system_quantity: number
          variance?: number | null
        }
        Update: {
          counted_quantity?: number
          id?: string
          notes?: string | null
          raw_material_id?: string | null
          stock_count_id?: string
          system_quantity?: number
          variance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_count_lines_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_lines_stock_count_id_fkey"
            columns: ["stock_count_id"]
            isOneToOne: false
            referencedRelation: "stock_counts"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_counts: {
        Row: {
          finalized_at: string | null
          id: string
          location_id: string
          performed_by: string | null
          started_at: string | null
          status: string
        }
        Insert: {
          finalized_at?: string | null
          id?: string
          location_id: string
          performed_by?: string | null
          started_at?: string | null
          status: string
        }
        Update: {
          finalized_at?: string | null
          id?: string
          location_id?: string
          performed_by?: string | null
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_counts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string | null
          id: string
          location_id: string
          movement_type: Database["public"]["Enums"]["stock_movement_type"]
          performed_by: string | null
          quantity_change: number
          raw_material_id: string
          ref_id: string | null
          ref_table: string | null
          stock_after: number
          stock_before: number
          unit_cost: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          location_id: string
          movement_type: Database["public"]["Enums"]["stock_movement_type"]
          performed_by?: string | null
          quantity_change: number
          raw_material_id: string
          ref_id?: string | null
          ref_table?: string | null
          stock_after: number
          stock_before: number
          unit_cost?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          location_id?: string
          movement_type?: Database["public"]["Enums"]["stock_movement_type"]
          performed_by?: string | null
          quantity_change?: number
          raw_material_id?: string
          ref_id?: string | null
          ref_table?: string | null
          stock_after?: number
          stock_before?: number
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          contact_name: string | null
          created_at: string | null
          deleted_at: string | null
          email: string | null
          id: string
          name: string
          notes: string | null
          payment_terms_days: number | null
          phone: string | null
          tenant_id: string
          updated_at: string | null
        }
        Insert: {
          contact_name?: string | null
          created_at?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          payment_terms_days?: number | null
          phone?: string | null
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          contact_name?: string | null
          created_at?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          payment_terms_days?: number | null
          phone?: string | null
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tables: {
        Row: {
          area: string | null
          id: string
          is_active: boolean
          label: string
          location_id: string
          seats: number | null
        }
        Insert: {
          area?: string | null
          id?: string
          is_active?: boolean
          label: string
          location_id: string
          seats?: number | null
        }
        Update: {
          area?: string | null
          id?: string
          is_active?: boolean
          label?: string
          location_id?: string
          seats?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tables_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string | null
          currency: string
          default_locale: string
          id: string
          legal_name: string | null
          name: string
          owner_email: string | null
          tin: string | null
          vat_rate: number
        }
        Insert: {
          created_at?: string | null
          currency?: string
          default_locale?: string
          id?: string
          legal_name?: string | null
          name: string
          owner_email?: string | null
          tin?: string | null
          vat_rate?: number
        }
        Update: {
          created_at?: string | null
          currency?: string
          default_locale?: string
          id?: string
          legal_name?: string | null
          name?: string
          owner_email?: string | null
          tin?: string | null
          vat_rate?: number
        }
        Relationships: []
      }
      user_locations: {
        Row: {
          location_id: string
          user_id: string
        }
        Insert: {
          location_id: string
          user_id: string
        }
        Update: {
          location_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      waiters: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          full_name: string
          id: string
          location_id: string
          phone_number: string | null
          status: Database["public"]["Enums"]["waiter_status"]
          tenant_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          full_name: string
          id?: string
          location_id: string
          phone_number?: string | null
          status?: Database["public"]["Enums"]["waiter_status"]
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          full_name?: string
          id?: string
          location_id?: string
          phone_number?: string | null
          status?: Database["public"]["Enums"]["waiter_status"]
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waiters_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waiters_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      wastage_records: {
        Row: {
          created_at: string | null
          estimated_cost: number
          id: string
          location_id: string
          notes: string | null
          occurred_on: string
          quantity: number
          raw_material_id: string
          reason: Database["public"]["Enums"]["wastage_reason"]
          reason_detail: string | null
          recorded_by: string | null
          tenant_id: string
          unit: Database["public"]["Enums"]["unit_kind"]
        }
        Insert: {
          created_at?: string | null
          estimated_cost: number
          id?: string
          location_id: string
          notes?: string | null
          occurred_on?: string
          quantity: number
          raw_material_id: string
          reason: Database["public"]["Enums"]["wastage_reason"]
          reason_detail?: string | null
          recorded_by?: string | null
          tenant_id: string
          unit: Database["public"]["Enums"]["unit_kind"]
        }
        Update: {
          created_at?: string | null
          estimated_cost?: number
          id?: string
          location_id?: string
          notes?: string | null
          occurred_on?: string
          quantity?: number
          raw_material_id?: string
          reason?: Database["public"]["Enums"]["wastage_reason"]
          reason_detail?: string | null
          recorded_by?: string | null
          tenant_id?: string
          unit?: Database["public"]["Enums"]["unit_kind"]
        }
        Relationships: [
          {
            foreignKeyName: "wastage_records_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_raw_material_id_fkey"
            columns: ["raw_material_id"]
            isOneToOne: false
            referencedRelation: "raw_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auth_has_location: { Args: { p_location: string }; Returns: boolean }
      auth_is_manager_or_owner: { Args: never; Returns: boolean }
      auth_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      auth_tenant: { Args: never; Returns: string }
      change_own_pin: {
        Args: { p_new_pin: string; p_old_pin: string }
        Returns: undefined
      }
      claim_ownership: {
        Args: { p_full_name: string; p_phone?: string }
        Returns: string
      }
      hash_pin: { Args: { p_pin: string }; Returns: string }
      owner_exists: { Args: never; Returns: boolean }
      provision_staff: {
        Args: {
          p_full_name: string
          p_location_ids: string[]
          p_phone: string
          p_pin: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      validate_pin: { Args: { p_pin: string }; Returns: undefined }
      verify_own_pin: { Args: { p_pin: string }; Returns: boolean }
      verify_staff_pin: {
        Args: { p_phone: string; p_pin: string }
        Returns: Json
      }
    }
    Enums: {
      finance_record_type:
        | "order_revenue"
        | "wastage"
        | "allowance"
        | "expense"
        | "refund"
      meal_type: "breakfast" | "lunch" | "dinner" | "snack"
      order_status:
        | "open"
        | "kitchen_sent"
        | "closed"
        | "paid"
        | "cancelled"
        | "refunded"
      payment_method:
        | "cash"
        | "telebirr"
        | "cbe"
        | "awash"
        | "dashen"
        | "other_bank"
      po_status:
        | "draft"
        | "sent"
        | "partially_received"
        | "received"
        | "cancelled"
      shift_status: "open" | "closed"
      staff_status: "active" | "inactive"
      stock_movement_type:
        | "purchase_in"
        | "order_deduction"
        | "wastage"
        | "allowance"
        | "count_adjustment"
        | "transfer_in"
        | "transfer_out"
        | "return_in"
      unit_kind: "gram" | "kg" | "quintal" | "liter" | "ml" | "piece" | "box"
      user_role: "owner" | "manager" | "cashier"
      waiter_status: "active" | "sick_leave" | "rest_day" | "resigned"
      wastage_reason:
        | "expired"
        | "spoiled"
        | "damaged"
        | "overcooked"
        | "contaminated"
        | "other"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  storage: {
    Tables: {
      buckets: {
        Row: {
          allowed_mime_types: string[] | null
          avif_autodetection: boolean | null
          created_at: string | null
          file_size_limit: number | null
          id: string
          name: string
          owner: string | null
          owner_id: string | null
          public: boolean | null
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string | null
        }
        Insert: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id: string
          name: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string | null
        }
        Update: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id?: string
          name?: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string | null
        }
        Relationships: []
      }
      buckets_analytics: {
        Row: {
          created_at: string
          deleted_at: string | null
          format: string
          id: string
          name: string
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          format?: string
          id?: string
          name: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          format?: string
          id?: string
          name?: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Relationships: []
      }
      buckets_vectors: {
        Row: {
          created_at: string
          id: string
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          id: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Relationships: []
      }
      migrations: {
        Row: {
          executed_at: string | null
          hash: string
          id: number
          name: string
        }
        Insert: {
          executed_at?: string | null
          hash: string
          id: number
          name: string
        }
        Update: {
          executed_at?: string | null
          hash?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      objects: {
        Row: {
          bucket_id: string | null
          created_at: string | null
          id: string
          last_accessed_at: string | null
          metadata: Json | null
          name: string | null
          owner: string | null
          owner_id: string | null
          path_tokens: string[] | null
          updated_at: string | null
          user_metadata: Json | null
          version: string | null
        }
        Insert: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Update: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "objects_bucketId_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads: {
        Row: {
          bucket_id: string
          created_at: string
          id: string
          in_progress_size: number
          key: string
          metadata: Json | null
          owner_id: string | null
          upload_signature: string
          user_metadata: Json | null
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          id: string
          in_progress_size?: number
          key: string
          metadata?: Json | null
          owner_id?: string | null
          upload_signature: string
          user_metadata?: Json | null
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          id?: string
          in_progress_size?: number
          key?: string
          metadata?: Json | null
          owner_id?: string | null
          upload_signature?: string
          user_metadata?: Json | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads_parts: {
        Row: {
          bucket_id: string
          created_at: string
          etag: string
          id: string
          key: string
          owner_id: string | null
          part_number: number
          size: number
          upload_id: string
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          etag: string
          id?: string
          key: string
          owner_id?: string | null
          part_number: number
          size?: number
          upload_id: string
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          etag?: string
          id?: string
          key?: string
          owner_id?: string | null
          part_number?: number
          size?: number
          upload_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_parts_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "s3_multipart_uploads_parts_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "s3_multipart_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      vector_indexes: {
        Row: {
          bucket_id: string
          created_at: string
          data_type: string
          dimension: number
          distance_metric: string
          id: string
          metadata_configuration: Json | null
          name: string
          updated_at: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          data_type: string
          dimension: number
          distance_metric: string
          id?: string
          metadata_configuration?: Json | null
          name: string
          updated_at?: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          data_type?: string
          dimension?: number
          distance_metric?: string
          id?: string
          metadata_configuration?: Json | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vector_indexes_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets_vectors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      allow_any_operation: {
        Args: { expected_operations: string[] }
        Returns: boolean
      }
      allow_only_operation: {
        Args: { expected_operation: string }
        Returns: boolean
      }
      can_insert_object: {
        Args: { bucketid: string; metadata: Json; name: string; owner: string }
        Returns: undefined
      }
      extension: { Args: { name: string }; Returns: string }
      filename: { Args: { name: string }; Returns: string }
      foldername: { Args: { name: string }; Returns: string[] }
      get_common_prefix: {
        Args: { p_delimiter: string; p_key: string; p_prefix: string }
        Returns: string
      }
      get_size_by_bucket: {
        Args: never
        Returns: {
          bucket_id: string
          size: number
        }[]
      }
      list_multipart_uploads_with_delimiter: {
        Args: {
          bucket_id: string
          delimiter_param: string
          max_keys?: number
          next_key_token?: string
          next_upload_token?: string
          prefix_param: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
        }[]
      }
      list_objects_with_delimiter: {
        Args: {
          _bucket_id: string
          delimiter_param: string
          max_keys?: number
          next_token?: string
          prefix_param: string
          sort_order?: string
          start_after?: string
        }
        Returns: {
          created_at: string
          id: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      operation: { Args: never; Returns: string }
      search: {
        Args: {
          bucketname: string
          levels?: number
          limits?: number
          offsets?: number
          prefix: string
          search?: string
          sortcolumn?: string
          sortorder?: string
        }
        Returns: {
          created_at: string
          id: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      search_by_timestamp: {
        Args: {
          p_bucket_id: string
          p_level: number
          p_limit: number
          p_prefix: string
          p_sort_column: string
          p_sort_column_after: string
          p_sort_order: string
          p_start_after: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      search_v2: {
        Args: {
          bucket_name: string
          levels?: number
          limits?: number
          prefix: string
          sort_column?: string
          sort_column_after?: string
          sort_order?: string
          start_after?: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
    }
    Enums: {
      buckettype: "STANDARD" | "ANALYTICS" | "VECTOR"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      finance_record_type: [
        "order_revenue",
        "wastage",
        "allowance",
        "expense",
        "refund",
      ],
      meal_type: ["breakfast", "lunch", "dinner", "snack"],
      order_status: [
        "open",
        "kitchen_sent",
        "closed",
        "paid",
        "cancelled",
        "refunded",
      ],
      payment_method: [
        "cash",
        "telebirr",
        "cbe",
        "awash",
        "dashen",
        "other_bank",
      ],
      po_status: [
        "draft",
        "sent",
        "partially_received",
        "received",
        "cancelled",
      ],
      shift_status: ["open", "closed"],
      staff_status: ["active", "inactive"],
      stock_movement_type: [
        "purchase_in",
        "order_deduction",
        "wastage",
        "allowance",
        "count_adjustment",
        "transfer_in",
        "transfer_out",
        "return_in",
      ],
      unit_kind: ["gram", "kg", "quintal", "liter", "ml", "piece", "box"],
      user_role: ["owner", "manager", "cashier"],
      waiter_status: ["active", "sick_leave", "rest_day", "resigned"],
      wastage_reason: [
        "expired",
        "spoiled",
        "damaged",
        "overcooked",
        "contaminated",
        "other",
      ],
    },
  },
  storage: {
    Enums: {
      buckettype: ["STANDARD", "ANALYTICS", "VECTOR"],
    },
  },
} as const
