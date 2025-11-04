import { useCallback, useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import { PlayerRecord } from '@/store/team-store'

export function usePlayerRecords() {
  const [playerRecords, setPlayerRecords] = useState<PlayerRecord[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const fetchAllPlayerRecords = useCallback(async (): Promise<PlayerRecord[]> => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('player_records')
        .select('*')
        .order('total_score', { ascending: true })
        .order('completed_at', { ascending: false })

      if (error) throw error
      setPlayerRecords(data as PlayerRecord[] || [])
      return data as PlayerRecord[] || []
    } catch (error) {
      console.error('Error fetching player records:', error)
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchPlayerRecordsByTeam = useCallback(async (teamId: string): Promise<PlayerRecord[]> => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('player_records')
        .select('*')
        .eq('team_id', teamId)
        .order('total_score', { ascending: true })
        .order('completed_at', { ascending: false })

      if (error) throw error
      return data as PlayerRecord[] || []
    } catch (error) {
      console.error('Error fetching player records by team:', error)
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  const getRankings = useCallback((records: PlayerRecord[]) => {
    return records.map((record, index) => ({
      ...record,
      rank: index + 1,
    }))
  }, [])

  const clearAllPlayerRecords = useCallback(async (): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('player_records')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000') // すべてのレコードを削除

      if (error) throw error
      setPlayerRecords([])
      return true
    } catch (error) {
      console.error('Error clearing player records:', error)
      return false
    }
  }, [])

  const deletePlayerRecord = useCallback(async (recordId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('player_records')
        .delete()
        .eq('id', recordId)

      if (error) throw error
      setPlayerRecords(prev => prev.filter(record => record.id !== recordId))
      return true
    } catch (error) {
      console.error('Error deleting player record:', error)
      return false
    }
  }, [])

  return {
    playerRecords,
    loading,
    fetchAllPlayerRecords,
    fetchPlayerRecordsByTeam,
    getRankings,
    clearAllPlayerRecords,
    deletePlayerRecord,
  }
}

