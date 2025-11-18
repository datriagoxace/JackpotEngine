import { Card } from '@/components/ui/card';
import { Trophy, Shield, Info } from 'lucide-react';

// Simple winner-takes-all model (matching the contract)
const prizeInfo = {
  icon: Trophy,
  title: 'Winner Takes All',
  description: 'All 6 numbers must match to win',
  gradient: 'from-yellow-400 via-yellow-500 to-yellow-600',
  iconColor: 'text-lottery-gold',
  odds: '1 in 13,983,816',
};

export const PrizeStructure = () => {
  return (
    <section className="py-16 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-4">How Prizes Work</h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Simple and fair: match all 6 numbers to win the entire prize pool
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Main Prize Card */}
        <Card className="p-8 bg-gradient-to-br from-lottery-gold/10 via-yellow-500/10 to-lottery-gold/10 backdrop-blur-sm border-2 border-lottery-gold/30 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
          <div className={`absolute inset-0 bg-gradient-to-br ${prizeInfo.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-shrink-0">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-lottery-gold to-yellow-600 flex items-center justify-center shadow-xl">
                  <prizeInfo.icon className="w-16 h-16 text-white" />
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                  {prizeInfo.title}
                </h3>
                <p className="text-xl text-muted-foreground mb-4">
                  {prizeInfo.description}
                </p>
                <div className="flex flex-wrap gap-6 justify-center md:justify-start">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Prize</p>
                    <p className="text-2xl font-bold text-lottery-gold">100% of Pool</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Odds</p>
                    <p className="text-2xl font-bold text-foreground">{prizeInfo.odds}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Prize Distribution Rules */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6 bg-card/90 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Trophy className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-lg mb-2">Multiple Winners</h4>
                <p className="text-sm text-muted-foreground">
                  If multiple tickets match all 6 numbers, the prize pool is split equally among all winners.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card/90 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h4 className="font-bold text-lg mb-2">No Winners?</h4>
                <p className="text-sm text-muted-foreground">
                  If no one matches all numbers, all participants can claim a full refund of their ticket price.
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Important Info */}
        <Card className="p-6 bg-primary/5 backdrop-blur-sm border-2 border-primary/20">
          <div className="flex items-start gap-4">
            <Info className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-foreground">How Drawing Works:</p>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Draws occur automatically 7 days after round starts</li>
                <li>• 6 winning numbers (1-49) are randomly generated on-chain</li>
                <li>• You must reveal your ticket after the draw to claim prizes</li>
                <li>• All draws use cryptographically secure randomness</li>
                <li>• Your encrypted numbers remain private until you choose to reveal them</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};
