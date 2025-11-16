import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
} from "wagmi";
import { useMemo, useState } from "react";
import type { Address } from "viem";
import {
  JACKPOT_ENGINE_ABI,
  JACKPOT_ENGINE_ADDRESS,
  IS_CONTRACT_CONFIGURED,
} from "@/config/contracts";
import { encryptLotteryNumbers, generateCommitment, generateSalt } from "@/lib/fhe";

// Debug log
console.log('[useJackpotEngine] Contract Address:', JACKPOT_ENGINE_ADDRESS);
console.log('[useJackpotEngine] Is Configured:', IS_CONTRACT_CONFIGURED);

// Round info type matching the contract
export type RoundInfo = {
  startTime: bigint;
  endTime: bigint;
  ticketPrice: bigint;
  prizePool: bigint;
  drawn: boolean;
  winningNumbers: number[];
  ticketCount: bigint;
  winnerCount: bigint;
};

// Hook to get current round ID
export function useCurrentRoundId() {
  const result = useReadContract({
    address: JACKPOT_ENGINE_ADDRESS,
    abi: JACKPOT_ENGINE_ABI,
    functionName: "currentRoundId",
    query: {
      enabled: IS_CONTRACT_CONFIGURED,
      refetchInterval: 30_000, // Refetch every 30 seconds
    },
  });

  // Debug logging
  if (result.error) {
    console.error('[useCurrentRoundId] Error:', result.error);
  }
  if (result.data !== undefined) {
    console.log('[useCurrentRoundId] Data:', result.data);
  }

  return result;
}

// Hook to get round information
export function useRoundInfo(roundId?: bigint) {
  const query = useReadContract({
    address: JACKPOT_ENGINE_ADDRESS,
    abi: JACKPOT_ENGINE_ABI,
    functionName: "getRoundInfo",
    args: roundId !== undefined ? [roundId] : undefined,
    query: {
      enabled: roundId !== undefined && IS_CONTRACT_CONFIGURED,
      refetchInterval: 15_000,
    },
  });

  const roundInfo: RoundInfo | undefined = useMemo(() => {
    if (!query.data) return undefined;

    const [
      startTime,
      endTime,
      ticketPrice,
      prizePool,
      drawn,
      winningNumbers,
      ticketCount,
      winnerCount,
    ] = query.data as [
      bigint,
      bigint,
      bigint,
      bigint,
      boolean,
      number[],
      bigint,
      bigint
    ];

    return {
      startTime,
      endTime,
      ticketPrice,
      prizePool,
      drawn,
      winningNumbers: Array.from(winningNumbers),
      ticketCount,
      winnerCount,
    };
  }, [query.data]);

  return {
    ...query,
    roundInfo,
  };
}

// Hook to get ticket buyer for a specific ticket
export function useTicketBuyer(roundId?: bigint, ticketIndex?: bigint) {
  return useReadContract({
    address: JACKPOT_ENGINE_ADDRESS,
    abi: JACKPOT_ENGINE_ABI,
    functionName: "getTicketBuyer",
    args: roundId !== undefined && ticketIndex !== undefined ? [roundId, ticketIndex] : undefined,
    query: {
      enabled:
        roundId !== undefined &&
        ticketIndex !== undefined &&
        IS_CONTRACT_CONFIGURED,
    },
  });
}

// Hook to purchase a lottery ticket
export interface PurchaseTicketParams {
  roundId: bigint;
  numbers: number[];
  ticketPrice: bigint;
}

