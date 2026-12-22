export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      app_admin: {
        Row: {
          singleton: boolean;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          singleton?: boolean;
          user_id: string;
        };
        Update: {
          singleton?: boolean;
          user_id?: string;
        };
        Relationships: [];
      };
      game_players: {
        Row: {
          game_id: string;
          name_snapshot: string;
          player_id: string;
          seat: number;
        };
        ComputedFields: never;
        Insert: {
          game_id: string;
          name_snapshot: string;
          player_id: string;
          seat: number;
        };
        Update: {
          game_id?: string;
          name_snapshot?: string;
          player_id?: string;
          seat?: number;
        };
        Relationships: [
          {
            foreignKeyName: "game_players_game_id_fkey";
            columns: ["game_id"];
            isOneToOne: false;
            referencedRelation: "games";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "game_players_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
      games: {
        Row: {
          completed_at: string | null;
          create_request_id: string;
          created_at: string;
          created_txid: number;
          id: string;
          last_request_id: string | null;
          name: string;
          revision: number;
          status: string;
          target_score: number;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          create_request_id: string;
          created_at?: string;
          created_txid?: number;
          id?: string;
          last_request_id?: string | null;
          name?: string;
          revision?: number;
          status?: string;
          target_score?: number;
        };
        Update: {
          completed_at?: string | null;
          create_request_id?: string;
          created_at?: string;
          created_txid?: number;
          id?: string;
          last_request_id?: string | null;
          name?: string;
          revision?: number;
          status?: string;
          target_score?: number;
        };
        Relationships: [];
      };
      players: {
        Row: {
          archived_at: string | null;
          created_at: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          archived_at?: string | null;
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      round_revisions: {
        Row: {
          action: string;
          actor_id: string;
          after_scores: NonNullable<Json>;
          before_scores: Json | null;
          created_at: string;
          id: string;
          request_id: string;
          round_id: string;
          transaction_id: number;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id: string;
          after_scores: NonNullable<Json>;
          before_scores?: Json | null;
          created_at?: string;
          id?: string;
          request_id: string;
          round_id: string;
          transaction_id?: number;
        };
        Update: {
          action?: string;
          actor_id?: string;
          after_scores?: NonNullable<Json>;
          before_scores?: Json | null;
          created_at?: string;
          id?: string;
          request_id?: string;
          round_id?: string;
          transaction_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "round_revisions_round_id_fkey";
            columns: ["round_id"];
            isOneToOne: false;
            referencedRelation: "rounds";
            referencedColumns: ["id"];
          },
        ];
      };
      round_scores: {
        Row: {
          game_id: string;
          player_id: string;
          points: number;
          round_id: string;
        };
        ComputedFields: never;
        Insert: {
          game_id: string;
          player_id: string;
          points: number;
          round_id: string;
        };
        Update: {
          game_id?: string;
          player_id?: string;
          points?: number;
          round_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "round_scores_game_id_player_id_fkey";
            columns: ["game_id", "player_id"];
            isOneToOne: false;
            referencedRelation: "game_players";
            referencedColumns: ["game_id", "player_id"];
          },
          {
            foreignKeyName: "round_scores_round_id_game_id_fkey";
            columns: ["round_id", "game_id"];
            isOneToOne: false;
            referencedRelation: "rounds";
            referencedColumns: ["id", "game_id"];
          },
        ];
      };
      rounds: {
        Row: {
          created_at: string;
          game_id: string;
          id: string;
          last_request_id: string;
          number: number;
          request_id: string;
          revision: number;
          voided_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          game_id: string;
          id?: string;
          last_request_id: string;
          number: number;
          request_id: string;
          revision?: number;
          voided_at?: string | null;
        };
        Update: {
          created_at?: string;
          game_id?: string;
          id?: string;
          last_request_id?: string;
          number?: number;
          request_id?: string;
          revision?: number;
          voided_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "rounds_game_id_fkey";
            columns: ["game_id"];
            isOneToOne: false;
            referencedRelation: "games";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      change_game: {
        Args: {
          p_action: string;
          p_expected_revision: number;
          p_game_id: string;
          p_request_id: string;
        };
        Returns: string;
      };
      create_game: {
        Args: { p_name?: string; p_players: string[]; p_request_id: string; p_target?: number };
        Returns: string;
      };
      read_book: { Args: Record<PropertyKey, never>; Returns: Json };
      save_round: {
        Args: {
          p_expected_revision: number;
          p_game_id: string;
          p_request_id: string;
          p_round_id?: string;
          p_scores: Json;
          p_void?: boolean;
        };
        Returns: string;
      };
      score_snapshot: { Args: { p_round: string }; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
