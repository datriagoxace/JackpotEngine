// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint8, externalEuint8 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

abstract contract SimpleReentrancyGuard {
    uint256 private constant _NOT_ENTERED = 1;
    uint256 private constant _ENTERED = 2;
    uint256 private _status = _NOT_ENTERED;

    modifier nonReentrant() {
        require(_status != _ENTERED, "REENTRANCY");
        _status = _ENTERED;
        _;
        _status = _NOT_ENTERED;
    }
}

/// @title QuantumJackpotEngine
/// @notice Trustless weekly lottery with encrypted tickets, public draws, and self-serve prize claims.
contract QuantumJackpotEngine is ZamaEthereumConfig, SimpleReentrancyGuard {
    uint256 public constant ROUND_DURATION = 7 days;
    uint8 public constant NUMBERS_PER_TICKET = 6;
    uint8 public constant MAX_NUMBER = 49;

    struct Ticket {
        address buyer;
        euint8[NUMBERS_PER_TICKET] numbers;
        bytes32 commitment;
        bool revealed;
        bool isWinner;
        bool claimed;
    }

    struct Round {
        uint256 startTime;
        uint256 endTime;
        uint256 ticketPrice;
        uint256 prizePool;
        bool drawn;
        uint8[NUMBERS_PER_TICKET] winningNumbers;
        uint256 winnerCount;
        Ticket[] tickets;
    }

    uint256 public immutable genesisTimestamp;
    uint256 public immutable baseTicketPrice;
    Round[] private rounds;

    event RoundInitialized(uint256 indexed roundId, uint256 startTime, uint256 endTime, uint256 ticketPrice);
    event TicketPurchased(uint256 indexed roundId, address indexed buyer, uint256 ticketIndex);
    event RoundDrawn(uint256 indexed roundId, uint8[NUMBERS_PER_TICKET] winningNumbers);
    event TicketRevealed(uint256 indexed roundId, uint256 indexed ticketIndex, address indexed player, bool isWinner);
    event PrizeClaimed(uint256 indexed roundId, uint256 indexed ticketIndex, address indexed winner, uint256 payout);

    error InvalidRound();
    error InvalidTicket();
    error RoundActive();
    error RoundNotClosed();
    error RoundNotDrawn();
    error RoundAlreadyDrawn();
    error RoundHasWinners();
    error TicketPriceMismatch();
    error TicketNotBuyer();
    error TicketAlreadyRevealed();
    error TicketNotWinner();
    error NothingToClaim();
    error DuplicateNumber();
    error CommitmentMismatch();

    constructor(uint256 _ticketPrice) {
        require(_ticketPrice > 0, "ticket price required");
        baseTicketPrice = _ticketPrice;
        genesisTimestamp = block.timestamp;
        _createRound(0);
    }

    receive() external payable {}

    function currentRoundId() public view returns (uint256) {
        if (block.timestamp < genesisTimestamp) return 0;
        return (block.timestamp - genesisTimestamp) / ROUND_DURATION;
    }

    function acquireReplicaTicket(
        uint256 roundId,
        externalEuint8[NUMBERS_PER_TICKET] calldata encryptedNumbers,
        bytes[NUMBERS_PER_TICKET] calldata proofs,
        bytes32 commitment
    ) external payable nonReentrant {
        _ensureRoundExists(roundId);
        Round storage round = rounds[roundId];
        if (block.timestamp < round.startTime || block.timestamp >= round.endTime) revert RoundActive();
        if (msg.value != round.ticketPrice) revert TicketPriceMismatch();

        Ticket storage ticket = round.tickets.push();
        ticket.buyer = msg.sender;
        ticket.commitment = commitment;

        for (uint256 i = 0; i < NUMBERS_PER_TICKET; i++) {
            ticket.numbers[i] = FHE.fromExternal(encryptedNumbers[i], proofs[i]);
            FHE.allowThis(ticket.numbers[i]);
            FHE.allow(ticket.numbers[i], msg.sender);
        }

        round.prizePool += msg.value;
        emit TicketPurchased(roundId, msg.sender, round.tickets.length - 1);
    }

    function finalizeRound(uint256 roundId) public {
        _ensureRoundExists(roundId);
        Round storage round = rounds[roundId];
        if (block.timestamp < round.endTime) revert RoundNotClosed();
        if (round.drawn) revert RoundAlreadyDrawn();

        uint8[NUMBERS_PER_TICKET] memory numbers = _generateWinningNumbers(roundId);
        round.winningNumbers = numbers;
        round.drawn = true;

        emit RoundDrawn(roundId, numbers);
        _ensureRoundExists(roundId + 1);
    }

    function revealTicket(
        uint256 roundId,
        uint256 ticketIndex,
        uint8[NUMBERS_PER_TICKET] calldata clearNumbers,
        bytes32 revealSalt
    ) external {
        Round storage round = rounds[roundId];
        if (!round.drawn) revert RoundNotDrawn();
        if (ticketIndex >= round.tickets.length) revert InvalidTicket();

        Ticket storage ticket = round.tickets[ticketIndex];
        if (ticket.buyer != msg.sender) revert TicketNotBuyer();
        if (ticket.revealed) revert TicketAlreadyRevealed();

        _validateNumbers(clearNumbers);
        if (keccak256(abi.encode(clearNumbers, revealSalt)) != ticket.commitment) {
            revert CommitmentMismatch();
        }

        ticket.revealed = true;
        bool isWinner = _matchWinningCombination(clearNumbers, round.winningNumbers);
        if (isWinner && !ticket.isWinner) {
            ticket.isWinner = true;
            round.winnerCount += 1;
        }

        emit TicketRevealed(roundId, ticketIndex, msg.sender, isWinner);
    }

    function claimPrize(uint256 roundId, uint256 ticketIndex) external nonReentrant {
        Round storage round = rounds[roundId];
        if (!round.drawn) revert RoundNotDrawn();
        if (ticketIndex >= round.tickets.length) revert InvalidTicket();

        Ticket storage ticket = round.tickets[ticketIndex];
        if (ticket.buyer != msg.sender) revert TicketNotBuyer();
        if (!ticket.isWinner) revert TicketNotWinner();
        if (ticket.claimed) revert NothingToClaim();
        require(round.winnerCount > 0, "no winners");

        uint256 payout = round.prizePool / round.winnerCount;
        ticket.claimed = true;

        (bool success, ) = msg.sender.call{ value: payout }("");
        require(success, "transfer failed");

        emit PrizeClaimed(roundId, ticketIndex, msg.sender, payout);
    }

    function claimRefund(uint256 roundId, uint256 ticketIndex) external nonReentrant {
        Round storage round = rounds[roundId];
        if (!round.drawn) revert RoundNotDrawn();
        if (round.winnerCount != 0) revert RoundHasWinners();
        if (ticketIndex >= round.tickets.length) revert InvalidTicket();

        Ticket storage ticket = round.tickets[ticketIndex];
        if (ticket.buyer != msg.sender) revert TicketNotBuyer();
        if (ticket.claimed) revert NothingToClaim();

        ticket.claimed = true;
        (bool success, ) = msg.sender.call{ value: round.ticketPrice }("");
        require(success, "refund failed");
    }

    function getRoundInfo(uint256 roundId)
        external
        view
        returns (
            uint256 startTime,
            uint256 endTime,
            uint256 ticketPrice,
            uint256 prizePool,
            bool drawn,
            uint8[NUMBERS_PER_TICKET] memory winningNumbers,
            uint256 ticketCount,
            uint256 winnerCount
        )
    {
        if (roundId >= rounds.length) revert InvalidRound();
        Round storage round = rounds[roundId];
        return (
            round.startTime,
            round.endTime,
            round.ticketPrice,
            round.prizePool,
            round.drawn,
            round.winningNumbers,
            round.tickets.length,
            round.winnerCount
        );
    }

    function getTicketBuyer(uint256 roundId, uint256 ticketIndex) external view returns (address) {
        if (roundId >= rounds.length) revert InvalidRound();
        Round storage round = rounds[roundId];
        if (ticketIndex >= round.tickets.length) revert InvalidTicket();
        return round.tickets[ticketIndex].buyer;
    }

    function totalRounds() external view returns (uint256) {
        return rounds.length;
    }

    function _ensureRoundExists(uint256 roundId) internal {
        while (rounds.length <= roundId) {
            _createRound(rounds.length);
        }
    }

    function _createRound(uint256 roundId) internal {
        Round storage round = rounds.push();
        round.startTime = genesisTimestamp + roundId * ROUND_DURATION;
        round.endTime = round.startTime + ROUND_DURATION;
        round.ticketPrice = baseTicketPrice;

        emit RoundInitialized(roundId, round.startTime, round.endTime, round.ticketPrice);
    }

    function _generateWinningNumbers(uint256 roundId) internal view returns (uint8[NUMBERS_PER_TICKET] memory numbers) {
        bytes32 seed = keccak256(
            abi.encodePacked(
                blockhash(block.number - 1),
                roundId,
                rounds[roundId].prizePool,
                rounds[roundId].tickets.length,
                block.timestamp
            )
        );

        uint8[NUMBERS_PER_TICKET] memory temp;
        uint8 count = 0;
        uint256 nonce = 0;
        while (count < NUMBERS_PER_TICKET) {
            uint8 candidate = uint8(uint256(keccak256(abi.encode(seed, nonce))) % MAX_NUMBER) + 1;
            if (!_contains(temp, candidate, count)) {
                temp[count] = candidate;
                count++;
            }
            nonce++;
        }
        return temp;
    }

    function _contains(uint8[NUMBERS_PER_TICKET] memory arr, uint8 value, uint8 length) internal pure returns (bool) {
        for (uint8 i = 0; i < length; i++) {
            if (arr[i] == value) {
                return true;
            }
        }
        return false;
    }

    function _validateNumbers(uint8[NUMBERS_PER_TICKET] memory numbers) internal pure {
        for (uint256 i = 0; i < NUMBERS_PER_TICKET; i++) {
            uint8 num = numbers[i];
            if (num == 0 || num > MAX_NUMBER) revert DuplicateNumber();
            for (uint256 j = i + 1; j < NUMBERS_PER_TICKET; j++) {
                if (num == numbers[j]) revert DuplicateNumber();
            }
        }
    }

    function _matchWinningCombination(uint8[NUMBERS_PER_TICKET] memory ticketNumbers, uint8[NUMBERS_PER_TICKET] memory winningNumbers)
        internal
        pure
        returns (bool)
    {
        uint8[NUMBERS_PER_TICKET] memory a = ticketNumbers;
        uint8[NUMBERS_PER_TICKET] memory b = winningNumbers;
        _sort(a);
        _sort(b);
        for (uint256 i = 0; i < NUMBERS_PER_TICKET; i++) {
            if (a[i] != b[i]) {
                return false;
            }
        }
        return true;
    }

    function _sort(uint8[NUMBERS_PER_TICKET] memory arr) internal pure {
        for (uint256 i = 0; i < NUMBERS_PER_TICKET; i++) {
            for (uint256 j = i + 1; j < NUMBERS_PER_TICKET; j++) {
                if (arr[j] < arr[i]) {
                    uint8 tmp = arr[i];
                    arr[i] = arr[j];
                    arr[j] = tmp;
                }
            }
        }
    }
}
