'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useTeams } from '@/hooks/use-teams'
import { useGames } from '@/hooks/use-games'
import { TeamMember } from '@/store/team-store'
import { TeamManagement } from '@/components/team/team-management'
import { ScoreInput } from '@/components/score/score-input'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function TeamPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const { currentTeam, setCurrentTeam, fetchTeamMembers } = useTeams()
  const { currentGame, createGame, setCurrentGame, fetchActiveGame } = useGames()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [gameStarted, setGameStarted] = useState(false)
  const [hasActiveGame, setHasActiveGame] = useState(false)

  const teamId = params.id as string

  useEffect(() => {
    if (!user) {
      router.push('/')
      return
    }

    const loadTeamData = async () => {
      setLoading(true)
      try {
        // チーム情報を取得（簡易版）
        const teamMembers = await fetchTeamMembers(teamId)
        setMembers(teamMembers)
        
        // 仮のチーム情報を設定（実際のアプリでは適切にフェッチする）
        setCurrentTeam({
          id: teamId,
          name: 'チーム',
          owner_id: user.id,
          created_at: new Date().toISOString(),
          share_token: '',
        })

        // アクティブなゲームをチェック
        const activeGame = await fetchActiveGame(teamId)
        if (activeGame) {
          setHasActiveGame(true)
          // 初回ロード時はTeamManagement画面を表示し、ユーザーに「ゲーム再開」を選択させる
          setGameStarted(false)
        } else {
          setHasActiveGame(false)
          setGameStarted(false)
        }
      } catch (error) {
        console.error('Error loading team data:', error)
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    loadTeamData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId, user])

  const handleStartGame = async () => {
    if (members.length === 0) {
      alert('ゲームを開始するにはメンバーを追加してください')
      return
    }

    // アクティブなゲームがあるかチェック
    const activeGame = await fetchActiveGame(teamId)
    
    if (activeGame) {
      // 既存のゲームを再開
      setHasActiveGame(true)
      setGameStarted(true)
    } else {
      // 新しいゲームを作成
      const game = await createGame(teamId)
      if (game) {
        setHasActiveGame(true)
        setGameStarted(true)
      } else {
        alert('ゲームの作成に失敗しました')
      }
    }
  }

  const handleBackToDashboard = () => {
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">読み込み中...</div>
      </div>
    )
  }

  if (!currentTeam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">チームが見つかりません</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Button
              variant="outline"
              onClick={handleBackToDashboard}
              className="mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              ダッシュボードに戻る
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">
              {currentTeam.name}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {!gameStarted ? (
            <TeamManagement
              teamId={teamId}
              members={members}
              setMembers={setMembers}
              onStartGame={handleStartGame}
              hasActiveGame={hasActiveGame}
            />
          ) : (
            <ScoreInput
              teamId={teamId}
              members={members}
              gameId={currentGame?.id || ''}
            />
          )}
        </div>
      </main>
    </div>
  )
}



