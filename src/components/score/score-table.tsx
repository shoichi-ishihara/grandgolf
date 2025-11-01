'use client'

import { TeamMember, Score } from '@/store/team-store'
import { Input } from '@/components/ui/input'

interface ScoreTableProps {
  members: TeamMember[]
  scores: Score[]
  onScoreChange: (memberId: string, holeNumber: number, value: string) => void
  getScore: (memberId: string, holeNumber: number) => number
}

export function ScoreTable({
  members,
  scores,
  onScoreChange,
  getScore
}: ScoreTableProps) {
  const holes = Array.from({ length: 16 }, (_, i) => i + 1)

  const getPlayerTotal = (memberId: string) => {
    if (!Array.isArray(scores)) return 0
    
    const playerScores = scores.filter(score => score.member_id === memberId)
    let total = playerScores.reduce((sum, score) => sum + score.strokes, 0)
    
    // ホールインワンボーナス: 1打の場合は-3点
    const holeInOnes = playerScores.filter(score => score.strokes === 1).length
    total -= holeInOnes * 3
    
    return total
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-50">
            <th className="border border-gray-300 p-2 text-left font-medium">プレイヤー</th>
            {holes.map(hole => (
              <th key={hole} className="border border-gray-300 p-2 text-center font-medium min-w-[80px]">
                {hole <= 8 ? `1-${hole}` : `2-${hole - 8}`}
              </th>
            ))}
            <th className="border border-gray-300 p-2 text-center font-medium">合計</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id} className="hover:bg-gray-50">
              <td className="border border-gray-300 p-2 font-medium">
                {member.name}
              </td>
              {holes.map(hole => {
                const currentScore = getScore(member.id, hole)
                
                return (
                  <td key={hole} className="border border-gray-300 p-1">
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={currentScore || ''}
                      onChange={(e) => onScoreChange(member.id, hole, e.target.value)}
                      onBlur={(e) => onScoreChange(member.id, hole, e.target.value)}
                      className={`w-full text-center ${
                        currentScore === 1 ? 'bg-green-50 border-green-300' : ''
                      }`}
                      placeholder="-"
                    />
                  </td>
                )
              })}
              <td className="border border-gray-300 p-2 text-center font-bold text-lg">
                {getPlayerTotal(member.id) || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="mt-4 text-sm text-gray-600">
        <p>• ホールインワン（1打）の場合、合計スコアから3点減点されます</p>
        <p>• 緑のハイライト: ホールインワン</p>
        <p>• スコアは入力後に自動保存されます</p>
      </div>
    </div>
  )
}



