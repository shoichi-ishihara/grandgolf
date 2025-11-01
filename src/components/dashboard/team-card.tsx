'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTeams } from '@/hooks/use-teams'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Team } from '@/store/team-store'
import { Users, Play, Share2, Trash2 } from 'lucide-react'

interface TeamCardProps {
  team: Team
}

export function TeamCard({ team }: TeamCardProps) {
  const router = useRouter()
  const { fetchTeamMembers, deleteTeamById } = useTeams()
  const [memberCount, setMemberCount] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadMembers = async () => {
      const members = await fetchTeamMembers(team.id)
      setMemberCount(members.length)
    }
    loadMembers()
  }, [team.id, fetchTeamMembers])

  const handleStartGame = () => {
    router.push(`/team/${team.id}`)
  }

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/shared/${team.share_token}`
    await navigator.clipboard.writeText(shareUrl)
    alert('共有URLをクリップボードにコピーしました')
  }

  const handleDelete = async () => {
    if (confirm('このチームを削除しますか？この操作は取り消せません。')) {
      setLoading(true)
      const success = await deleteTeamById(team.id)
      if (success) {
        // チーム一覧は親コンポーネントで自動更新される
      } else {
        alert('チームの削除に失敗しました')
      }
      setLoading(false)
    }
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{team.name}</span>
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleShare}
              title="共有URLをコピー"
            >
              <Share2 className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDelete}
              disabled={loading}
              title="チームを削除"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          作成日: {new Date(team.created_at).toLocaleDateString('ja-JP')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Users className="w-4 h-4 mr-1" />
            {memberCount}人のメンバー
          </div>
        </div>
        <Button onClick={handleStartGame} className="w-full">
          <Play className="w-4 h-4 mr-2" />
          ゲーム開始
        </Button>
      </CardContent>
    </Card>
  )
}