export function usePurchaseTicket() {
  const { address } = useAccount();
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, data: receipt } = useWaitForTransactionReceipt({ hash });
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [encryptionProgress, setEncryptionProgress] = useState<{
    current: number;
    total: number;
    currentNumber: number;
  } | null>(null);
  const [purchasedTicket, setPurchasedTicket] = useState<{
    numbers: number[];
    salt: `0x${string}`;
    roundId: bigint;
  } | null>(null);

  const purchaseTicket = async ({ roundId, numbers, ticketPrice }: PurchaseTicketParams) => {
    if (!address) throw new Error("Wallet not connected");
    if (numbers.length !== 6) throw new Error("Must select exactly 6 numbers");
    if (new Set(numbers).size !== 6) throw new Error("Numbers must be unique");
    if (numbers.some((n) => n < 1 || n > 49)) {
      throw new Error("Numbers must be between 1 and 49");
    }

    setIsEncrypting(true);
    setEncryptionProgress(null);
    try {
      // Generate salt for commitment
      const salt = generateSalt();

      // Generate commitment
      const commitment = generateCommitment(numbers, salt);

      // Encrypt numbers with progress callback
      const { encryptedHandles, proofs } = await encryptLotteryNumbers(
        numbers,
        address,
        (current, total, currentNumber) => {
          setEncryptionProgress({ current, total, currentNumber });
        }
      );

      // Clear progress after encryption
      setEncryptionProgress(null);

      // Call contract
      const txHash = await writeContractAsync({
        address: JACKPOT_ENGINE_ADDRESS,
        abi: JACKPOT_ENGINE_ABI,
        functionName: "acquireReplicaTicket",
        args: [
          roundId,
          encryptedHandles as any,
          proofs as any,
          commitment,
        ],
        value: ticketPrice,
      });

      // Store ticket info for later reveal (will be saved to localStorage after confirmation)
      setPurchasedTicket({ numbers, salt, roundId });
    } finally {
      setIsEncrypting(false);
      setEncryptionProgress(null);
    }
  };

  // Save to localStorage when transaction is confirmed
  useMemo(() => {
    if (isSuccess && purchasedTicket && address && receipt) {
      // Parse logs to get ticket index from TicketPurchased event
      const ticketPurchasedEvent = receipt.logs.find((log: any) => {
        // TicketPurchased(uint256 indexed roundId, address indexed buyer, uint256 ticketIndex)
        return log.topics[0] === '0x...' // Need to calculate the event signature hash
      });

      // For now, save with a placeholder and let user manually track
      const stored = localStorage.getItem(`tickets_${address}`);
      const tickets = stored ? JSON.parse(stored) : [];

      tickets.push({
        roundId: purchasedTicket.roundId.toString(),
        ticketIndex: "0", // Would parse from event logs in production
        numbers: purchasedTicket.numbers,
        salt: purchasedTicket.salt,
        revealed: false,
      });

      localStorage.setItem(`tickets_${address}`, JSON.stringify(tickets));
      setPurchasedTicket(null);
    }
  }, [isSuccess, purchasedTicket, address, receipt]);

  return {
    purchaseTicket,
    isLoading: isPending || isEncrypting || isConfirming,
    isEncrypting,
    encryptionProgress,
    isConfirming,
    isSuccess,
    error,
    hash,
    purchasedTicket,
  };
}

// Hook to finalize a round (draw winning numbers)
export function useFinalizeRound() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const finalizeRound = async (roundId: bigint) => {
    await writeContractAsync({
      address: JACKPOT_ENGINE_ADDRESS,
      abi: JACKPOT_ENGINE_ABI,
      functionName: "finalizeRound",
      args: [roundId],
    });
  };

  return {
    finalizeRound,
    isLoading: isPending || isConfirming,
    isSuccess,
    hash,
  };
}

// Hook to reveal a ticket
export interface RevealTicketParams {
  roundId: bigint;
  ticketIndex: bigint;
  numbers: number[];
  salt: `0x${string}`;
}

export function useRevealTicket() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const revealTicket = async ({ roundId, ticketIndex, numbers, salt }: RevealTicketParams) => {
    if (numbers.length !== 6) throw new Error("Must provide exactly 6 numbers");

    await writeContractAsync({
      address: JACKPOT_ENGINE_ADDRESS,
      abi: JACKPOT_ENGINE_ABI,
      functionName: "revealTicket",
      args: [roundId, ticketIndex, numbers as any, salt],
    });
  };

  return {
    revealTicket,
    isLoading: isPending || isConfirming,
    isSuccess,
    hash,
  };
}

// Hook to claim prize
export function useClaimPrize() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const claimPrize = async (roundId: bigint, ticketIndex: bigint) => {
    await writeContractAsync({
      address: JACKPOT_ENGINE_ADDRESS,
      abi: JACKPOT_ENGINE_ABI,
      functionName: "claimPrize",
      args: [roundId, ticketIndex],
    });
  };

  return {
    claimPrize,
    isLoading: isPending || isConfirming,
    isSuccess,
    hash,
  };
}

// Hook to claim refund (when no winners)
export function useClaimRefund() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const claimRefund = async (roundId: bigint, ticketIndex: bigint) => {
    await writeContractAsync({
      address: JACKPOT_ENGINE_ADDRESS,
      abi: JACKPOT_ENGINE_ABI,
      functionName: "claimRefund",
      args: [roundId, ticketIndex],
    });
  };

  return {
    claimRefund,
    isLoading: isPending || isConfirming,
    isSuccess,
    hash,
  };
}

// Hook to get total rounds
export function useTotalRounds() {
  return useReadContract({
    address: JACKPOT_ENGINE_ADDRESS,
    abi: JACKPOT_ENGINE_ABI,
    functionName: "totalRounds",
    query: {
      enabled: IS_CONTRACT_CONFIGURED,
    },
  });
}

// Helper hook to get time remaining in current round
export function useRoundTimeRemaining(roundInfo?: RoundInfo) {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useMemo(() => {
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

  return timeRemaining;
}

// Helper to format time remaining
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return "Round ended";

  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);
  const secs = seconds % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

  return parts.join(" ");
}
