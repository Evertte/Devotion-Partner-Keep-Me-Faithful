export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      devotion_days: {
        Row: {
          closed_at: string | null
          closes_at: string
          local_day: string
          opens_at: string
          session_id: string | null
          user_id: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closes_at: string
          local_day: string
          opens_at: string
          session_id?: string | null
          user_id: string
          zone: string
        }
        Update: {
          closed_at?: string | null
          closes_at?: string
          local_day?: string
          opens_at?: string
          session_id?: string | null
          user_id?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: 'devotion_days_session_id_fkey'
            columns: ['session_id']
            referencedRelation: 'sessions'
            referencedColumns: ['id']
          },
        ]
      }
      devotion_settings: {
        Row: {
          created_at: string
          local_time: string
          minutes: number | null
          plan_id: string | null
          suppress_silent: boolean
          updated_at: string
          user_id: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          local_time: string
          minutes?: number | null
          plan_id?: string | null
          suppress_silent?: boolean
          updated_at?: string
          user_id: string
          zone: string
        }
        Update: {
          created_at?: string
          local_time?: string
          minutes?: number | null
          plan_id?: string | null
          suppress_silent?: boolean
          updated_at?: string
          user_id?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: 'devotion_settings_plan_id_fkey'
            columns: ['plan_id']
            referencedRelation: 'plans'
            referencedColumns: ['id']
          },
        ]
      }
      plan_days: {
        Row: {
          id: string
          minutes: number
          ordinal: number
          passage: string
          plan_id: string
          prayer_points: string[]
          prompt: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          minutes: number
          ordinal: number
          passage: string
          plan_id: string
          prayer_points: string[]
          prompt: string
        }
        Update: {
          id?: string
          minutes?: number
          ordinal?: number
          passage?: string
          plan_id?: string
          prayer_points?: string[]
          prompt?: string
        }
        Relationships: [
          {
            foreignKeyName: 'plan_days_plan_id_fkey'
            columns: ['plan_id']
            referencedRelation: 'plans'
            referencedColumns: ['id']
          },
        ]
      }
      plans: {
        Row: {
          church_id: string | null
          id: string
          published: boolean
          starts_on: string
          title: string
        }
        ComputedFields: never
        Insert: {
          church_id?: string | null
          id?: string
          published?: boolean
          starts_on: string
          title: string
        }
        Update: {
          church_id?: string | null
          id?: string
          published?: boolean
          starts_on?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          intent: string | null
          intent_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          intent?: string | null
          intent_at?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          intent?: string | null
          intent_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      reflections: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          session_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'reflections_session_id_fkey'
            columns: ['session_id']
            referencedRelation: 'sessions'
            referencedColumns: ['id']
          },
        ]
      }
      sessions: {
        Row: {
          active_s: number
          finished_at: string | null
          id: string
          last_tick: string | null
          passage: string
          plan_day_id: string | null
          request_id: string
          started_at: string
          state: string
          target_s: number
          tick_seq: number
          translation: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_s?: number
          finished_at?: string | null
          id?: string
          last_tick?: string | null
          passage: string
          plan_day_id?: string | null
          request_id: string
          started_at?: string
          state?: string
          target_s: number
          tick_seq?: number
          translation: string
          user_id: string
        }
        Update: {
          active_s?: number
          finished_at?: string | null
          id?: string
          last_tick?: string | null
          passage?: string
          plan_day_id?: string | null
          request_id?: string
          started_at?: string
          state?: string
          target_s?: number
          tick_seq?: number
          translation?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'sessions_plan_day_id_fkey'
            columns: ['plan_day_id']
            referencedRelation: 'plan_days'
            referencedColumns: ['id']
          },
        ]
      }
      streaks: {
        Row: {
          consecutive_misses: number
          current_days: number
          last_complete: string | null
          through_day: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_misses?: number
          current_days?: number
          last_complete?: string | null
          through_day?: string | null
          user_id: string
        }
        Update: {
          consecutive_misses?: number
          current_days?: number
          last_complete?: string | null
          through_day?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_devotion: {
        Args: {
          p_action: string
          p_elapsed_s: number
          p_last_tick?: string
          p_session_id: string
          p_tick_seq: number
        }
        Returns: {
          active_s: number
          finished_at: string | null
          id: string
          last_tick: string | null
          passage: string
          plan_day_id: string | null
          request_id: string
          started_at: string
          state: string
          target_s: number
          tick_seq: number
          translation: string
          user_id: string
        }
        SetofOptions: {
          from: '*'
          to: 'sessions'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      save_devotion_settings: {
        Args: {
          p_local_time: string
          p_minutes?: number
          p_plan_id?: string
          p_zone: string
        }
        Returns: {
          created_at: string
          local_time: string
          minutes: number | null
          plan_id: string | null
          suppress_silent: boolean
          updated_at: string
          user_id: string
          zone: string
        }
        SetofOptions: {
          from: '*'
          to: 'devotion_settings'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      save_reflection: {
        Args: { p_body: string; p_session_id: string }
        Returns: boolean
      }
      start_devotion: {
        Args: { p_passage: string; p_request_id: string; p_translation: string }
        Returns: {
          active_s: number
          finished_at: string | null
          id: string
          last_tick: string | null
          passage: string
          plan_day_id: string | null
          request_id: string
          started_at: string
          state: string
          target_s: number
          tick_seq: number
          translation: string
          user_id: string
        }
        SetofOptions: {
          from: '*'
          to: 'sessions'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      suppress_silent_suggestion: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          local_time: string
          minutes: number | null
          plan_id: string | null
          suppress_silent: boolean
          updated_at: string
          user_id: string
          zone: string
        }
        SetofOptions: {
          from: '*'
          to: 'devotion_settings'
          isOneToOne: true
          isSetofReturn: false
        }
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
