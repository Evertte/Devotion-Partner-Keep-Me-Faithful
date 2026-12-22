export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      chats: {
        Row: {
          group_id: string | null
          id: string
          pair_id: string | null
        }
        ComputedFields: never
        Insert: {
          group_id?: string | null
          id?: string
          pair_id?: string | null
        }
        Update: {
          group_id?: string | null
          id?: string
          pair_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'chats_group_id_fkey'
            columns: ['group_id']
            referencedRelation: 'groups'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'chats_pair_id_fkey'
            columns: ['pair_id']
            referencedRelation: 'pairs'
            referencedColumns: ['id']
          },
        ]
      }
      devices: {
        Row: {
          disabled_at: string | null
          id: string
          refreshed_at: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          disabled_at?: string | null
          id?: string
          refreshed_at?: string
          token: string
          user_id: string
        }
        Update: {
          disabled_at?: string | null
          id?: string
          refreshed_at?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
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
          solo_prompt_at: string | null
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
          solo_prompt_at?: string | null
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
          solo_prompt_at?: string | null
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
      grace_rules: {
        Row: {
          accepted_by: string | null
          days: number
          effective_at: string | null
          ends_at: string | null
          group_id: string | null
          id: string
          pair_id: string | null
          proposer_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_by?: string | null
          days: number
          effective_at?: string | null
          ends_at?: string | null
          group_id?: string | null
          id?: string
          pair_id?: string | null
          proposer_id: string
        }
        Update: {
          accepted_by?: string | null
          days?: number
          effective_at?: string | null
          ends_at?: string | null
          group_id?: string | null
          id?: string
          pair_id?: string | null
          proposer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'grace_rules_group_id_fkey'
            columns: ['group_id']
            referencedRelation: 'groups'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'grace_rules_pair_id_fkey'
            columns: ['pair_id']
            referencedRelation: 'pairs'
            referencedColumns: ['id']
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          left_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          left_at?: string | null
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          left_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'group_members_group_id_fkey'
            columns: ['group_id']
            referencedRelation: 'groups'
            referencedColumns: ['id']
          },
        ]
      }
      groups: {
        Row: {
          admin_id: string
          church_id: string | null
          created_at: string
          id: string
          mode: string
          name: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          church_id?: string | null
          created_at?: string
          id?: string
          mode: string
          name: string
          request_id: string
        }
        Update: {
          admin_id?: string
          church_id?: string | null
          created_at?: string
          id?: string
          mode?: string
          name?: string
          request_id?: string
        }
        Relationships: []
      }
      invites: {
        Row: {
          created_at: string
          expires_at: string
          group_id: string | null
          id: string
          issuer_id: string
          revoked_at: string | null
          token_digest: string
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          group_id?: string | null
          id?: string
          issuer_id: string
          revoked_at?: string | null
          token_digest: string
          used_by?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          group_id?: string | null
          id?: string
          issuer_id?: string
          revoked_at?: string | null
          token_digest?: string
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'invites_group_id_fkey'
            columns: ['group_id']
            referencedRelation: 'groups'
            referencedColumns: ['id']
          },
        ]
      }
      messages: {
        Row: {
          author_id: string
          body: string | null
          chat_id: string
          created_at: string
          id: string
          reflection_id: string | null
          reply_to: string | null
          request_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body?: string | null
          chat_id: string
          created_at?: string
          id?: string
          reflection_id?: string | null
          reply_to?: string | null
          request_id: string
        }
        Update: {
          author_id?: string
          body?: string | null
          chat_id?: string
          created_at?: string
          id?: string
          reflection_id?: string | null
          reply_to?: string | null
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'messages_chat_id_fkey'
            columns: ['chat_id']
            referencedRelation: 'chats'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'messages_reflection_id_chat_id_author_id_fkey'
            columns: ['reflection_id', 'chat_id', 'author_id']
            referencedRelation: 'reflections'
            referencedColumns: ['id', 'chat_id', 'author_id']
          },
          {
            foreignKeyName: 'messages_reply_to_chat_id_fkey'
            columns: ['reply_to', 'chat_id']
            referencedRelation: 'messages'
            referencedColumns: ['id', 'chat_id']
          },
        ]
      }
      notification_jobs: {
        Row: {
          attempts: number
          created_at: string
          device_id: string
          due_at: string
          event_key: string
          id: string
          lease_id: string | null
          missed_day: string | null
          nudge_id: string | null
          recipient_id: string
          rule_id: string | null
          state: string
          subject_id: string | null
          ticket: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          device_id: string
          due_at?: string
          event_key: string
          id?: string
          lease_id?: string | null
          missed_day?: string | null
          nudge_id?: string | null
          recipient_id: string
          rule_id?: string | null
          state?: string
          subject_id?: string | null
          ticket?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          device_id?: string
          due_at?: string
          event_key?: string
          id?: string
          lease_id?: string | null
          missed_day?: string | null
          nudge_id?: string | null
          recipient_id?: string
          rule_id?: string | null
          state?: string
          subject_id?: string | null
          ticket?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'notification_jobs_device_id_fkey'
            columns: ['device_id']
            referencedRelation: 'devices'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'notification_jobs_nudge_id_fkey'
            columns: ['nudge_id']
            referencedRelation: 'nudges'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'notification_jobs_rule_id_fkey'
            columns: ['rule_id']
            referencedRelation: 'grace_rules'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'notification_jobs_subject_id_missed_day_fkey'
            columns: ['subject_id', 'missed_day']
            referencedRelation: 'devotion_days'
            referencedColumns: ['user_id', 'local_day']
          },
        ]
      }
      nudges: {
        Row: {
          chat_id: string
          created_at: string
          id: string
          kind: string
          recipient_id: string
          request_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string
          id?: string
          kind: string
          recipient_id: string
          request_id: string
          sender_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          id?: string
          kind?: string
          recipient_id?: string
          request_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'nudges_chat_id_fkey'
            columns: ['chat_id']
            referencedRelation: 'chats'
            referencedColumns: ['id']
          },
        ]
      }
      pair_members: {
        Row: {
          confirmed_at: string | null
          is_third: boolean
          pair_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          is_third?: boolean
          pair_id: string
          user_id: string
        }
        Update: {
          confirmed_at?: string | null
          is_third?: boolean
          pair_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'pair_members_pair_id_fkey'
            columns: ['pair_id']
            referencedRelation: 'pairs'
            referencedColumns: ['id']
          },
        ]
      }
      pairs: {
        Row: {
          created_at: string
          ended_at: string | null
          group_id: string | null
          id: string
          started_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          group_id?: string | null
          id?: string
          started_at?: string | null
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          group_id?: string | null
          id?: string
          started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'pairs_group_id_fkey'
            columns: ['group_id']
            referencedRelation: 'groups'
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
      reactions: {
        Row: {
          created_at: string
          emoji: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          message_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          emoji?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'reactions_message_id_fkey'
            columns: ['message_id']
            referencedRelation: 'messages'
            referencedColumns: ['id']
          },
        ]
      }
      reflections: {
        Row: {
          author_id: string
          body: string
          chat_id: string | null
          created_at: string
          id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          chat_id?: string | null
          created_at?: string
          id?: string
          session_id: string
        }
        Update: {
          author_id?: string
          body?: string
          chat_id?: string | null
          created_at?: string
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'reflections_chat_id_fkey'
            columns: ['chat_id']
            referencedRelation: 'chats'
            referencedColumns: ['id']
          },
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
      accept_grace: { Args: { p_rule_id: string }; Returns: undefined }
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
      chat_history: {
        Args: {
          p_before_id?: string
          p_before_time?: string
          p_chat_id: string
        }
        Returns: {
          author_id: string
          body: string
          created_at: string
          display_name: string
          id: string
          passage: string
          reply_name: string
          reply_to: string
          request_id: string
        }[]
      }
      check_invite: {
        Args: { p_accept: boolean; p_token: string }
        Returns: {
          context_id: string
          kind: string
          status: string
        }[]
      }
      claim_notification: {
        Args: Record<PropertyKey, never>
        Returns: {
          event_id: string
          kind: string
          lease_id: string
          ticket: string
          token: string
        }[]
      }
      confirm_match: { Args: { p_pair_id: string }; Returns: boolean }
      create_group: {
        Args: {
          p_days: number
          p_mode: string
          p_name: string
          p_request_id: string
        }
        Returns: string
      }
      disable_device: { Args: { p_device_id: string }; Returns: undefined }
      friend_progress: {
        Args: { p_chat_id: string; p_user_id: string }
        Returns: {
          current_days: number
          display_name: string
          missed_days: string[]
        }[]
      }
      issue_invite: {
        Args: { p_group_id?: string }
        Returns: {
          expires_at: string
          token: string
        }[]
      }
      leave_group: {
        Args: { p_group_id: string; p_membership_id: string }
        Returns: undefined
      }
      match_options: {
        Args: { p_group_id: string }
        Returns: {
          user_id: string
        }[]
      }
      notification_outcome: {
        Args: {
          p_event_id: string
          p_lease_id: string
          p_result: string
          p_ticket?: string
        }
        Returns: boolean
      }
      pending_match: {
        Args: { p_group_id: string }
        Returns: {
          confirmed: boolean
          pair_id: string
          user_id: string
        }[]
      }
      post_reflection: {
        Args: {
          p_audience: string[]
          p_body: string
          p_chat_id: string
          p_request_id: string
          p_session_id: string
        }
        Returns: string
      }
      propose_grace: {
        Args: { p_days: number; p_pair_id: string; p_previous_id?: string }
        Returns: string
      }
      propose_match: {
        Args: { p_group_id: string; p_partners: string[] }
        Returns: string
      }
      reflection_status: {
        Args: { p_session_id: string }
        Returns: {
          chat_id: string
          status: string
        }[]
      }
      register_device: {
        Args: { p_previous_id?: string; p_token: string }
        Returns: string
      }
      resolve_notification: {
        Args: { p_event_id: string }
        Returns: {
          chat_id: string
          kind: string
          user_id: string
        }[]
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
          solo_prompt_at: string | null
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
      send_message: {
        Args: {
          p_body: string
          p_chat_id: string
          p_reply_to?: string
          p_request_id: string
        }
        Returns: string
      }
      send_nudge: {
        Args: {
          p_chat_id: string
          p_kind: string
          p_recipient_id: string
          p_request_id: string
        }
        Returns: string
      }
      set_group_grace: {
        Args: { p_days: number; p_group_id: string }
        Returns: undefined
      }
      set_matching: {
        Args: { p_group_id: string; p_mode: string }
        Returns: undefined
      }
      solo_prompt: { Args: { p_shown: boolean }; Returns: boolean }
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
          solo_prompt_at: string | null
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
