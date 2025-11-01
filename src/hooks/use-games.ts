import { useCallback } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useTeamStore, Game, Score } from '@/store/team-store'

export function useGames() {
  const {
    currentGame,
    scores,
    setCurrentGame,
    setScores,
    setLoading,
  } = useTeamStore()
  const supabase = createClient()

  const createGame = useCallback(async (teamId: string): Promise<Game | null> => {
    try {
      const { data, error } = await supabase
        .from('games')
        .insert({
          team_id: teamId,
          status: 'active',
        })
        .select()
        .single()

      if (error) throw error
      setCurrentGame(data as Game)
      return data as Game
    } catch (error) {
      console.error('Error creating game:', error)
      return null
    }
  }, [setCurrentGame])

  const fetchGameScores = useCallback(async (gameId: string): Promise<Score[]> => {
    try {
      const { data, error } = await supabase
        .from('scores')
        .select('*')
        .eq('game_id', gameId)
        .order('hole_number', { ascending: true })

      if (error) throw error
      setScores(data as Score[] || [])
      return data as Score[] || []
    } catch (error) {
      console.error('Error fetching scores:', error)
      return []
    }
  }, [setScores])

  const updateScore = useCallback(async (
    gameId: string,
    memberId: string,
    holeNumber: number,
    strokes: number
  ): Promise<Score | null> => {
    try {
      // Check if score already exists
      const { data: existingScore } = await supabase
        .from('scores')
        .select('id')
        .eq('game_id', gameId)
        .eq('member_id', memberId)
        .eq('hole_number', holeNumber)
        .single()

      if (existingScore) {
        // Update existing score
        const { data, error } = await supabase
          .from('scores')
          .update({ strokes })
          .eq('id', existingScore.id)
          .select()
          .single()

        if (error) throw error
        
        // Update local state using functional update
        setScores(prevScores =>
          prevScores.map(score =>
            score.id === existingScore.id ? data as Score : score
          )
        )
        return data as Score
      } else {
        // Insert new score
        const { data, error } = await supabase
          .from('scores')
          .insert({
            game_id: gameId,
            member_id: memberId,
            hole_number: holeNumber,
            strokes,
          })
          .select()
          .single()

        if (error) throw error
        
        // Update local state using functional update
        setScores(prevScores => [...prevScores, data as Score])
        return data as Score
      }
    } catch (error) {
      console.error('Error updating score:', error)
      return null
    }
  }, [setScores])

  const calculatePlayerTotal = useCallback((memberId: string) => {
    const playerScores = scores.filter(score => score.member_id === memberId)
    let total = playerScores.reduce((sum, score) => sum + score.strokes, 0)
    
    // ホールインワンボーナス: 1打の場合は-3点
    const holeInOnes = playerScores.filter(score => score.strokes === 1).length
    total -= holeInOnes * 3
    
    return total
  }, [scores])

  const calculateRankings = useCallback((memberIds: string[]) => {
    const playerTotals = memberIds.map(memberId => ({
      memberId,
      total: calculatePlayerTotal(memberId),
    }))
    
    return playerTotals
      .sort((a, b) => a.total - b.total)
      .map((player, index) => ({
        ...player,
        rank: index + 1,
      }))
  }, [calculatePlayerTotal])

  const finishGame = useCallback(async (gameId: string): Promise<Game | null> => {
    try {
      const { data, error } = await supabase
        .from('games')
        .update({ status: 'completed' })
        .eq('id', gameId)
        .select()
        .single()

      if (error) throw error
      setCurrentGame(data as Game)
      return data as Game
    } catch (error) {
      console.error('Error finishing game:', error)
      return null
    }
  }, [setCurrentGame])

  return {
    currentGame,
    scores,
    setCurrentGame,
    createGame,
    fetchGameScores,
    updateScore,
    calculatePlayerTotal,
    calculateRankings,
    finishGame,
  }
}
