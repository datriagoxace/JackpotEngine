/**
 * FHE Encryption Library Tests
 *
 * Note: These tests focus on the commitment and salt generation logic.
 * Full FHE encryption tests would require a browser environment and the actual SDK.
 */

const { describe, it, expect, beforeEach } = require('@jest/globals');
const crypto = require('crypto');

// Mock implementation of the functions for testing
function generateSalt() {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  return '0x' + Buffer.from(randomBytes).toString('hex');
}

function generateCommitment(numbers, salt) {
  if (numbers.length !== 6) {
    throw new Error("Must provide exactly 6 numbers");
  }

  // Match Solidity's abi.encode(uint8[6], bytes32) encoding
  const encoded = new Uint8Array(32 * 6 + 32);

  // Encode each number as uint8 in a 32-byte slot (right-aligned)
  for (let i = 0; i < 6; i++) {
    encoded[32 * i + 31] = numbers[i];
  }

  // Encode salt as bytes32
  const saltBytes = Buffer.from(salt.slice(2), 'hex');
  encoded.set(saltBytes, 32 * 6);

  // Mock keccak256 for testing (in real implementation, use actual keccak256)
  const hash = crypto.createHash('sha256').update(encoded).digest('hex');
  return '0x' + hash;
}

describe('FHE Encryption Library Tests', () => {
  describe('generateSalt', () => {
    it('should generate a valid 32-byte hex salt', () => {
      const salt = generateSalt();

      expect(salt).toMatch(/^0x[0-9a-f]{64}$/i);
      expect(salt.length).toBe(66); // 0x + 64 hex chars
    });

    it('should generate unique salts', () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();
      const salt3 = generateSalt();

      expect(salt1).not.toBe(salt2);
      expect(salt2).not.toBe(salt3);
      expect(salt1).not.toBe(salt3);
    });

    it('should always start with 0x', () => {
      for (let i = 0; i < 10; i++) {
        const salt = generateSalt();
        expect(salt.startsWith('0x')).toBe(true);
      }
    });
  });

  describe('generateCommitment', () => {
    const validNumbers = [5, 12, 23, 34, 39, 45];
    let testSalt;

    beforeEach(() => {
      testSalt = generateSalt();
    });

    it('should generate a valid commitment hash', () => {
      const commitment = generateCommitment(validNumbers, testSalt);

      expect(commitment).toMatch(/^0x[0-9a-f]{64}$/i);
      expect(commitment.length).toBe(66);
    });

    it('should be deterministic with same inputs', () => {
      const commitment1 = generateCommitment(validNumbers, testSalt);
      const commitment2 = generateCommitment(validNumbers, testSalt);

      expect(commitment1).toBe(commitment2);
    });

    it('should produce different commitments for different numbers', () => {
      const numbers1 = [1, 2, 3, 4, 5, 6];
      const numbers2 = [7, 8, 9, 10, 11, 12];

      const commitment1 = generateCommitment(numbers1, testSalt);
      const commitment2 = generateCommitment(numbers2, testSalt);

      expect(commitment1).not.toBe(commitment2);
    });

    it('should produce different commitments for different salts', () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();

      const commitment1 = generateCommitment(validNumbers, salt1);
      const commitment2 = generateCommitment(validNumbers, salt2);

      expect(commitment1).not.toBe(commitment2);
    });

    it('should throw error for wrong number of selections', () => {
      expect(() => {
        generateCommitment([1, 2, 3], testSalt);
      }).toThrow('Must provide exactly 6 numbers');

      expect(() => {
        generateCommitment([1, 2, 3, 4, 5, 6, 7], testSalt);
      }).toThrow('Must provide exactly 6 numbers');
    });

    it('should handle numbers in range 1-49', () => {
      const minNumbers = [1, 1, 1, 1, 1, 1];
      const maxNumbers = [49, 49, 49, 49, 49, 49];

      expect(() => {
        generateCommitment(minNumbers, testSalt);
      }).not.toThrow();

      expect(() => {
        generateCommitment(maxNumbers, testSalt);
      }).not.toThrow();
    });

    it('should produce different commitments for same numbers in different order', () => {
      const numbers1 = [1, 2, 3, 4, 5, 6];
      const numbers2 = [6, 5, 4, 3, 2, 1];

      const commitment1 = generateCommitment(numbers1, testSalt);
      const commitment2 = generateCommitment(numbers2, testSalt);

      // Should be different because order matters
      expect(commitment1).not.toBe(commitment2);
    });
  });

  describe('Commitment Properties', () => {
    it('should maintain commitment security properties', () => {
      const numbers = [5, 12, 23, 34, 39, 45];
      const salt = generateSalt();
      const commitment = generateCommitment(numbers, salt);

      // Commitment should not reveal the numbers
      for (const num of numbers) {
        expect(commitment.toLowerCase()).not.toContain(num.toString(16));
      }
    });

    it('should be collision-resistant', () => {
      const commitments = new Set();
      const iterations = 100;

      for (let i = 0; i < iterations; i++) {
        const randomNumbers = Array.from({ length: 6 }, () =>
          Math.floor(Math.random() * 49) + 1
        );
        const salt = generateSalt();
        const commitment = generateCommitment(randomNumbers, salt);

        commitments.add(commitment);
      }

      // All commitments should be unique
      expect(commitments.size).toBe(iterations);
    });
  });

  describe('Integration Test', () => {
    it('should complete full commitment flow', () => {
      // 1. User selects numbers
      const selectedNumbers = [6, 24, 27, 34, 39, 49];

      // 2. Generate salt
      const salt = generateSalt();
      expect(salt).toBeTruthy();

      // 3. Generate commitment
      const commitment = generateCommitment(selectedNumbers, salt);
      expect(commitment).toBeTruthy();

      // 4. Later, user can prove they selected these numbers
      const verifyCommitment = generateCommitment(selectedNumbers, salt);
      expect(verifyCommitment).toBe(commitment);

      // 5. Different numbers produce different commitment
      const differentNumbers = [1, 2, 3, 4, 5, 6];
      const differentCommitment = generateCommitment(differentNumbers, salt);
      expect(differentCommitment).not.toBe(commitment);
    });
  });
});

// Export for use in other tests
module.exports = {
  generateSalt,
  generateCommitment,
};
