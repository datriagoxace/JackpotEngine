import { Card } from '@/components/ui/card';
import { Wallet, Grid3x3, Lock, Sparkles, Eye, Trophy, Play, Film } from 'lucide-react';
import { useEffect } from 'react';

const steps = [
  {
    icon: Wallet,
    title: '1. Connect Wallet',
    description: 'Connect your Web3 wallet to Sepolia testnet. Supports MetaMask, Coinbase Wallet, and more via RainbowKit.',
    color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    borderColor: 'border-blue-500/20',
  },
  {
    icon: Grid3x3,
    title: '2. Pick Numbers',
    description: 'Choose 6 numbers between 1-49, or use Quick Pick. Your selection is cryptographically committed.',
    color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    borderColor: 'border-purple-500/20',
  },
  {
    icon: Lock,
    title: '3. FHE Encryption',
    description: 'Numbers are encrypted using Fully Homomorphic Encryption before being submitted on-chain. Complete privacy guaranteed.',
    color: 'bg-green-500/10 text-green-600 dark:text-green-400',
    borderColor: 'border-green-500/20',
    highlight: true,
  },
  {
    icon: Sparkles,
    title: '4. Wait for Draw',
    description: 'After 7 days, winning numbers are randomly generated on-chain using cryptographically secure randomness.',
    color: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
    borderColor: 'border-yellow-500/20',
  },
  {
    icon: Eye,
    title: '5. Reveal Ticket',
    description: 'After the draw, reveal your encrypted ticket to check if you won. Your original commitment proves the numbers weren\'t changed.',
    color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    borderColor: 'border-orange-500/20',
  },
  {
    icon: Trophy,
    title: '6. Claim Prize',
    description: 'If you win, claim your share of the prize pool directly to your wallet. Instant payout, no intermediaries.',
    color: 'bg-lottery-gold/10 text-lottery-gold',
    borderColor: 'border-lottery-gold/20',
  },
];

export const HowItWorks = () => {
  // Handle anchor link navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#How-It-Works') {
        const element = document.getElementById('How-It-Works');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    // Check hash on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <section className="py-16 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-4">How It Works</h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Privacy-preserving lottery powered by Zama's Fully Homomorphic Encryption
        </p>
      </div>

      {/* Video Tutorial */}
      <div id="How-It-Works" className="max-w-4xl mx-auto mb-12 scroll-mt-20">
        <Card className="overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-purple-500/5 to-blue-500/5 backdrop-blur-sm">
          <div className="relative aspect-video bg-black">
            <video
              controls
              className="w-full h-full"
              poster="/vedio-poster.jpg"
            >
              <source src="/vedio.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Video info bar */}
          <div className="p-4 bg-card/50 backdrop-blur-sm border-t border-border/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Lock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Complete Walkthrough</h4>
                <p className="text-xs text-muted-foreground">Learn how FHE encryption protects your lottery picks</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
              <span className="px-2 py-1 bg-muted rounded">Beginner Friendly</span>
              <span className="px-2 py-1 bg-muted rounded">Demo</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {steps.map((step, index) => (
          <Card
            key={step.title}
            className={`p-6 bg-card/90 backdrop-blur-sm border-2 ${step.borderColor} hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group relative overflow-hidden ${
              step.highlight ? 'ring-2 ring-primary/20' : ''
            }`}
          >
            {step.highlight && (
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                FHE Magic ✨
              </div>
            )}
            <div className={`w-14 h-14 rounded-xl ${step.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
              <step.icon className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
          </Card>
        ))}
      </div>

      {/* Privacy Explainer */}
      <Card className="mt-12 p-8 bg-gradient-to-br from-primary/5 via-purple-500/5 to-blue-500/5 backdrop-blur-sm border-2 border-primary/20 max-w-4xl mx-auto">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-3">Why FHE Matters</h3>
          <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Unlike traditional lotteries, your numbers remain <span className="font-semibold text-foreground">completely private</span> until you choose to reveal them.
            Fully Homomorphic Encryption allows the smart contract to verify your numbers match without ever decrypting them.
            This ensures <span className="font-semibold text-foreground">true fairness</span> - no one can see what numbers you picked until after the draw.
          </p>
        </div>
      </Card>
    </section>
  );
};
