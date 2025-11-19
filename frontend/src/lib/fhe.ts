import { bytesToHex, getAddress, keccak256, toBytes } from "viem";
import type { Address } from "viem";
import { JACKPOT_ENGINE_ADDRESS } from "@/config/contracts";

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let fheInstance: any = null;
let initPromise: Promise<any> | null = null;

/**
 * Get SDK from window (loaded via static script tag in HTML)
 * SDK 0.3.0-5 is loaded via static script tag in index.html
 */
const getSDK = (): any => {
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires browser environment");
  }

  // Check for both uppercase and lowercase versions
  const sdk = window.RelayerSDK || window.relayerSDK;

  if (!sdk) {
    throw new Error("RelayerSDK not loaded. Please ensure the script tag is in your HTML.");
  }

  return sdk;
};

/**
 * Get Ethereum provider from multiple sources (supporting different wallets)
 */
const getProvider = () => window.ethereum || window.okxwallet?.provider || window.okxwallet;

/**
 * Initialize FHE instance (singleton pattern with promise caching)
 */
export async function initializeFHE(provider?: any) {
  if (fheInstance) {
    console.log("[FHE] ♻️ Using existing FHE instance");
    return fheInstance;
  }

  if (initPromise) {
    console.log("[FHE] ⏳ Waiting for existing initialization...");
    return initPromise;
  }

  initPromise = (async () => {
    try {
      console.log("[FHE] 🚀 Initializing FHE SDK...");

      const sdk = getSDK();
      const { initSDK, createInstance, SepoliaConfig } = sdk;

      console.log("[FHE] 🔧 SDK found, calling initSDK()...");
      await initSDK();
      console.log("[FHE] ✅ SDK initialized");

      const networkProvider = provider || getProvider();
      if (!networkProvider) {
        throw new Error("No Ethereum provider found. Please connect your wallet first.");
      }

      console.log("[FHE] 🏗️ Creating FHE instance for Sepolia...");
      console.log("[FHE] 📋 Provider info:", {
        type: networkProvider.constructor?.name,
        isMetaMask: networkProvider.isMetaMask,
        chainId: networkProvider.chainId
      });

      const config = { ...SepoliaConfig, network: networkProvider };

      console.log("[FHE] 📞 Calling createInstance with config...");
      fheInstance = await createInstance(config);
      console.log("[FHE] ✅ FHE instance created successfully!");

      return fheInstance;
    } catch (error) {
      console.error("[FHE] ❌ Initialization failed:", error);
      initPromise = null; // Reset promise on error so we can retry
      throw error;
    }
  })();

  return initPromise;
}

/**
 * Get FHE instance if it exists
 */
export const getFHEInstance = (): any => {
  return fheInstance;
};

/**
 * Check if FHE is ready
 */
export const isFheReady = (): boolean => {
  return fheInstance !== null;
};

/**
 * Encrypt 6 lottery numbers (each 1-49) for ticket purchase
 * @param numbers Array of 6 numbers (1-49)
 * @param userAddress User's wallet address
 * @param onProgress Optional callback to report encryption progress
 * @returns Encrypted handles and proofs for each number
 */
export async function encryptLotteryNumbers(
  numbers: number[],
  userAddress: Address,
  onProgress?: (current: number, total: number, currentNumber: number) => void
): Promise<{
  encryptedHandles: `0x${string}`[];
  proofs: `0x${string}`[];
}> {
  console.log("[FHE] 🔐 Starting lottery numbers encryption...");
  console.log("[FHE] 📊 Input:", { numbers, userAddress, contractAddress: JACKPOT_ENGINE_ADDRESS });

  if (numbers.length !== 6) {
    throw new Error("Must provide exactly 6 numbers");
  }

  if (numbers.some((n) => n < 1 || n > 49)) {
    throw new Error("All numbers must be between 1 and 49");
  }

  // Ensure FHE is initialized
  if (!isFheReady()) {
    console.log("[FHE] ⚠️ FHE not initialized, initializing now...");
    await initializeFHE(getProvider());
  }

  const instance = getFHEInstance();
  if (!instance) {
    throw new Error("FHE SDK not initialized");
  }

  try {
    console.log("[FHE] 📝 Creating encrypted inputs for 6 numbers...");
    const contractAddr = getAddress(JACKPOT_ENGINE_ADDRESS);
    const userAddr = getAddress(userAddress);

    const encryptedHandles: `0x${string}`[] = [];
    const proofs: `0x${string}`[] = [];

    // Encrypt each number separately
    for (let i = 0; i < numbers.length; i++) {
      const number = numbers[i];
      console.log(`[FHE] 🔐 Encrypting number ${i + 1}/6: ${number}`);

      // Report progress
      onProgress?.(i + 1, 6, number);

      const input = instance.createEncryptedInput(contractAddr, userAddr);
      input.add8(number);
      const { handles, inputProof } = await input.encrypt();

      const encryptedHandle = bytesToHex(handles[0]) as `0x${string}`;
      const proof = bytesToHex(inputProof) as `0x${string}`;

      encryptedHandles.push(encryptedHandle);
      proofs.push(proof);

      console.log(`[FHE] ✅ Number ${i + 1} encrypted (handle length: ${encryptedHandle.length}, proof length: ${proof.length})`);
    }

    console.log("[FHE] ✅ All 6 numbers encrypted successfully!");

    return {
      encryptedHandles,
      proofs,
    };
  } catch (error) {
    console.error("[FHE] ❌ Encryption failed:", error);
    throw new Error(`Failed to encrypt lottery numbers: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Generate a commitment for the lottery numbers
 * Used to prove the numbers haven't changed when revealing
 * Must match contract's keccak256(abi.encode(clearNumbers, revealSalt))
 * @param numbers Array of 6 numbers
 * @param salt Random salt for commitment
 * @returns Commitment hash
 */
export function generateCommitment(numbers: number[], salt: string): `0x${string}` {
  if (numbers.length !== 6) {
    throw new Error("Must provide exactly 6 numbers");
  }

  // Match Solidity's abi.encode(uint8[6], bytes32) encoding
  // uint8[6] array: each element is padded to 32 bytes
  // bytes32 salt: 32 bytes
  const encoded = new Uint8Array(32 * 6 + 32);

  // Encode each number as uint8 in a 32-byte slot (right-aligned)
  for (let i = 0; i < 6; i++) {
    encoded[32 * i + 31] = numbers[i];
  }

  // Encode salt as bytes32
  const saltBytes = toBytes(salt as `0x${string}`);
  encoded.set(saltBytes, 32 * 6);

  return keccak256(encoded);
}

/**
 * Generate a random salt for commitment
 * @returns Random 32-byte hex string
 */
export function generateSalt(): `0x${string}` {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  return bytesToHex(randomBytes) as `0x${string}`;
}
