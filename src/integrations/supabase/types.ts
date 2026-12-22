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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          clinic_id: string
          created_at: string
          id: string
          record_id: string
          table_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          clinic_id: string
          created_at?: string
          id?: string
          record_id: string
          table_name: string
          user_id?: string | null
        }
        Update: {
          action?: string
          clinic_id?: string
          created_at?: string
          id?: string
          record_id?: string
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      clinic_invites: {
        Row: {
          clinic_id: string
          created_at: string
          email: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          email: string
          id?: string
          role?: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          email?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_invites_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_members: {
        Row: {
          clinic_id: string
          created_at: string
          email: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          email?: string
          id?: string
          role?: string
          user_id: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          email?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_members_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      clinics: {
        Row: {
          address: string
          cep: string
          city: string
          clinic_name: string
          created_at: string
          crm: string
          crm_uf: string
          doctor_name: string
          email: string
          id: string
          phone: string
          rqe: string
          specialty: string
          uf: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          cep?: string
          city?: string
          clinic_name?: string
          created_at?: string
          crm?: string
          crm_uf?: string
          doctor_name?: string
          email?: string
          id?: string
          phone?: string
          rqe?: string
          specialty?: string
          uf?: string
          updated_at?: string
        }
        Update: {
          address?: string
          cep?: string
          city?: string
          clinic_name?: string
          created_at?: string
          crm?: string
          crm_uf?: string
          doctor_name?: string
          email?: string
          id?: string
          phone?: string
          rqe?: string
          specialty?: string
          uf?: string
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          clinic_id: string
          content: NonNullable<Json>
          created_at: string
          created_by: string
          id: string
          issued_on: string
          kind: string
          patient_id: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          content: NonNullable<Json>
          created_at?: string
          created_by?: string
          id?: string
          issued_on?: string
          kind: string
          patient_id: string
          summary?: string
        }
        Update: {
          clinic_id?: string
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string
          id?: string
          issued_on?: string
          kind?: string
          patient_id?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          address: string
          birth_date: string | null
          clinic_id: string
          cpf: string
          created_at: string
          guardian_document: string
          guardian_name: string
          id: string
          name: string
          notes: string
          phone: string
          sex: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          birth_date?: string | null
          clinic_id: string
          cpf?: string
          created_at?: string
          guardian_document?: string
          guardian_name?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          sex?: string
          updated_at?: string
        }
        Update: {
          address?: string
          birth_date?: string | null
          clinic_id?: string
          cpf?: string
          created_at?: string
          guardian_document?: string
          guardian_name?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          sex?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_items: {
        Row: {
          clinic_id: string
          created_at: string
          data: NonNullable<Json>
          id: string
          kind: string
          label: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind: string
          label: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
          label?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_items_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      templates: {
        Row: {
          clinic_id: string
          content: NonNullable<Json>
          created_at: string
          id: string
          kind: string
          name: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          content: NonNullable<Json>
          created_at?: string
          id?: string
          kind: string
          name: string
        }
        Update: {
          clinic_id?: string
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          kind?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "templates_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invite: { Args: { p_invite_id: string }; Returns: string }
      ensure_clinic: { Args: Record<PropertyKey, never>; Returns: string }
      pending_invites: {
        Args: Record<PropertyKey, never>
        Returns: {
          clinic_name: string
          doctor_name: string
          invite_id: string
        }[]
      }
      user_clinic_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      user_owned_clinic_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
