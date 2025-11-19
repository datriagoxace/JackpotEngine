import { type Address } from "viem";
import JackpotEngineABI from "./JackpotEngine.abi.json";

// Contract address - will be set after deployment
export const JACKPOT_ENGINE_ADDRESS: Address = "0x96E148D0d1E0Ef195d6323A2eA1EA3a36c4b714d";

export const JACKPOT_ENGINE_ABI = JackpotEngineABI as const;

export const IS_CONTRACT_CONFIGURED = JACKPOT_ENGINE_ADDRESS !== "0x0000000000000000000000000000000000000000";

// Lottery constants
export const ROUND_DURATION = 7 * 24 * 60 * 60; // 7 days in seconds
export const NUMBERS_PER_TICKET = 6;
export const MAX_NUMBER = 49;
