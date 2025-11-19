import { Card } from '@/components/ui/card';
import { TrendingUp, Users, Trophy, Coins } from 'lucide-react';
import { useCurrentRoundId, useRoundInfo, useTotalRounds } from '@/hooks/useJackpotEngine';
import { formatEther } from 'viem';

export const StatsSection = () => {
  const { data: currentRoundId } = useCurrentRoundId();
  const { roundInfo } = useRoundInfo(currentRoundId);
  const { data: totalRounds } = useTotalRounds();

  // Calculate stats from contract data
  const prizePool = roundInfo ? formatEther(roundInfo.prizePool) : '0';
  const ticketsSold = roundInfo ? Number(roundInfo.ticketCount) : 0;
  const currentRound = currentRoundId ? Number(currentRoundId) + 1 : 0;
  const totalRoundsNum = totalRounds ? Number(totalRounds) : 0;

  const stats = [
    {
      icon: Trophy,
      label: 'Current Prize Pool',
      value: `${parseFloat(prizePool).toFixed(4)} ETH`,
      subtitle: `Round #${currentRound}`,
      gradient: 'from-yellow-400 to-orange-600',
      shadow: 'shadow-yellow-500/20',
    },
    {
      icon: Coins,
      label: 'Tickets Sold',
      value: ticketsSold.toLocaleString(),
      subtitle: 'This Round',
      gradient: 'from-cyan-400 to-blue-600',
      shadow: 'shadow-cyan-500/20',
    },
    {
      icon: TrendingUp,
      label: 'Total Rounds',
      value: totalRoundsNum.toLocaleString(),
      subtitle: 'Since Launch',
      gradient: 'from-purple-400 to-pink-600',
      shadow: 'shadow-purple-500/20',
    },
    {
      icon: Users,
      label: 'Draw Status',
      value: roundInfo?.drawn ? 'Drawn' : 'Active',
      subtitle: roundInfo?.drawn ? `${Number(roundInfo.winnerCount)} winners` : 'In Progress',
      gradient: 'from-emerald-400 to-green-600',
      shadow: 'shadow-emerald-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
      {stats.map((stat, index) => (
        <Card
          key={stat.label}
          className={`
            relative overflow-hidden p-6 border-0
            bg-black/40 backdrop-blur-md
            group hover:-translate-y-1 transition-all duration-300
          `}
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          {/* Gradient Border Effect */}
          <div className={`absolute inset-0 p-[1px] rounded-xl bg-gradient-to-br ${stat.gradient} opacity-30 group-hover:opacity-100 transition-opacity duration-300`} style={{ mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'exclude' }} />
          
          {/* Glow Effect */}
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300 bg-gradient-to-br ${stat.gradient}`} />

          <div className="relative z-10">
            <div className={`
              w-12 h-12 rounded-lg mb-4 flex items-center justify-center
              bg-gradient-to-br ${stat.gradient}
              shadow-lg ${stat.shadow}
            `}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>
            
            <h3 className="text-3xl font-bold text-white mb-1 tracking-tight">
              {stat.value}
            </h3>
            
            <p className="text-sm font-medium text-gray-400 uppercase tracking-wider text-[10px]">
              {stat.label}
            </p>
            
            {stat.subtitle && (
              <div className={`
                mt-3 inline-block px-2 py-0.5 rounded text-[10px] font-bold
                bg-white/5 border border-white/10 text-gray-300
              `}>
                {stat.subtitle}
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
};
