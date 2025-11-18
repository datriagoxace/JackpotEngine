# JackpotEngine Test Suite

Comprehensive test suite for the FHE-powered lottery smart contract and frontend.

## 📁 Test Structure

```
tests/
├── contracts/          # Smart contract unit tests
│   └── JackpotEngine.test.js
├── frontend/           # Frontend library tests
│   └── fhe.test.js
├── integration/        # Full flow integration tests
│   └── fullFlow.test.js
└── README.md          # This file
```

## 🧪 Test Categories

### 1. Smart Contract Tests (`tests/contracts/`)

Tests for the JackpotEngine Solidity contract.

**Coverage:**
- ✅ Deployment and initialization
- ✅ Round information retrieval
- ✅ Round finalization logic
- ✅ Prize pool management
- ✅ Access control
- ✅ Edge cases and error handling
- ✅ View functions
- ✅ Time-based constraints

**Run:**
```bash
npx hardhat test tests/contracts/JackpotEngine.test.js
```

### 2. Frontend Tests (`tests/frontend/`)

Tests for frontend utility functions, particularly FHE encryption helpers.

**Coverage:**
- ✅ Salt generation (randomness and uniqueness)
- ✅ Commitment generation (determinism and collision resistance)
- ✅ Input validation
- ✅ Integration with smart contract commitment scheme

**Run:**
```bash
npm test tests/frontend/fhe.test.js
```

### 3. Integration Tests (`tests/integration/`)

End-to-end tests simulating complete user journeys.

**Coverage:**
- ✅ Full lottery lifecycle (purchase → draw → claim)
- ✅ Multiple player scenarios
- ✅ Time-based round transitions
- ✅ State consistency across operations
- ✅ Gas optimization verification
- ✅ Event emissions
- ✅ Error handling in real scenarios

**Run:**
```bash
npx hardhat test tests/integration/fullFlow.test.js
```

## 🚀 Quick Start

### Prerequisites

```bash
npm install --save-dev @nomicfoundation/hardhat-toolbox @nomicfoundation/hardhat-network-helpers chai
```

### Run All Tests

```bash
# Run all contract and integration tests
npx hardhat test

# Run with gas reporting
REPORT_GAS=true npx hardhat test

# Run with coverage
npx hardhat coverage
```

### Run Specific Test Suites

```bash
# Contract tests only
npx hardhat test tests/contracts/*.test.js

# Integration tests only
npx hardhat test tests/integration/*.test.js

# Frontend tests (requires Jest)
npm test tests/frontend/*.test.js
```

## 📊 Test Scenarios

### Contract Tests

| Test | Description | Status |
|------|-------------|--------|
| Deployment | Verifies correct initialization | ✅ |
| Round Info | Tests round data retrieval | ✅ |
| Finalization | Tests draw logic and timing | ✅ |
| Access Control | Verifies permission system | ✅ |
| Edge Cases | Tests boundary conditions | ✅ |

### Integration Tests

| Scenario | Description | Status |
|----------|-------------|--------|
| Single Winner | One player wins the jackpot | ✅ |
| No Winners | Round ends with no matching tickets | ✅ |
| Round Lifecycle | Complete round from start to finish | ✅ |
| Time Constraints | Enforces 7-day round duration | ✅ |
| Multiple Rounds | Sequential rounds work correctly | ✅ |

## 🔧 Configuration

### Hardhat Test Config

Add to `hardhat.config.js`:

```javascript
module.exports = {
  solidity: "0.8.28",
  networks: {
    hardhat: {
      chainId: 31337,
      // Increase time precision for time-based tests
      mining: {
        auto: true,
        interval: 0
      }
    }
  },
  mocha: {
    timeout: 100000 // 100 seconds
  }
};
```

### Environment Variables

```bash
# For gas reporting
export REPORT_GAS=true

# For verbose output
export HARDHAT_VERBOSE=true
```

## 📝 Writing New Tests

### Template for Contract Tests

```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("YourTest", function () {
  let contract;
  let owner;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();
    const Contract = await ethers.getContractFactory("ContractName");
    contract = await Contract.deploy();
  });

  it("should do something", async function () {
    // Your test logic
    expect(await contract.someFunction()).to.equal(expectedValue);
  });
});
```

### Template for Integration Tests

```javascript
describe("Integration: Feature Name", function () {
  // Setup
  beforeEach(async function () {
    // Initialize contracts and accounts
  });

  it("should complete full flow", async function () {
    // 1. Setup
    // 2. Execute actions
    // 3. Verify results
    // 4. Check events
  });
});
```

## 🎯 Testing Best Practices

### 1. Test Isolation
- Each test should be independent
- Use `beforeEach` for setup
- Don't rely on test execution order

### 2. Descriptive Names
```javascript
// Good ✅
it("should revert when round is still active")

// Bad ❌
it("test finalize")
```

### 3. Comprehensive Coverage
- Test happy paths
- Test error conditions
- Test edge cases
- Test gas limits

### 4. Time Manipulation
```javascript
const { time } = require("@nomicfoundation/hardhat-network-helpers");

// Fast forward time
await time.increase(7 * 24 * 60 * 60); // 7 days

// Set to specific time
await time.increaseTo(targetTimestamp);
```

### 5. Event Testing
```javascript
await expect(contract.someFunction())
  .to.emit(contract, "EventName")
  .withArgs(arg1, arg2);
```

## 🐛 Debugging Tests

### Enable Verbose Logging
```bash
npx hardhat test --verbose
```

### Show Stack Traces
```bash
npx hardhat test --show-stack-traces
```

### Run Single Test
```bash
npx hardhat test --grep "specific test name"
```

### Gas Reporting
```bash
REPORT_GAS=true npx hardhat test
```

## 📈 Coverage Goals

| Component | Target | Current |
|-----------|--------|---------|
| Contracts | 90%+ | TBD |
| Frontend Utils | 85%+ | TBD |
| Integration | 80%+ | TBD |

Generate coverage report:
```bash
npx hardhat coverage
```

## 🔍 Known Limitations

1. **FHE Encryption**: Full FHE encryption tests require browser environment. Current tests focus on commitment logic.

2. **Randomness**: VRF randomness testing is mocked. Actual randomness verification requires mainnet fork.

3. **Gas Costs**: Gas costs on testnet may differ from mainnet.

## 📚 Additional Resources

- [Hardhat Testing Guide](https://hardhat.org/hardhat-runner/docs/guides/test-contracts)
- [Chai Assertions](https://www.chaijs.com/api/assert/)
- [Ethereum Waffle](https://ethereum-waffle.readthedocs.io/)
- [Zama FHE Docs](https://docs.zama.ai/)

## 🆘 Troubleshooting

### Tests Hanging
- Increase mocha timeout in `hardhat.config.js`
- Check for infinite loops or missing `await`

### Random Failures
- Ensure tests are isolated
- Check time-dependent logic
- Verify network state between tests

### Out of Gas
- Increase gas limit in test
- Optimize contract code
- Check for infinite loops

## 🤝 Contributing

When adding new tests:
1. Follow existing test structure
2. Add descriptive comments
3. Update this README
4. Ensure all tests pass
5. Check code coverage

---

**Last Updated**: 2025-11-19
**Test Framework**: Hardhat + Chai
**Node Version**: 18+
