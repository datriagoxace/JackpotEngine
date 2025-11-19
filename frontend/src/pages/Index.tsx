import { WalletConnect } from '@/components/WalletConnect';
import { NumberSelector } from '@/components/NumberSelector';
import { StatsSection } from '@/components/StatsSection';
import { HowItWorks } from '@/components/HowItWorks';
import { PrizeStructure } from '@/components/PrizeStructure';
import { RecentWinners } from '@/components/RecentWinners';
import { FeaturesSection } from '@/components/FeaturesSection';
import { LotteryMachine3D } from '@/components/LotteryMachine3D';
import { Sparkles, ArrowRight, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();

  const scrollToPlay = () => {
    const element = document.getElementById('play-section');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <div className="min-h-screen">
        <header className="sticky top-0 z-50 bg-black/50 backdrop-blur-md border-b border-white/10 shadow-lg">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">NEON LOTTO</h1>
                  <p className="text-xs text-cyan-400 font-medium tracking-wide">DECENTRALIZED & FAIR</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => navigate('/my-tickets')}
                  className="hidden md:flex items-center gap-2 border-white/10 hover:bg-white/5 text-gray-300 hover:text-white transition-colors"
                >
                  <Ticket className="w-4 h-4" />
                  My Tickets
                </Button>
                <WalletConnect />
              </div>
            </div>
          </div>
        </header>
        
        <main className="container mx-auto px-4">
          {/* Hero Section */}
          <section className="py-8 md:py-16 relative">
            {/* Hero Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[600px] relative z-10">
              <div className="space-y-8 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full animate-fade-in backdrop-blur-md">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-sm font-semibold text-gray-200">
                    Jackpot Pot: <span className="text-yellow-400 font-bold">1,250 ETH</span> ($3.2M USD)
                  </span>
                </div>
                
                <h2 className="text-6xl md:text-8xl font-black text-white leading-none animate-slide-up tracking-tighter">
                  WIN <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">BIG</span> IN <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">WEB3</span> STYLE
                </h2>
                
                <p className="text-lg md:text-xl text-gray-400 leading-relaxed max-w-xl mx-auto lg:mx-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                  Experience the future of lotteries. Fully decentralized, provably fair, and instant payouts via smart contracts.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
                  <Button
                    size="lg"
                    onClick={scrollToPlay}
                    className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg px-8 py-6 w-full sm:w-auto shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all hover:scale-105"
                  >
                    Start Playing
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 py-6 border-white/10 text-white hover:bg-white/5 w-full sm:w-auto backdrop-blur-sm"
                  >
                    Check Winners
                  </Button>
                </div>
              </div>

              <div className="h-[500px] lg:h-[700px] w-full relative animate-fade-in order-first lg:order-last perspective-1000">
                 <LotteryMachine3D onInteract={scrollToPlay} className="w-full h-full cursor-pointer drop-shadow-2xl" />
              </div>
            </div>
          </section>

          {/* Stats Section */}
          <StatsSection />

          {/* Play Section */}
          <section id="play-section" className="py-16">
            <NumberSelector />
          </section>

          {/* Features Section */}
          <FeaturesSection />

          {/* How It Works */}
          <HowItWorks />

          {/* Prize Structure */}
          <PrizeStructure />

          {/* Recent Winners */}
          <RecentWinners />

          {/* Call to Action */}
          <section className="py-16 animate-fade-in">
            <div className="max-w-4xl mx-auto text-center bg-gradient-to-br from-primary/10 via-accent/10 to-primary/10 rounded-3xl p-12 border-2 border-primary/20 shadow-2xl">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Ready to Try Your Luck?
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join thousands of players worldwide. Connect your wallet and start playing in under 60 seconds.
              </p>
              <Button
                size="lg"
                onClick={scrollToPlay}
                className="bg-gradient-to-r from-primary to-lottery-selected hover:shadow-xl transition-all duration-300 hover:scale-105 text-lg px-10 py-6"
              >
                Get Started Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </section>
        </main>

        <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <span className="font-bold text-foreground">Blockchain Lottery</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  The most transparent and fair lottery platform on the blockchain.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-foreground mb-4">Platform</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><a href="#" className="hover:text-primary transition-colors">How to Play</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Prize Structure</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Recent Draws</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Statistics</a></li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-foreground mb-4">Resources</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><a href="#" className="hover:text-primary transition-colors">Documentation</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Smart Contract</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Audit Report</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Whitepaper</a></li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-foreground mb-4">Community</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><a href="#" className="hover:text-primary transition-colors">Discord</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Twitter</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Telegram</a></li>
                  <li><a href="#" className="hover:text-primary transition-colors">Medium</a></li>
                </ul>
              </div>
            </div>
            
            <div className="pt-8 border-t border-border text-center">
              <p className="text-sm text-muted-foreground">
                © 2024 Blockchain Lottery. Powered by Ethereum & Chainlink VRF. All draws are provably fair and transparent.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
