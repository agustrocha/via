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
      assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          driver_id: string
          id: string
          service_id: string
          vehicle_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by: string
          driver_id: string
          id?: string
          service_id: string
          vehicle_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          driver_id?: string
          id?: string
          service_id?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: true
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          created_at: string
          email: string | null
          first_name: string
          id: string
          last_name: string
          phone: string
          status: Database["public"]["Enums"]["driver_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          first_name: string
          id?: string
          last_name: string
          phone: string
          status?: Database["public"]["Enums"]["driver_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string
          id?: string
          last_name?: string
          phone?: string
          status?: Database["public"]["Enums"]["driver_status"]
          updated_at?: string
        }
        Relationships: []
      }
      incidents: {
        Row: {
          created_at: string
          description: string
          driver_id: string | null
          id: string
          resolved_at: string | null
          service_id: string
          severity: Database["public"]["Enums"]["incident_severity"]
          status: Database["public"]["Enums"]["incident_status"]
          type: Database["public"]["Enums"]["incident_type"]
          vehicle_id: string | null
        }
        Insert: {
          created_at?: string
          description: string
          driver_id?: string | null
          id?: string
          resolved_at?: string | null
          service_id: string
          severity?: Database["public"]["Enums"]["incident_severity"]
          status?: Database["public"]["Enums"]["incident_status"]
          type: Database["public"]["Enums"]["incident_type"]
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          driver_id?: string | null
          id?: string
          resolved_at?: string | null
          service_id?: string
          severity?: Database["public"]["Enums"]["incident_severity"]
          status?: Database["public"]["Enums"]["incident_status"]
          type?: Database["public"]["Enums"]["incident_type"]
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "incidents_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incidents_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incidents_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          role?: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
      service_events: {
        Row: {
          actor_id: string | null
          actor_type: Database["public"]["Enums"]["event_actor"]
          created_at: string
          id: string
          metadata: Json
          service_id: string
          type: string
        }
        Insert: {
          actor_id?: string | null
          actor_type: Database["public"]["Enums"]["event_actor"]
          created_at?: string
          id?: string
          metadata?: Json
          service_id: string
          type: string
        }
        Update: {
          actor_id?: string | null
          actor_type?: Database["public"]["Enums"]["event_actor"]
          created_at?: string
          id?: string
          metadata?: Json
          service_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_events_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      service_stops: {
        Row: {
          actual_datetime: string | null
          address: string
          id: string
          notes: string | null
          order: number
          passenger_count: number
          scheduled_datetime: string
          service_id: string
          type: Database["public"]["Enums"]["stop_type"]
        }
        Insert: {
          actual_datetime?: string | null
          address: string
          id?: string
          notes?: string | null
          order: number
          passenger_count?: number
          scheduled_datetime: string
          service_id: string
          type: Database["public"]["Enums"]["stop_type"]
        }
        Update: {
          actual_datetime?: string | null
          address?: string
          id?: string
          notes?: string | null
          order?: number
          passenger_count?: number
          scheduled_datetime?: string
          service_id?: string
          type?: Database["public"]["Enums"]["stop_type"]
        }
        Relationships: [
          {
            foreignKeyName: "service_stops_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          agency_name: string | null
          cancelled_at: string | null
          code: string
          created_at: string
          customer_name: string | null
          destination: string
          estimated_end_datetime: string | null
          flight_number: string | null
          id: string
          notes: string | null
          origin: string
          passenger_count: number
          pickup_datetime: string
          status: Database["public"]["Enums"]["service_status"]
          type: Database["public"]["Enums"]["service_type"]
          updated_at: string
        }
        Insert: {
          agency_name?: string | null
          cancelled_at?: string | null
          code?: string
          created_at?: string
          customer_name?: string | null
          destination: string
          estimated_end_datetime?: string | null
          flight_number?: string | null
          id?: string
          notes?: string | null
          origin: string
          passenger_count: number
          pickup_datetime: string
          status?: Database["public"]["Enums"]["service_status"]
          type: Database["public"]["Enums"]["service_type"]
          updated_at?: string
        }
        Update: {
          agency_name?: string | null
          cancelled_at?: string | null
          code?: string
          created_at?: string
          customer_name?: string | null
          destination?: string
          estimated_end_datetime?: string | null
          flight_number?: string | null
          id?: string
          notes?: string | null
          origin?: string
          passenger_count?: number
          pickup_datetime?: string
          status?: Database["public"]["Enums"]["service_status"]
          type?: Database["public"]["Enums"]["service_type"]
          updated_at?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          capacity: number
          created_at: string
          external_provider_id: string | null
          id: string
          name: string
          plate: string
          provider: string | null
          status: Database["public"]["Enums"]["vehicle_status"]
          type: Database["public"]["Enums"]["vehicle_type"]
          updated_at: string
        }
        Insert: {
          capacity: number
          created_at?: string
          external_provider_id?: string | null
          id?: string
          name: string
          plate: string
          provider?: string | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          type: Database["public"]["Enums"]["vehicle_type"]
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          external_provider_id?: string | null
          id?: string
          name?: string
          plate?: string
          provider?: string | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          type?: Database["public"]["Enums"]["vehicle_type"]
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
    }
    Enums: {
      driver_status: "available" | "unavailable" | "on_service" | "inactive"
      event_actor: "operator" | "driver" | "system"
      incident_severity: "low" | "medium" | "high" | "critical"
      incident_status: "open" | "in_review" | "resolved" | "closed"
      incident_type:
        | "no_show"
        | "accident"
        | "breakdown"
        | "delay"
        | "complaint"
        | "other"
      service_status:
        | "draft"
        | "pending_assignment"
        | "assigned"
        | "driver_notified"
        | "on_the_way"
        | "arrived_pickup"
        | "passenger_on_board"
        | "completed"
        | "cancelled"
        | "no_show"
        | "incident"
      service_type:
        | "airport_transfer"
        | "private_transfer"
        | "shuttle"
        | "excursion"
        | "school_transport"
        | "other"
      stop_type: "pickup" | "dropoff" | "waypoint"
      user_role: "admin" | "operator" | "driver"
      vehicle_status: "available" | "unavailable" | "maintenance" | "assigned"
      vehicle_type: "sedan" | "van" | "minibus" | "bus" | "other"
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
      driver_status: ["available", "unavailable", "on_service", "inactive"],
      event_actor: ["operator", "driver", "system"],
      incident_severity: ["low", "medium", "high", "critical"],
      incident_status: ["open", "in_review", "resolved", "closed"],
      incident_type: [
        "no_show",
        "accident",
        "breakdown",
        "delay",
        "complaint",
        "other",
      ],
      service_status: [
        "draft",
        "pending_assignment",
        "assigned",
        "driver_notified",
        "on_the_way",
        "arrived_pickup",
        "passenger_on_board",
        "completed",
        "cancelled",
        "no_show",
        "incident",
      ],
      service_type: [
        "airport_transfer",
        "private_transfer",
        "shuttle",
        "excursion",
        "school_transport",
        "other",
      ],
      stop_type: ["pickup", "dropoff", "waypoint"],
      user_role: ["admin", "operator", "driver"],
      vehicle_status: ["available", "unavailable", "maintenance", "assigned"],
      vehicle_type: ["sedan", "van", "minibus", "bus", "other"],
    },
  },
} as const
