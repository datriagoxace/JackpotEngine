import { Card } from '@/components/ui/card';
import { Trophy, ExternalLink, Shield } from 'lucide-react';

const winners = [
  {
    address: '0x742d...4e2a',
    amount: '2.5 ETH',
    numbers: [7, 14, 23, 31, 42, 49],
    time: 'Round #5',
    roundId: 5,
    txHash: '0x123...abc',
  },
  {
    address: '0x8f3c...9b1d',
    amount: '1.8 ETH',
    numbers: [3, 12, 19, 28, 35, 47],
    time: 'Round #4',
    roundId: 4,
    txHash: '0x456...def',
  },
  {
    address: '0x1a5d...7c4f',
    amount: '3.2 ETH',
    numbers: [5, 11, 22, 33, 41, 48],
    time: 'Round #3',
    roundId: 3,
    txHash: '0x789...ghi',
  },
];

export const RecentWinners = () => {
  return (
    <section className="py-16 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-4 flex items-center justify-center gap-3">
          <Trophy className="w-10 h-10 text-lottery-gold" />
          Recent Winners
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          All numbers were encrypted with FHE during purchase. Winners revealed after draw.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <Shield className="w-5 h-5 text-primary" />
          <span className="text-sm text-primary font-semibold">Privacy-Preserving • Verifiable On-Chain</span>
        </div>
      </div>

      <div className="space-y-4">
        {winners.map((winner, index) => (
          <Card
            key={winner.address}
            className="p-6 bg-card/90 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-lottery-gold to-yellow-600 flex items-center justify-center shadow-lg flex-shrink-0">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-base md:text-lg font-semibold text-foreground">
                      {winner.address}
                    </span>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${winner.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/80 transition-colors"
                      title="View on Etherscan"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                    <span>{winner.time}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      FHE Encrypted
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:gap-6">
                <div className="flex flex-wrap gap-2">
                  {winner.numbers.map((num) => (
                    <div
                      key={num}
                      className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-lottery-selected text-primary-foreground font-bold text-sm flex items-center justify-center shadow-md"
                    >
                      {num}
                    </div>
                  ))}
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <p className="text-xl md:text-2xl font-bold text-lottery-gold">{winner.amount}</p>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    6/6 Match
                  </p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="text-center mt-8">
        <a
          href="#"
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-semibold transition-colors"
        >
          View All Winners
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </section>
  );
};
