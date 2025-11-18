#!/bin/bash

# JackpotEngine Test Runner Script
# This script runs all tests and generates reports

set -e  # Exit on error

echo "================================"
echo "JackpotEngine Test Suite Runner"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print section headers
print_section() {
    echo ""
    echo -e "${BLUE}======================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}======================================${NC}"
    echo ""
}

# Function to print success message
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Function to print warning message
print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Function to print error message
print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Navigate to project root
cd "$(dirname "$0")/.."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_warning "node_modules not found. Running npm install..."
    npm install --legacy-peer-deps
fi

# 1. Contract Unit Tests
print_section "Running Contract Unit Tests"
if npx hardhat test tests/contracts/JackpotEngine.test.js --network hardhat; then
    print_success "Contract tests passed!"
else
    print_error "Contract tests failed!"
    exit 1
fi

# 2. Integration Tests
print_section "Running Integration Tests"
if npx hardhat test tests/integration/fullFlow.test.js --network hardhat; then
    print_success "Integration tests passed!"
else
    print_error "Integration tests failed!"
    exit 1
fi

# 3. Frontend Tests (if jest is configured)
print_section "Checking Frontend Tests"
if [ -f "frontend/package.json" ]; then
    print_warning "Frontend tests require separate setup in frontend directory"
    print_warning "Run: cd frontend && npm test"
else
    print_warning "Frontend tests not configured"
fi

# 4. Generate Coverage Report (optional)
print_section "Generating Coverage Report"
if [ "$COVERAGE" = "true" ] || [ "$1" = "--coverage" ]; then
    print_warning "Running coverage analysis..."
    if npx hardhat coverage; then
        print_success "Coverage report generated!"
        echo "View coverage report at: coverage/index.html"
    else
        print_warning "Coverage generation failed (non-critical)"
    fi
else
    print_warning "Skipping coverage (use --coverage flag or COVERAGE=true to enable)"
fi

# 5. Gas Report (optional)
print_section "Gas Usage Report"
if [ "$GAS_REPORT" = "true" ] || [ "$1" = "--gas" ]; then
    print_warning "Running gas usage analysis..."
    REPORT_GAS=true npx hardhat test
else
    print_warning "Skipping gas report (use --gas flag or GAS_REPORT=true to enable)"
fi

# Summary
print_section "Test Summary"
print_success "All required tests passed!"
echo ""
echo "Test Categories Completed:"
echo "  ✅ Contract Unit Tests (JackpotEngine.test.js)"
echo "  ✅ Integration Tests (fullFlow.test.js)"
echo "  ⚠️  Frontend Tests (manual setup required)"
echo ""

# Optional reports
if [ "$COVERAGE" = "true" ] || [ "$1" = "--coverage" ]; then
    echo "Coverage report: coverage/index.html"
fi

if [ "$GAS_REPORT" = "true" ] || [ "$1" = "--gas" ]; then
    echo "Gas report: Displayed above"
fi

echo ""
print_success "Test suite completed successfully!"
echo ""

# Usage instructions
echo "Usage examples:"
echo "  ./tests/run-all-tests.sh              # Run all tests"
echo "  ./tests/run-all-tests.sh --coverage   # Run with coverage"
echo "  ./tests/run-all-tests.sh --gas        # Run with gas report"
echo "  COVERAGE=true GAS_REPORT=true ./tests/run-all-tests.sh  # Both reports"
echo ""
