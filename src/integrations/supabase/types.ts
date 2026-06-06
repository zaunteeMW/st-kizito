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
      activity_log: {
        Row: {
          created_at: string
          date: string
          id: string
          student_name: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          student_name: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          student_name?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          author: string
          content: string
          created_at: string
          date: string
          id: string
          priority: string
          title: string
          updated_at: string
        }
        Insert: {
          author: string
          content: string
          created_at?: string
          date?: string
          id?: string
          priority?: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          content?: string
          created_at?: string
          date?: string
          id?: string
          priority?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          author: string | null
          available: boolean
          category: string | null
          cover: string | null
          created_at: string
          file_url: string | null
          form: string | null
          id: string
          title: string
          updated_at: string
        }
        Insert: {
          author?: string | null
          available?: boolean
          category?: string | null
          cover?: string | null
          created_at?: string
          file_url?: string | null
          form?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          available?: boolean
          category?: string | null
          cover?: string | null
          created_at?: string
          file_url?: string | null
          form?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      discussion_groups: {
        Row: {
          color: string | null
          created_at: string
          created_by: string | null
          description: string | null
          form: string
          id: string
          members: number
          name: string
          posts: number
          updated_at: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          form?: string
          id?: string
          members?: number
          name: string
          posts?: number
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          form?: string
          id?: string
          members?: number
          name?: string
          posts?: number
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          conversion_status: string
          created_at: string
          error_message: string | null
          file_type: string
          id: string
          original_file_url: string
          original_name: string
          owner_id: string | null
          processed_file_url: string | null
          updated_at: string
        }
        Insert: {
          conversion_status?: string
          created_at?: string
          error_message?: string | null
          file_type: string
          id?: string
          original_file_url: string
          original_name: string
          owner_id?: string | null
          processed_file_url?: string | null
          updated_at?: string
        }
        Update: {
          conversion_status?: string
          created_at?: string
          error_message?: string | null
          file_type?: string
          id?: string
          original_file_url?: string
          original_name?: string
          owner_id?: string | null
          processed_file_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      group_posts: {
        Row: {
          author: string
          content: string
          created_at: string
          group_id: string
          id: string
        }
        Insert: {
          author: string
          content: string
          created_at?: string
          group_id: string
          id?: string
        }
        Update: {
          author?: string
          content?: string
          created_at?: string
          group_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_posts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "discussion_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      online_class_notifications: {
        Row: {
          created_at: string
          created_by: string | null
          form: string | null
          id: string
          room_slug: string
          scheduled_at: string
          subject: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          form?: string | null
          id?: string
          room_slug: string
          scheduled_at: string
          subject?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          form?: string | null
          id?: string
          room_slug?: string
          scheduled_at?: string
          subject?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      past_papers: {
        Row: {
          created_at: string
          file_url: string | null
          form: string | null
          id: string
          subject: string
          term: string | null
          updated_at: string
          year: number
        }
        Insert: {
          created_at?: string
          file_url?: string | null
          form?: string | null
          id?: string
          subject: string
          term?: string | null
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          file_url?: string | null
          form?: string | null
          id?: string
          subject?: string
          term?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      students: {
        Row: {
          created_at: string
          dob: string
          form: string | null
          id: string
          name: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          dob: string
          form?: string | null
          id?: string
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dob?: string
          form?: string | null
          id?: string
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_responses: {
        Row: {
          author: string
          author_role: string
          created_at: string
          id: string
          message: string
          ticket_id: string
        }
        Insert: {
          author: string
          author_role: string
          created_at?: string
          id?: string
          message: string
          ticket_id: string
        }
        Update: {
          author?: string
          author_role?: string
          created_at?: string
          id?: string
          message?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_responses_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          attachment_name: string | null
          attachment_url: string | null
          category: string
          created_at: string
          description: string
          id: string
          priority: string
          status: string
          subject: string
          submitter_class: string | null
          submitter_id: string
          submitter_name: string
          submitter_role: string
          ticket_number: string
          updated_at: string
        }
        Insert: {
          attachment_name?: string | null
          attachment_url?: string | null
          category: string
          created_at?: string
          description: string
          id?: string
          priority?: string
          status?: string
          subject: string
          submitter_class?: string | null
          submitter_id: string
          submitter_name: string
          submitter_role: string
          ticket_number?: string
          updated_at?: string
        }
        Update: {
          attachment_name?: string | null
          attachment_url?: string | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          priority?: string
          status?: string
          subject?: string
          submitter_class?: string | null
          submitter_id?: string
          submitter_name?: string
          submitter_role?: string
          ticket_number?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
