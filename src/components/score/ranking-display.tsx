'use client'

import { TeamMember } from '@/store/team-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trophy, Medal, Award, Home } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface RankingDisplayProps {
  members: TeamMember[]
  rankings: Array<{
    memberId: string
    total: number
    rank: number
  }>
}

export function RankingDisplay({ members, rankings }: RankingDisplayProps) {
  const router = useRouter()

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-8 h-8 text-yellow-500" />
      case 2:
        return <Medal className="w-8 h-8 text-gray-400" />
      case 3:
        return <Award className="w-8 h-8 text-amber-600" />
      default:
        return (
          <div className="w-8 h-8 bg-gray-500 text-white rounded-full flex items-center justify-center font-bold">
            {rank}
          </div>
        )
    }
  }

  const getRankColor = (rank: number) => {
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

  const handleBackToDashboard = () => {
    router.push('/')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold flex items-center justify-center">
            <Trophy className="w-8 h-8 mr-3 text-yellow-500" />
            ゲーム結果
          </CardTitle>
          <CardDescription className="text-lg">
            お疲れさまでした！最終順位をご確認ください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rankings.map((ranking) => {
              const member = members.find(m => m.id === ranking.memberId)
              return (
                <div
                  key={ranking.memberId}
                  className={`flex items-center justify-between p-6 rounded-lg border-2 ${getRankColor(ranking.rank)}`}
                >
                  <div className="flex items-center space-x-4">
                    {getRankIcon(ranking.rank)}
                    <div>
                      <h3 className="text-xl font-bold">{member?.name}</h3>
                      <p className="text-gray-600">
                        {ranking.rank === 1 ? '🎉 優勝！' : `第${ranking.rank}位`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold">{ranking.total}</div>
                    <div className="text-sm text-gray-600">合計スコア</div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <h3 className="text-lg font-semibold">ゲーム終了</h3>
            <p className="text-gray-600">
              またのプレイをお待ちしております！
            </p>
            <Button onClick={handleBackToDashboard} size="lg">
              <Home className="w-5 h-5 mr-2" />
              ダッシュボードに戻る
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}



