const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying QuantumJackpotEngine contract...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📍 Deploying from address:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

  // Deploy QuantumJackpotEngine with ticket price (0.001 ETH)
  const TICKET_PRICE = ethers.parseEther("0.001");
  console.log("📦 Deploying QuantumJackpotEngine...");
  console.log("🎫 Ticket Price:", ethers.formatEther(TICKET_PRICE), "ETH");

  const QuantumJackpotEngine = await ethers.getContractFactory("QuantumJackpotEngine");
  const jackpotEngine = await QuantumJackpotEngine.deploy(TICKET_PRICE);
  await jackpotEngine.waitForDeployment();

  const contractAddress = await jackpotEngine.getAddress();
  console.log("✅ QuantumJackpotEngine deployed to:", contractAddress);
  console.log("🔗 View on Sepolia Etherscan:", `https://sepolia.etherscan.io/address/${contractAddress}\n`);

  // Auto-update frontend config
  const configPath = path.join(__dirname, "../frontend/src/config/contracts.ts");

  if (fs.existsSync(configPath)) {
    let configContent = fs.readFileSync(configPath, "utf8");

    // Update contract address
    configContent = configContent.replace(
      /export const JACKPOT_ENGINE_ADDRESS: Address = "0x[a-fA-F0-9]{40}";/,
      `export const JACKPOT_ENGINE_ADDRESS: Address = "${contractAddress}";`
    );

    fs.writeFileSync(configPath, configContent);
    console.log("✅ Frontend config updated with new contract address\n");
  } else {
    console.log("⚠️  Frontend config not found, skipping auto-update");
    console.log("📝 Please manually update: frontend/src/config/contracts.ts\n");
  }

  console.log("📝 To verify on Etherscan, run:");
  console.log(`npx hardhat verify --network sepolia ${contractAddress}\n`);

  console.log("🎉 Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
