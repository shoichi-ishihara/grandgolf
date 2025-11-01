'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useTeams } from '@/hooks/use-teams'
import { useGames } from '@/hooks/use-games'
import { Team, TeamMember } from '@/store/team-store'
import { ScoreInput } from '@/components/score/score-input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Share2 } from 'lucide-react'

export default function SharedPage() {
  const params = useParams()
  const { getTeamByShareToken, fetchTeamMembers } = useTeams()
  const { createGame, currentGame } = useGames()
  const [team, setTeam] = useState<Team | null>(null)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const shareToken = params.token as string

  useEffect(() => {
    const loadSharedTeam = async () => {
      setLoading(true)
      try {
        const teamData = await getTeamByShareToken(shareToken)
        if (!teamData) {
          setError('共有されたチームが見つかりません')
          return
        }

        setTeam(teamData)
        
        const teamMembers = await fetchTeamMembers(teamData.id)
        setMembers(teamMembers)

        // ゲームが存在しない場合は作成
        if (!currentGame) {
          await createGame(teamData.id)
        }
      } catch (err) {
        setError('データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }

    loadSharedTeam()
  }, [shareToken, getTeamByShareToken, fetchTeamMembers, createGame, currentGame])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">読み込み中...</div>
      </div>
    )
  }

  if (error || !team) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Share2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">アクセスエラー</h2>
            <p className="text-gray-600">
              {error || '共有されたチームが見つかりません'}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Share2 className="w-6 h-6 mr-3 text-blue-500" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {team.name}
              </h1>
              <p className="text-gray-600">共有されたスコア入力</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {members.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-gray-600">
                  このチームにはまだメンバーが登録されていません
                </p>
              </CardContent>
            </Card>
          ) : (
            <ScoreInput
              teamId={team.id}
              members={members}
              gameId={currentGame?.id || ''}
            />
          )}
        </div>
      </main>
    </div>
  )
}



