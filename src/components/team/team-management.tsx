'use client'

import { useState } from 'react'
import { useTeams } from '@/hooks/use-teams'
import { TeamMember } from '@/store/team-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Users, Play } from 'lucide-react'

interface TeamManagementProps {
  teamId: string
  members: TeamMember[]
  setMembers: (members: TeamMember[]) => void
  onStartGame: () => void
  hasActiveGame?: boolean
}

export function TeamManagement({ teamId, members, setMembers, onStartGame, hasActiveGame = false }: TeamManagementProps) {
  const [newMemberName, setNewMemberName] = useState('')
  const [loading, setLoading] = useState(false)
  const { addTeamMember, removeTeamMember } = useTeams()

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMemberName.trim()) return

    setLoading(true)
    try {
      const member = await addTeamMember(teamId, newMemberName.trim())
      if (member) {
        setMembers([...members, member])
        setNewMemberName('')
      } else {
        alert('メンバーの追加に失敗しました')
      }
    } catch (error) {
      alert('メンバーの追加に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (confirm('このメンバーを削除しますか？')) {
      const success = await removeTeamMember(memberId)
      if (success) {
        setMembers(members.filter(member => member.id !== memberId))
      } else {
        alert('メンバーの削除に失敗しました')
      }
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            チームメンバー管理
          </CardTitle>
          <CardDescription>
            メンバーを追加してゲームを開始しましょう
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddMember} className="flex space-x-2 mb-4">
            <Input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="メンバー名を入力"
              className="flex-1"
            />
            <Button type="submit" disabled={loading || !newMemberName.trim()}>
              <Plus className="w-4 h-4 mr-2" />
              追加
            </Button>
          </form>

          {members.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              メンバーがいません。最初のメンバーを追加してください。
            </div>
          ) : (
            <div className="space-y-2">
              {members.map((member, index) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center">
                    <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">
                      {index + 1}
                    </span>
                    <span className="font-medium">{member.name}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveMember(member.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {members.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              {hasActiveGame ? (
                <>
                  <p className="text-blue-600 mb-2 font-semibold">
                    進行中のゲームがあります
                  </p>
                  <p className="text-gray-600 mb-4">
                    前回のスコアが保存されています。ゲームを再開しますか？
                  </p>
                  <Button onClick={onStartGame} size="lg" className="w-full sm:w-auto">
                    <Play className="w-5 h-5 mr-2" />
                    ゲーム再開
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-gray-600 mb-4">
                    {members.length}人のメンバーでゲームを開始できます
                  </p>
                  <Button onClick={onStartGame} size="lg" className="w-full sm:w-auto">
                    <Play className="w-5 h-5 mr-2" />
                    ゲーム開始
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}



