import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { useAccount } from 'wagmi';
import {
  useCurrentRoundId,
  useRoundInfo,
  usePurchaseTicket,
  formatTimeRemaining
} from '@/hooks/useJackpotEngine';
import { formatEther } from 'viem';
import { Loader2, Sparkles, Zap, RefreshCw } from 'lucide-react';

const TOTAL_NUMBERS = 49;
const REQUIRED_SELECTIONS = 6;

export const NumberSelector = () => {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  const { address, isConnected } = useAccount();
  const { data: currentRoundId, isLoading: isLoadingRoundId, error: roundIdError } = useCurrentRoundId();
  const { roundInfo, isLoading: isLoadingRoundInfo, error: roundInfoError } = useRoundInfo(currentRoundId);
  const { purchaseTicket, isLoading, isEncrypting, encryptionProgress, isConfirming, isSuccess, error, hash } = usePurchaseTicket();

  // Log errors for debugging
  if (roundIdError) {
    console.error('Error loading round ID:', roundIdError);
  }
  if (roundInfoError) {
    console.error('Error loading round info:', roundInfoError);
  }

  // Update countdown timer
  useEffect(() => {
    if (!roundInfo) return;

    const updateTimer = () => {
      const now = BigInt(Math.floor(Date.now() / 1000));
      const endTime = roundInfo.endTime;

      if (now >= endTime) {
        setTimeRemaining(0);
      } else {
        setTimeRemaining(Number(endTime - now));
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [roundInfo]);

  // Show transaction confirmation status
  useEffect(() => {
    if (hash && isConfirming) {
      const explorerUrl = `https://sepolia.etherscan.io/tx/${hash}`;
      toast.loading('Confirming transaction...', {
        id: 'tx-confirming',
        description: (
          <div className="flex flex-col gap-1">
            <p className="text-xs text-muted-foreground">Please wait for blockchain confirmation</p>
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View on Etherscan →
            </a>
          </div>
        ),
        duration: Infinity,
      });
    }
  }, [hash, isConfirming]);

  // Reset form on success
  useEffect(() => {
    if (isSuccess && hash) {
      toast.dismiss('tx-confirming');
      setSelectedNumbers([]);

      const explorerUrl = `https://sepolia.etherscan.io/tx/${hash}`;
      toast.success('Ticket purchased successfully!', {
        description: (
          <div className="flex flex-col gap-2">
            <p className="text-sm">🔐 Your numbers are encrypted on-chain.</p>
            <p className="text-xs text-muted-foreground">Check "My Tickets" to reveal after the draw.</p>
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
            >
              View Transaction on Etherscan →
            </a>
          </div>
        ),
        duration: 8000,
      });
    }
  }, [isSuccess, hash]);

  // Show error
  useEffect(() => {
    if (error) {
      toast.error(error.message || 'Failed to purchase ticket');
    }
  }, [error]);

  // Show encryption progress
  useEffect(() => {
    if (encryptionProgress) {
      const { current, total, currentNumber } = encryptionProgress;
      toast.loading(
        `Encrypting number ${current}/${total}: ${currentNumber}`,
        {
          id: 'encryption-progress',
          description: 'Please wait while we secure your numbers...',
          duration: Infinity,
        }
      );
    } else {
      toast.dismiss('encryption-progress');
    }
  }, [encryptionProgress]);

  const toggleNumber = (num: number) => {
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter((n) => n !== num));
    } else {
      if (selectedNumbers.length >= REQUIRED_SELECTIONS) {
        toast.error(`You can only select ${REQUIRED_SELECTIONS} numbers`);
        return;
      }
      setSelectedNumbers([...selectedNumbers, num].sort((a, b) => a - b));
    }
  };

  const handlePurchase = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet');
      return;
    }

    if (selectedNumbers.length !== REQUIRED_SELECTIONS) {
      toast.error(`Please select exactly ${REQUIRED_SELECTIONS} numbers`);
      return;
    }

    if (currentRoundId === undefined) {
      toast.error('Loading round information... Please wait');
      console.log('currentRoundId is undefined, isLoading:', isLoadingRoundId);
      return;
    }

    if (!roundInfo) {
      toast.error('Loading round data... Please wait');
      console.log('roundInfo is undefined, isLoading:', isLoadingRoundInfo);
      return;
    }

    if (timeRemaining <= 0) {
      toast.error('Current round has ended');
      return;
    }

    try {
      await purchaseTicket({
        roundId: currentRoundId,
        numbers: selectedNumbers,
        ticketPrice: roundInfo.ticketPrice,
      });
    } catch (err) {
      console.error('Purchase error:', err);
    }
  };

  const handleQuickPick = () => {
    const numbers: number[] = [];
    while (numbers.length < REQUIRED_SELECTIONS) {
      const random = Math.floor(Math.random() * TOTAL_NUMBERS) + 1;
      if (!numbers.includes(random)) {
        numbers.push(random);
      }
    }
    setSelectedNumbers(numbers.sort((a, b) => a - b));
    toast.success('Lucky numbers selected!');
  };

  const handleClear = () => {
    setSelectedNumbers([]);
  };

  const ticketPriceDisplay = roundInfo
    ? `${formatEther(roundInfo.ticketPrice)} ETH`
    : '0.001 ETH';

  const isDataLoading = isLoadingRoundId || isLoadingRoundInfo;
  const hasError = roundIdError || roundInfoError;

  const isPurchaseDisabled =
    !isConnected ||
    selectedNumbers.length !== REQUIRED_SELECTIONS ||
    isLoading ||
    isDataLoading ||
    timeRemaining <= 0 ||
    !roundInfo;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-fade-in relative">
      {/* Decorative Background Elements */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Error Banner */}
      {hasError && (
        <Card className="p-4 bg-red-500/10 border-red-500/30 border">
          <p className="text-red-400 text-sm text-center">
            ⚠️ Unable to connect to contract. Please check your network connection and make sure you're on Sepolia testnet.
          </p>
        </Card>
      )}

      <Card className="relative overflow-hidden border-0 bg-black/60 backdrop-blur-xl shadow-2xl rounded-3xl">
        {/* Cyberpunk Header Line */}
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />
        
        <div className="p-8 md:p-10 space-y-8">
          <div className="text-center space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full mb-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-bold text-cyan-400 tracking-wider uppercase">
                {isLoadingRoundId || isLoadingRoundInfo ? (
                  'Loading...'
                ) : timeRemaining > 0 ? (
                  `Next Draw in ${formatTimeRemaining(timeRemaining)}`
                ) : (
                  'Round Ended'
                )}
              </span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-white tracking-tight">
              SELECT NUMBERS
            </h2>
            
            <div className="flex items-center justify-center gap-6 text-sm font-medium text-gray-400">
               <span className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
                 Choose {REQUIRED_SELECTIONS} of {TOTAL_NUMBERS}
               </span>
               <span className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
                 Price: <span className="text-cyan-400">{ticketPriceDisplay}</span>
               </span>
            </div>
          </div>

          {/* Number Grid */}
          <div className="grid grid-cols-7 gap-3 sm:gap-4 p-6 bg-black/30 rounded-2xl border border-white/5">
            {Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1).map((num) => {
              const isSelected = selectedNumbers.includes(num);
              return (
                <button
                  key={num}
                  onClick={() => toggleNumber(num)}
                  className={`
                    relative group aspect-square rounded-xl font-bold text-lg sm:text-xl
                    transition-all duration-300 ease-out
                    ${isSelected
                      ? 'text-black scale-105 shadow-[0_0_20px_rgba(34,211,238,0.5)]'
                      : 'text-cyan-500/50 hover:text-cyan-300 hover:bg-cyan-950/30 hover:scale-110'
                    }
                  `}
                >
                  {/* Button Background */}
                  <div className={`
                    absolute inset-0 rounded-xl transition-all duration-300
                    ${isSelected 
                      ? 'bg-gradient-to-br from-cyan-400 to-blue-500 opacity-100' 
                      : 'bg-white/5 border border-white/10 group-hover:border-cyan-500/50'
                    }
                  `} />
                  
                  {/* Number Text */}
                  <span className="relative z-10">{num}</span>
                </button>
              );
            })}
          </div>

          {/* Controls & Status */}
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-white/5 p-6 rounded-2xl border border-white/5">
             {/* Selected Display */}
             <div className="flex flex-wrap gap-2 items-center justify-center md:justify-start min-h-[40px]">
                {selectedNumbers.length > 0 ? (
                  selectedNumbers.map((num) => (
                    <div
                      key={num}
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-bold shadow-[0_0_10px_rgba(34,211,238,0.1)]"
                    >
                      {num}
                    </div>
                  ))
                ) : (
                  <span className="text-gray-500 text-sm italic">Select numbers to start...</span>
                )}
             </div>

             {/* Action Buttons */}
             <div className="flex gap-3 w-full md:w-auto">
                <Button
                  onClick={handleQuickPick}
                  variant="outline"
                  className="flex-1 bg-transparent border-white/10 text-gray-300 hover:bg-white/5 hover:text-white hover:border-white/20"
                >
                  <Zap className="w-4 h-4 mr-2 text-yellow-400" />
                  Quick
                </Button>
                
                <Button
                  onClick={handleClear}
                  variant="outline"
                  className="bg-transparent border-white/10 text-gray-300 hover:bg-white/5 hover:text-white hover:border-white/20"
                  disabled={selectedNumbers.length === 0}
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
                
                <Button
                  onClick={handlePurchase}
                  disabled={isPurchaseDisabled}
                  className={`
                    flex-1 min-w-[160px] font-bold text-lg
                    bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500
                    text-white shadow-lg shadow-cyan-500/20
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-300
                  `}
                >
                  {isEncrypting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Encrypting...
                    </>
                  ) : isConfirming ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Confirming...
                    </>
                  ) : isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Buy Ticket
                      <Sparkles className="ml-2 h-5 w-5 text-yellow-300" />
                    </>
                  )}
                </Button>
             </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
