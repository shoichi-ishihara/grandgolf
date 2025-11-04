'use client'

import { useEffect, useState } from 'react'
import { usePlayerRecords } from '@/hooks/use-player-records'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trophy, Medal, Award, TrendingUp, Trash2 } from 'lucide-react'

export function PlayerRankings() {
  const { playerRecords, loading, fetchAllPlayerRecords, getRankings, clearAllPlayerRecords } = usePlayerRecords()
  const [isClearing, setIsClearing] = useState(false)

  useEffect(() => {
    fetchAllPlayerRecords()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleClearAll = async () => {
    if (confirm('すべての個人記録を削除しますか？この操作は取り消せません。')) {
      setIsClearing(true)
      const success = await clearAllPlayerRecords()
      if (success) {
        alert('すべての個人記録を削除しました')
      } else {
        alert('個人記録の削除に失敗しました')
      }
      setIsClearing(false)
    }
  }

  const rankings = getRankings(playerRecords)

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />
      default:
        return (
          <div className="w-6 h-6 bg-gray-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
            {rank}
          </div>
        )
    }
  }

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300'
      case 2:
        return 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-300'
      case 3:
        return 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-300'
      default:
        return 'bg-white border-gray-200'
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500">読み込み中...</div>
        </CardContent>
      </Card>
    )
  }

  if (rankings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            全体個人順位
          </CardTitle>
          <CardDescription>
            完了したゲームの個人スコアランキング
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            まだ記録がありません。ゲームを完了すると個人順位が表示されます。
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              全体個人順位
            </CardTitle>
            <CardDescription>
              完了したゲームの個人スコアランキング（低スコアが上位）
            </CardDescription>
          </div>
          {rankings.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClearAll}
              disabled={isClearing}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isClearing ? '削除中...' : '全削除'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rankings.map((record) => (
            <div
              key={record.id}
              className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all hover:shadow-md ${getRankBadgeColor(record.rank)}`}
            >
              <div className="flex items-center space-x-4">
                {getRankIcon(record.rank)}
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-bold">{record.member_name}</h3>
                    <span className="text-sm text-gray-600">({record.team_name})</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                    <span>
                      {new Date(record.completed_at).toLocaleDateString('ja-JP', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    {record.hole_in_ones > 0 && (
                      <span className="text-green-600 font-medium">
                        🏌️ ホールインワン × {record.hole_in_ones}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">
                  {record.total_score}
                </div>
                <div className="text-xs text-gray-500">スコア</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

