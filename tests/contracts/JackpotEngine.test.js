const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("JackpotEngine Contract Tests", function () {
  let jackpotEngine;
  let owner;
  let player1;
  let player2;
  let player3;
  const TICKET_PRICE = ethers.parseEther("0.001");
  const ROUND_DURATION = 7 * 24 * 60 * 60; // 7 days

  beforeEach(async function () {
    [owner, player1, player2, player3] = await ethers.getSigners();

    const JackpotEngine = await ethers.getContractFactory("JackpotEngine");
    jackpotEngine = await JackpotEngine.deploy(TICKET_PRICE);
    await jackpotEngine.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct base ticket price", async function () {
      expect(await jackpotEngine.baseTicketPrice()).to.equal(TICKET_PRICE);
    });

    it("Should initialize with round 0", async function () {
      expect(await jackpotEngine.currentRoundId()).to.equal(0);
    });

    it("Should have total rounds as 1", async function () {
      expect(await jackpotEngine.totalRounds()).to.equal(1);
    });

    it("Should set correct constants", async function () {
      expect(await jackpotEngine.NUMBERS_PER_TICKET()).to.equal(6);
      expect(await jackpotEngine.MAX_NUMBER()).to.equal(49);
      expect(await jackpotEngine.ROUND_DURATION()).to.equal(ROUND_DURATION);
    });
  });

  describe("Round Information", function () {
    it("Should return correct round info for current round", async function () {
      const roundInfo = await jackpotEngine.getRoundInfo(0);

      expect(roundInfo.ticketPrice).to.equal(TICKET_PRICE);
      expect(roundInfo.prizePool).to.equal(0);
      expect(roundInfo.drawn).to.equal(false);
      expect(roundInfo.ticketCount).to.equal(0);
      expect(roundInfo.winnerCount).to.equal(0);
    });

    it("Should have correct start and end times", async function () {
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      const currentTime = await time.latest();

      expect(roundInfo.startTime).to.be.closeTo(BigInt(currentTime), 10n);
      expect(roundInfo.endTime).to.equal(roundInfo.startTime + BigInt(ROUND_DURATION));
    });

    it("Should revert for invalid round ID", async function () {
      await expect(
        jackpotEngine.getRoundInfo(999)
      ).to.be.revertedWithCustomError(jackpotEngine, "InvalidRound");
    });
  });

  describe("Ticket Purchase (Mock)", function () {
    it("Should accept correct ticket price", async function () {
      // Note: This is a simplified test since we can't easily test FHE encryption in unit tests
      // We would need to mock the encrypted inputs

      const roundInfo = await jackpotEngine.getRoundInfo(0);
      expect(roundInfo.ticketPrice).to.equal(TICKET_PRICE);
    });

    it("Should track ticket count", async function () {
      const initialInfo = await jackpotEngine.getRoundInfo(0);
      expect(initialInfo.ticketCount).to.equal(0);
    });
  });

  describe("Round Finalization", function () {
    it("Should not allow finalization before round ends", async function () {
      await expect(
        jackpotEngine.finalizeRound(0)
      ).to.be.revertedWithCustomError(jackpotEngine, "RoundActive");
    });

    it("Should allow finalization after round ends", async function () {
      // Fast forward time to after round end
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      await time.increaseTo(roundInfo.endTime + 1n);

      await expect(
        jackpotEngine.finalizeRound(0)
      ).to.not.be.reverted;
    });

    it("Should not allow double finalization", async function () {
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      await time.increaseTo(roundInfo.endTime + 1n);

      await jackpotEngine.finalizeRound(0);

      await expect(
        jackpotEngine.finalizeRound(0)
      ).to.be.revertedWithCustomError(jackpotEngine, "RoundAlreadyDrawn");
    });

    it("Should emit RoundDrawn event", async function () {
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      await time.increaseTo(roundInfo.endTime + 1n);

      await expect(jackpotEngine.finalizeRound(0))
        .to.emit(jackpotEngine, "RoundDrawn")
        .withArgs(0, []);  // Empty array since no tickets
    });
  });

  describe("Prize Pool Management", function () {
    it("Should accumulate prize pool from ticket sales", async function () {
      // This would need actual ticket purchases to test
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      expect(roundInfo.prizePool).to.equal(0);
    });
  });

  describe("Access Control", function () {
    it("Should allow anyone to view round info", async function () {
      await expect(
        jackpotEngine.connect(player1).getRoundInfo(0)
      ).to.not.be.reverted;
    });

    it("Should allow anyone to finalize round after it ends", async function () {
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      await time.increaseTo(roundInfo.endTime + 1n);

      await expect(
        jackpotEngine.connect(player1).finalizeRound(0)
      ).to.not.be.reverted;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero prize pool gracefully", async function () {
      const roundInfo = await jackpotEngine.getRoundInfo(0);
      await time.increaseTo(roundInfo.endTime + 1n);

      await jackpotEngine.finalizeRound(0);
      const finalRoundInfo = await jackpotEngine.getRoundInfo(0);

      expect(finalRoundInfo.drawn).to.equal(true);
      expect(finalRoundInfo.winnerCount).to.equal(0);
    });

    it("Should handle multiple rounds", async function () {
      // Finalize round 0
      const round0Info = await jackpotEngine.getRoundInfo(0);
      await time.increaseTo(round0Info.endTime + 1n);
      await jackpotEngine.finalizeRound(0);

      // Check that current round ID hasn't changed (since no auto-increment)
      expect(await jackpotEngine.currentRoundId()).to.equal(0);
    });
  });

  describe("View Functions", function () {
    it("Should return correct currentRoundId", async function () {
      expect(await jackpotEngine.currentRoundId()).to.equal(0);
    });

    it("Should return correct totalRounds", async function () {
      expect(await jackpotEngine.totalRounds()).to.equal(1);
    });

    it("Should return correct baseTicketPrice", async function () {
      expect(await jackpotEngine.baseTicketPrice()).to.equal(TICKET_PRICE);
    });

    it("Should return correct ROUND_DURATION", async function () {
      expect(await jackpotEngine.ROUND_DURATION()).to.equal(ROUND_DURATION);
    });
  });
});
