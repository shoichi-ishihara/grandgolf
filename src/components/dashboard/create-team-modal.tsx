'use client'

import { useState } from 'react'
import { useTeams } from '@/hooks/use-teams'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface CreateTeamModalProps {
  open: boolean
  onClose: () => void
}

export function CreateTeamModal({ open, onClose }: CreateTeamModalProps) {
  const [teamName, setTeamName] = useState('')
  const [loading, setLoading] = useState(false)
  const { createTeam } = useTeams()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teamName.trim()) return

    setLoading(true)
    try {
      const team = await createTeam(teamName.trim())
      if (team) {
        setTeamName('')
        onClose()
      } else {
        alert('チームの作成に失敗しました')
      }
    } catch (error) {
      alert('チームの作成に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>新しいチームを作成</CardTitle>
          <CardDescription>
            チーム名を入力してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="teamName" className="block text-sm font-medium text-gray-700 mb-1">
                チーム名
              </label>
              <Input
                id="teamName"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="チーム名を入力"
                required
              />
            </div>
            
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={loading}
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={loading || !teamName.trim()}
              >
                {loading ? '作成中...' : '作成'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}



