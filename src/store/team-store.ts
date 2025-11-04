import { create } from 'zustand'

export interface TeamMember {
  id: string
  team_id: string
  name: string
  created_at: string
}

export interface Team {
  id: string
  name: string
  owner_id: string
  created_at: string
  share_token: string
  members?: TeamMember[]
}

export interface Game {
  id: string
  team_id: string
  created_at: string
  status: string
}

export interface Score {
  id: string
  game_id: string
  member_id: string
  hole_number: number
  strokes: number
  created_at: string
}

export interface PlayerRecord {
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

interface TeamState {
  teams: Team[]
  currentTeam: Team | null
  currentGame: Game | null
  scores: Score[]
  loading: boolean
  setTeams: (teams: Team[]) => void
  setCurrentTeam: (team: Team | null) => void
  setCurrentGame: (game: Game | null) => void
  setScores: (scores: Score[] | ((prevScores: Score[]) => Score[])) => void
  setLoading: (loading: boolean) => void
  addTeam: (team: Team) => void
  updateTeam: (team: Team) => void
  deleteTeam: (teamId: string) => void
}

export const useTeamStore = create<TeamState>((set, get) => ({
  teams: [],
  currentTeam: null,
  currentGame: null,
  scores: [],
  loading: false,
  setTeams: (teams) => set({ teams }),
  setCurrentTeam: (team) => set({ currentTeam: team }),
  setCurrentGame: (game) => set({ currentGame: game }),
  setScores: (scores) => set({ scores: typeof scores === 'function' ? scores(get().scores) : scores }),
  setLoading: (loading) => set({ loading }),
  addTeam: (team) => set({ teams: [...get().teams, team] }),
  updateTeam: (updatedTeam) =>
    set({
      teams: get().teams.map((team) =>
        team.id === updatedTeam.id ? updatedTeam : team
      ),
    }),
  deleteTeam: (teamId) =>
    set({
      teams: get().teams.filter((team) => team.id !== teamId),
    }),
}))

