'use client'

import { useState, useEffect, useCallback } from 'react'
import { useGames } from '@/hooks/use-games'
import { TeamMember, Score } from '@/store/team-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy } from 'lucide-react'
import { ScoreTable } from './score-table'
import { RankingDisplay } from './ranking-display'

interface ScoreInputProps {
  teamId: string
  members: TeamMember[]
  gameId: string
}

export function ScoreInput({ teamId, members, gameId }: ScoreInputProps) {
  const { scores, fetchGameScores, updateScore, calculateRankings, finishGame } = useGames()
  const [gameFinished, setGameFinished] = useState(false)
  const [rankings, setRankings] = useState<any[]>([])

  useEffect(() => {
    if (gameId) {
      fetchGameScores(gameId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId])

  useEffect(() => {
    // スコアが更新されたら順位を再計算
    if (members.length > 0 && Array.isArray(scores)) {
      const newRankings = calculateRankings(members.map(m => m.id))
      setRankings(newRankings)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scores, members])

  const getScore = (memberId: string, holeNumber: number) => {
    if (!Array.isArray(scores)) return 0
    
    const score = scores.find(s => s.member_id === memberId && s.hole_number === holeNumber)
    return score ? score.strokes : 0
  }

  // 自動保存機能
  const handleScoreChange = useCallback(async (memberId: string, holeNumber: number, value: string) => {
    const numValue = parseInt(value) || 0
    
    if (numValue > 0 && numValue <= 10) {
      // 自動保存
      await updateScore(gameId, memberId, holeNumber, numValue)
    }
  }, [gameId, updateScore])

  const handleFinishGame = async () => {
    if (confirm('ゲームを終了しますか？終了後はスコアの変更ができません。')) {
      // チーム情報を取得
      const supabase = (await import('@/lib/supabase-client')).createClient()
      const { data: teamData } = await supabase
        .from('teams')
        .select('name')
        .eq('id', teamId)
        .single()

      const result = await finishGame(
        gameId,
        teamId,
        teamData?.name || 'チーム',
        members.map(m => m.id)
      )
      if (result) {
        setGameFinished(true)
      }
    }
  }

  const isAllScoresEntered = () => {
    if (!Array.isArray(scores)) return false
    
    for (const member of members) {
      for (let hole = 1; hole <= 16; hole++) {
        const score = scores.find(s => s.member_id === member.id && s.hole_number === hole)
        if (!score) return false
      }
    }
    return true
  }

  if (gameFinished) {
    return <RankingDisplay members={members} rankings={rankings} />
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>スコア入力</CardTitle>
          <CardDescription>
            各ホールのスコアを入力してください（16ホール）
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScoreTable
            members={members}
            scores={scores}
            onScoreChange={handleScoreChange}
            getScore={getScore}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className="w-5 h-5 mr-2" />
            現在の順位
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rankings.length > 0 ? (
            <div className="space-y-2">
              {rankings.map((ranking, index) => {
                const member = members.find(m => m.id === ranking.memberId)
                return (
                  <div
                    key={ranking.memberId}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      index === 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${
                        index === 0 ? 'bg-yellow-500 text-white' : 'bg-gray-500 text-white'
                      }`}>
                        {ranking.rank}
                      </span>
                      <span className="font-medium">{member?.name}</span>
                    </div>
                    <span className="font-bold text-lg">{ranking.total}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              スコアを入力すると順位が表示されます
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            {isAllScoresEntered() ? (
              <p className="text-gray-600 mb-4">
                全てのスコアが入力されました。ゲームを終了しますか？
              </p>
            ) : (
              <p className="text-gray-600 mb-4">
                スコア入力を途中で終了する場合は、ゲーム終了ボタンを押してください。
              </p>
            )}
            <Button onClick={handleFinishGame} size="lg">
              <Trophy className="w-5 h-5 mr-2" />
              ゲーム終了
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}



