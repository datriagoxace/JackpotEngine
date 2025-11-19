# 🎰 Quantum Jackpot Engine - FHE-Powered Lottery

> **Fully Homomorphic Encryption (FHE) Decentralized Lottery System based on Zama fhEVM**

Quantum Jackpot Engine is a revolutionary Web3 lottery platform that leverages **Fully Homomorphic Encryption (FHE)** to solve the privacy issues of traditional blockchain lotteries. It allows users to purchase encrypted tickets on-chain, where the numbers remain stored as ciphertext until the user voluntarily reveals them after the draw. This not only ensures fairness but also eliminates MEV attacks such as "front-running" or "peeking".

## 🌟 Key Features

*   **🔒 Privacy First**:
    *   Users' 6 selected numbers (1-49) are encrypted as `euint8` using the fhEVM SDK on the frontend.
    *   Only encrypted data is stored on-chain; no one (including miners, nodes, or developers) can see the user's real numbers.
*   **🤖 Fully Decentralized**:
    *   **Ownerless**: The contract has no `onlyOwner` modifiers; all logic runs automatically.
    *   **Automated Operations**: Anyone can trigger the draw (`finalizeRound`), and the system sustains itself through incentive mechanisms.
*   **🔄 Auto-Rolling Rounds**:
    *   Each round lasts exactly 7 days, with the current round calculated automatically based on the `genesisTimestamp`.
    *   No manual deployment of new contracts is needed; the system "lazy loads" the next round.
*   **💰 On-Chain Settlement**:
    *   After the draw, winners submit "Plaintext Numbers + Salt" for a Zero-Knowledge-style verification.
    *   The contract automatically verifies the Commitment, confirms the win, and distributes the prize.
    *   **Refund Mechanism**: If there are no winners in a round, all ticket holders can claim a full refund.

---

## ⚙️ Mechanism

### 1. Purchase Phase
The user selects 6 numbers (1-49) on the frontend.
1.  **Local Encryption**: The frontend uses the fhEVM SDK to encrypt these 6 numbers, generating `ciphertext` and a Zero-Knowledge `proof`.
2.  **Commitment Generation**: The frontend also generates a random `salt` and calculates `commitment = keccak256(numbers, salt)`.
3.  **On-Chain Submission**: The user calls `acquireReplicaTicket`, submitting the ciphertext, proof, and commitment. The contract verifies the proof and stores the ciphertext. **At this point, the real numbers are unknown on-chain.**

### 2. Draw Phase
When the current round time ends (`block.timestamp >= endTime`):
1.  **Trigger Draw**: Any user can call `finalizeRound`.
2.  **Randomness Generation**: The contract generates 6 unique winning numbers using on-chain entropy (`blockhash`, `timestamp`, `prizePool`, etc.).
    *   *Note: For production, integration with Chainlink VRF or Zama's Encrypted RNG service is recommended.*
3.  **State Lock**: The current round status becomes `drawn = true`, and the next round is automatically initialized.

### 3. Reveal & Claim
1.  **Local Check**: The user's frontend automatically downloads the winning numbers and compares them with the locally stored real numbers.
2.  **Reveal Verification**: Winning users call `revealTicket`, submitting their real numbers and `salt`.
    *   The contract calculates `keccak256(submittedNumbers, salt)` to check if it matches the stored `commitment`.
    *   The contract verifies if the numbers match the winning numbers.
3.  **Claim Prize**: Upon successful verification, the user calls `claimPrize`, and the contract automatically transfers the `prizePool / winnerCount`.

---

## 🏗️ Technical Architecture

### Sequence Diagram

```mermaid
sequenceDiagram
    participant User as 👤 User (Frontend)
    participant SDK as 🔐 fhEVM SDK
    participant Contract as 📜 JackpotEngine.sol
    participant Network as 🌐 Blockchain Network

    Note over User, Contract: Round N (7 Days)

    User->>User: Select 6 Numbers
    User->>SDK: Encrypt Numbers (FHE)
    SDK-->>User: Ciphertext + Proof
    User->>User: Generate Salt & Commitment
    User->>Contract: acquireReplicaTicket(Ciphers, Proofs, Commitment)
    Contract->>Contract: Verify Proofs & Store Ticket
    Contract-->>User: Emit TicketPurchased

    Note over User, Contract: Round Ends

    User->>Contract: finalizeRound(roundId) (Anyone can call)
    Contract->>Contract: Generate Winning Numbers (RNG)
    Contract->>Contract: Set drawn = true
    Contract-->>User: Emit RoundDrawn

    Note over User, Contract: Claim Phase

    User->>User: Check if won (Local)
    User->>Contract: revealTicket(Numbers, Salt)
    Contract->>Contract: Verify Commitment & Numbers
    Contract->>Contract: Mark isWinner = true
    
    User->>Contract: claimPrize()
    Contract->>User: Transfer ETH (Prize)
```

### Contract Dependencies

*   **@fhevm/solidity**: Core library providing `FHE` operations (e.g., `FHE.fromExternal`) and encrypted data types (`euint8`).
*   **SimpleReentrancyGuard**: Prevents reentrancy attacks to secure funds.
*   **ZamaEthereumConfig**: Base configuration for the Zama network.

---

## 📦 Smart Contract Details

### `JackpotEngine.sol`

| Function | Visibility | Description |
| :--- | :--- | :--- |
| `acquireReplicaTicket` | Public | **Purchase**. Accepts encrypted numbers and commitment, verifies ZK Proof, and stores the ticket. |
| `finalizeRound` | Public | **Draw**. Callable by anyone. Generates winning numbers and ends the current round. |
| `revealTicket` | Public | **Reveal**. Verifies if the plaintext numbers submitted by the user match the on-chain commitment and checks for a win. |
| `claimPrize` | Public | **Claim**. Distributes the prize to verified winners. |
| `claimRefund` | Public | **Refund**. Allows users to refund their ticket price if there are no winners in the round. |
| `_generateWinningNumbers` | Internal | **RNG**. Generates 6 unique random numbers (1-49). |

---

## 🚀 Quick Start

### Prerequisites
*   Node.js v18+
*   pnpm (recommended) or npm
*   MetaMask (configured for Zama Devnet or Sepolia)

### 1. Install Dependencies
```bash
# Backend/Contract dependencies
pnpm install

# Frontend dependencies
cd frontend
pnpm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your private key:
```bash
cp .env.example .env
# Edit .env and add PRIVATE_KEY
```

### 3. Compile & Deploy
```bash
# Compile contracts
npx hardhat compile

# Deploy to network (default is Zama Devnet or Sepolia)
npx hardhat run scripts/deploy.ts --network <network_name>
```

### 4. Start Frontend
```bash
cd frontend
pnpm dev
```
Visit `http://localhost:5173` to experience the app.

---

## 🔒 Security Considerations

1.  **Commitment Scheme**:
    *   To prevent users from "forging" a winning encrypted number after the draw (although FHE is hard to reverse, this adds double insurance), we introduced a Hash Commitment.
    *   Users must submit `Hash(Numbers + Salt)` when purchasing a ticket.
    *   When revealing, they must submit the original `Numbers` and `Salt`, and the contract verifies the hash consistency. This ensures users cannot deny or tamper with the numbers they originally purchased.

2.  **Reentrancy Protection**:
    *   All functions involving fund transfers (`claimPrize`, `claimRefund`) use the `nonReentrant` modifier.

3.  **Lazy Initialization**:
    *   Rounds are not pre-created but are dynamically calculated based on timestamps. This avoids expensive loop initialization costs and ensures the system can run indefinitely.

---

## 📄 License

MIT License
