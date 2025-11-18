import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WalletConnect } from '@/components/WalletConnect';
import { useAccount } from 'wagmi';
import {
  useCurrentRoundId,
  useRoundInfo,
  useTicketBuyer,
  useRevealTicket,
  useClaimPrize,
  useClaimRefund,
} from '@/hooks/useJackpotEngine';
import { formatEther } from 'viem';
import { Ticket, Trophy, Eye, Gift, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface StoredTicket {
  roundId: string;
  ticketIndex: string;
  numbers: number[];
  salt: string;
  revealed: boolean;
}

export default function MyTickets() {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const [myTickets, setMyTickets] = useState<StoredTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<StoredTicket | null>(null);
  const { data: currentRoundId } = useCurrentRoundId();

  const { revealTicket, isLoading: isRevealing } = useRevealTicket();
  const { claimPrize, isLoading: isClaiming } = useClaimPrize();
  const { claimRefund, isLoading: isRefunding } = useClaimRefund();

  // Load tickets from localStorage
  useEffect(() => {
    if (!address) {
      setMyTickets([]);
      return;
    }

    const stored = localStorage.getItem(`tickets_${address}`);
    if (stored) {
      try {
        setMyTickets(JSON.parse(stored));
      } catch (err) {
        console.error('Failed to load tickets:', err);
      }
    }
  }, [address]);

  const handleReveal = async (ticket: StoredTicket) => {
    try {
      await revealTicket({
        roundId: BigInt(ticket.roundId),
        ticketIndex: BigInt(ticket.ticketIndex),
        numbers: ticket.numbers as any,
        salt: ticket.salt as `0x${string}`,
      });

      // Mark as revealed
      const updated = myTickets.map((t) =>
        t.roundId === ticket.roundId && t.ticketIndex === ticket.ticketIndex
          ? { ...t, revealed: true }
          : t
      );
      setMyTickets(updated);
      localStorage.setItem(`tickets_${address}`, JSON.stringify(updated));
      toast.success('Ticket revealed successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to reveal ticket');
    }
  };

  const handleClaimPrize = async (ticket: StoredTicket) => {
    try {
      await claimPrize(BigInt(ticket.roundId), BigInt(ticket.ticketIndex));
      toast.success('Prize claimed successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to claim prize');
    }
  };

  const handleClaimRefund = async (ticket: StoredTicket) => {
    try {
      await claimRefund(BigInt(ticket.roundId), BigInt(ticket.ticketIndex));
      toast.success('Refund claimed successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to claim refund');
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-background/95 to-background/90">
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border shadow-sm">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-20">
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Blockchain Lottery</h1>
                  <p className="text-xs text-muted-foreground">Provably Fair • Decentralized</p>
                </div>
              </div>
              <WalletConnect />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-16">
          <Card className="max-w-2xl mx-auto p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-6">
              Please connect your wallet to view your lottery tickets
            </p>
            <WalletConnect />
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background/95 to-background/90">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Blockchain Lottery</h1>
                <p className="text-xs text-muted-foreground">Provably Fair • Decentralized</p>
              </div>
            </div>
            <WalletConnect />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">My Tickets</h1>
            <p className="text-muted-foreground mb-3">
              View, reveal, and claim prizes for your lottery tickets
            </p>
            <Card className="p-4 bg-blue-500/10 border-blue-500/30">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-200">
                  <p className="font-semibold mb-1">🔐 Privacy Protection</p>
                  <p className="text-blue-300/90">
                    Your lottery numbers are encrypted using FHE (Fully Homomorphic Encryption) and stored on-chain.
                    They will only be visible after you reveal them following the draw. This ensures complete fairness and privacy.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {myTickets.length === 0 ? (
            <Card className="p-12 text-center">
              <Ticket className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">No Tickets Yet</h2>
              <p className="text-muted-foreground mb-6">
                You haven't purchased any lottery tickets yet
              </p>
              <Button onClick={() => navigate('/')}>
                Buy Your First Ticket
              </Button>
            </Card>
          ) : (
            <div className="grid gap-6">
              {myTickets.map((ticket, index) => (
                <TicketCard
                  key={`${ticket.roundId}-${ticket.ticketIndex}`}
                  ticket={ticket}
                  onReveal={() => handleReveal(ticket)}
                  onClaimPrize={() => handleClaimPrize(ticket)}
                  onClaimRefund={() => handleClaimRefund(ticket)}
                  isRevealing={isRevealing}
                  isClaiming={isClaiming}
                  isRefunding={isRefunding}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function TicketCard({
  ticket,
  onReveal,
  onClaimPrize,
  onClaimRefund,
  isRevealing,
  isClaiming,
  isRefunding,
}: {
  ticket: StoredTicket;
  onReveal: () => void;
  onClaimPrize: () => void;
  onClaimRefund: () => void;
  isRevealing: boolean;
  isClaiming: boolean;
  isRefunding: boolean;
}) {
  const { roundInfo } = useRoundInfo(BigInt(ticket.roundId));

  const isRoundDrawn = roundInfo?.drawn || false;
  const hasWinners = roundInfo ? roundInfo.winnerCount > 0n : false;
  const winningNumbers = roundInfo?.winningNumbers || [];

  // Check if this ticket is a winner (simple check - all numbers match)
  const isWinner =
    ticket.revealed &&
    winningNumbers.length === 6 &&
    ticket.numbers.every((num) => winningNumbers.includes(num));

  return (
    <Card className="p-6 hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">
              Round #{Number(ticket.roundId) + 1} • Ticket #{ticket.ticketIndex}
            </h3>
            {isWinner && (
              <div className="px-3 py-1 bg-lottery-gold/20 text-lottery-gold rounded-full text-sm font-semibold">
                WINNER!
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {ticket.revealed ? (
              // Show actual numbers after reveal
              ticket.numbers.map((num) => (
                <div
                  key={num}
                  className="w-10 h-10 rounded-full bg-lottery-selected text-primary-foreground font-bold text-sm flex items-center justify-center"
                >
                  {num}
                </div>
              ))
            ) : (
              // Show encrypted placeholder before reveal
              <>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-muted border-2 border-dashed border-muted-foreground/30 font-bold text-sm flex items-center justify-center relative overflow-hidden"
                  >
                    <span className="text-muted-foreground/50 text-xs">🔒</span>
                  </div>
                ))}
                <div className="flex items-center gap-2 text-sm text-muted-foreground ml-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>Encrypted - Reveal after draw</span>
                </div>
              </>
            )}
          </div>

          {isRoundDrawn && winningNumbers.length > 0 && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground mb-2">Winning Numbers:</p>
              <div className="flex flex-wrap gap-2">
                {winningNumbers.map((num) => (
                  <div
                    key={num}
                    className="w-10 h-10 rounded-full bg-lottery-gold text-white font-bold text-sm flex items-center justify-center"
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>
          )}

          {roundInfo && (
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Prize Pool: {formatEther(roundInfo.prizePool)} ETH</p>
              <p>Status: {isRoundDrawn ? 'Drawn' : 'Active'}</p>
              {isRoundDrawn && <p>Winners: {Number(roundInfo.winnerCount)}</p>}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {!isRoundDrawn && (
            <Button variant="outline" disabled>
              Awaiting Draw
            </Button>
          )}

          {isRoundDrawn && !ticket.revealed && (
            <Button onClick={onReveal} disabled={isRevealing}>
              {isRevealing ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Revealing...
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  Reveal Ticket
                </>
              )}
            </Button>
          )}

          {isRoundDrawn && ticket.revealed && isWinner && (
            <Button onClick={onClaimPrize} disabled={isClaiming} className="bg-lottery-gold hover:bg-lottery-gold/90">
              {isClaiming ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Claiming...
                </>
              ) : (
                <>
                  <Trophy className="mr-2 h-4 w-4" />
                  Claim Prize
                </>
              )}
            </Button>
          )}

          {isRoundDrawn && ticket.revealed && !hasWinners && (
            <Button onClick={onClaimRefund} disabled={isRefunding} variant="outline">
              {isRefunding ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Gift className="mr-2 h-4 w-4" />
                  Claim Refund
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
