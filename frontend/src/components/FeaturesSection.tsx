import { Card } from '@/components/ui/card';
import { Shield, Lock, Eye, Code, Coins, Timer } from 'lucide-react';

const features = [
  {
    icon: Lock,
    title: 'FHE Privacy',
    description: 'Your lottery numbers are encrypted with Fully Homomorphic Encryption. Nobody can see your picks until you reveal them after the draw.',
    gradient: 'from-purple-500 to-purple-600',
    iconBg: 'bg-purple-500/10',
    textColor: 'text-purple-600 dark:text-purple-400',
  },
  {
    icon: Shield,
    title: 'Cryptographic Proofs',
    description: 'Commitment schemes ensure numbers can\'t be changed after submission. Your original picks are cryptographically proven.',
    gradient: 'from-blue-500 to-blue-600',
    iconBg: 'bg-blue-500/10',
    textColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    icon: Eye,
    title: 'Transparent Draws',
    description: 'Winning numbers generated on-chain with verifiable randomness. All draws are public and auditable on Sepolia Etherscan.',
    gradient: 'from-green-500 to-green-600',
    iconBg: 'bg-green-500/10',
    textColor: 'text-green-600 dark:text-green-400',
  },
  {
    icon: Code,
    title: 'Smart Contract',
    description: 'Fully automated lottery powered by Solidity smart contracts. No operators, no trust required - code is law.',
    gradient: 'from-orange-500 to-orange-600',
    iconBg: 'bg-orange-500/10',
    textColor: 'text-orange-600 dark:text-orange-400',
  },
  {
    icon: Coins,
    title: 'Fair Prize Pool',
    description: '100% of ticket sales go to the prize pool. Winners split the pool equally. No hidden fees, completely transparent.',
    gradient: 'from-yellow-500 to-yellow-600',
    iconBg: 'bg-yellow-500/10',
    textColor: 'text-yellow-600 dark:text-yellow-400',
  },
  {
    icon: Timer,
    title: 'Weekly Rounds',
    description: 'New lottery rounds every 7 days. Automatic draws triggered on-chain. No manual intervention needed.',
    gradient: 'from-red-500 to-red-600',
    iconBg: 'bg-red-500/10',
    textColor: 'text-red-600 dark:text-red-400',
  },
];

export const FeaturesSection = () => {
  return (
    <section className="py-16 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-4">Powered by Zama Technology</h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          First-ever privacy-preserving lottery using Fully Homomorphic Encryption on Ethereum
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <Card
            key={feature.title}
            className="p-6 bg-card/90 backdrop-blur-sm border-2 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`w-14 h-14 rounded-xl ${feature.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
              <feature.icon className={`w-7 h-7 ${feature.textColor}`} />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
          </Card>
        ))}
      </div>

      {/* Technology Stack */}
      <Card className="mt-12 p-8 bg-gradient-to-br from-primary/10 to-purple-500/10 backdrop-blur-sm border-2 border-primary/20 max-w-4xl mx-auto">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-foreground mb-6">Built With</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="px-4 py-2 bg-background/50 rounded-lg border border-border">
              <p className="font-semibold text-sm">Zama fhEVM</p>
            </div>
            <div className="px-4 py-2 bg-background/50 rounded-lg border border-border">
              <p className="font-semibold text-sm">Solidity ^0.8.24</p>
            </div>
            <div className="px-4 py-2 bg-background/50 rounded-lg border border-border">
              <p className="font-semibold text-sm">Sepolia Testnet</p>
            </div>
            <div className="px-4 py-2 bg-background/50 rounded-lg border border-border">
              <p className="font-semibold text-sm">React + TypeScript</p>
            </div>
            <div className="px-4 py-2 bg-background/50 rounded-lg border border-border">
              <p className="font-semibold text-sm">RainbowKit</p>
            </div>
            <div className="px-4 py-2 bg-background/50 rounded-lg border border-border">
              <p className="font-semibold text-sm">Wagmi v2</p>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
};
