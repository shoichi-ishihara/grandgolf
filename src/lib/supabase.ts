import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string
          name: string
          owner_id: string
          created_at: string
          share_token: string
        }
        Insert: {
          id?: string
          name: string
          owner_id: string
          created_at?: string
          share_token?: string
        }
        Update: {
          id?: string
          name?: string
          owner_id?: string
          created_at?: string
          share_token?: string
        }
      }
      team_members: {
        Row: {
          id: string
          team_id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          team_id: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          team_id?: string
          name?: string
          created_at?: string
        }
      }
      games: {
        Row: {
          id: string
          team_id: string
          created_at: string
          status: string
        }
        Insert: {
          id?: string
          team_id: string
          created_at?: string
          status?: string
        }
        Update: {
          id?: string
          team_id?: string
          created_at?: string
          status?: string
        }
      }
      scores: {
        Row: {
          id: string
          game_id: string
          member_id: string
          hole_number: number
          strokes: number
          created_at: string
        }
        Insert: {
          id?: string
          game_id: string
          member_id: string
          hole_number: number
          strokes: number
          created_at?: string
        }
        Update: {
          id?: string
          game_id?: string
          member_id?: string
          hole_number?: number
          strokes?: number
          created_at?: string
        }
      }
      player_records: {
        Row: {
          id: string
          game_id: string
          team_id: string
          team_name: string
          member_id: string
          member_name: string
          total_score: number
          hole_in_ones: number
          completed_at: string
        }
        Insert: {
          id?: string
          game_id: string
          team_id: string
          team_name: string
          member_id: string
          member_name: string
          total_score: number
          hole_in_ones?: number
          completed_at?: string
        }
        Update: {
          id?: string
          game_id?: string
          team_id?: string
          team_name?: string
          member_id?: string
          member_name?: string
          total_score?: number
          hole_in_ones?: number
          completed_at?: string
        }
      }
    }
  }
}
