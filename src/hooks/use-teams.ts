import { useCallback } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useTeamStore, Team, TeamMember } from '@/store/team-store'
import { useAuth } from './use-auth'

export function useTeams() {
  const { user } = useAuth()
  const {
    teams,
    currentTeam,
    setTeams,
    setCurrentTeam,
    addTeam,
    updateTeam,
    deleteTeam,
    setLoading,
  } = useTeamStore()
  const supabase = createClient()

  const fetchTeams = useCallback(async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTeams(data || [])
    } catch (error) {
      console.error('Error fetching teams:', error)
    } finally {
      setLoading(false)
    }
  }, [user, setTeams, setLoading])

  const createTeam = useCallback(async (name: string): Promise<Team | null> => {
    if (!user) return null

    try {
      const shareToken = Math.random().toString(36).substring(2, 15)
      const { data, error } = await supabase
        .from('teams')
        .insert({
          name,
          owner_id: user.id,
          share_token: shareToken,
        })
        .select()
        .single()

      if (error) throw error
      addTeam(data as Team)
      return data as Team
    } catch (error) {
      console.error('Error creating team:', error)
      return null
    }
  }, [user, addTeam])

  const fetchTeamMembers = useCallback(async (teamId: string): Promise<TeamMember[]> => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .eq('team_id', teamId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return (data as TeamMember[]) || []
    } catch (error) {
      console.error('Error fetching team members:', error)
      return []
    }
  }, [])

  const addTeamMember = useCallback(async (teamId: string, name: string): Promise<TeamMember | null> => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .insert({
          team_id: teamId,
          name,
        })
        .select()
        .single()

      if (error) throw error
      return data as TeamMember
    } catch (error) {
      console.error('Error adding team member:', error)
      return null
    }
  }, [])

  const removeTeamMember = useCallback(async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', memberId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error removing team member:', error)
      return false
    }
  }, [])

  const updateTeamName = useCallback(async (teamId: string, name: string): Promise<Team | null> => {
    try {
      const { data, error } = await supabase
        .from('teams')
        .update({ name })
        .eq('id', teamId)
        .select()
        .single()

      if (error) throw error
      updateTeam(data as Team)
      return data as Team
    } catch (error) {
      console.error('Error updating team:', error)
      return null
    }
  }, [updateTeam])

  const deleteTeamById = useCallback(async (teamId: string) => {
    try {
      const { error } = await supabase.from('teams').delete().eq('id', teamId)

      if (error) throw error
      deleteTeam(teamId)
      return true
    } catch (error) {
      console.error('Error deleting team:', error)
      return false
    }
  }, [deleteTeam])

  const getTeamByShareToken = useCallback(async (shareToken: string): Promise<Team | null> => {
    try {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('share_token', shareToken)
        .single()

      if (error) throw error
      return data as Team
    } catch (error) {
      console.error('Error fetching team by share token:', error)
      return null
    }
  }, [])

  return {
    teams,
    currentTeam,
    setCurrentTeam,
    fetchTeams,
    createTeam,
    fetchTeamMembers,
    addTeamMember,
    removeTeamMember,
    updateTeamName,
    deleteTeamById,
    getTeamByShareToken,
  }
}
