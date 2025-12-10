// scripts/generate-wallet.ts
// This script generates a new Ethereum wallet for deployment
import { ethers } from "ethers";

async function main() {
  // Generate a random wallet
  const wallet = ethers.Wallet.createRandom();
  
  console.log("\n=== NEW ETHEREUM WALLET GENERATED ===\n");
  console.log("📍 Wallet Address:");
  console.log(`   ${wallet.address}\n`);
  
  console.log("🔑 Private Key:");
  console.log(`   ${wallet.privateKey}\n`);
  
  console.log("⚠️  IMPORTANT SECURITY NOTES:");
  console.log("   1. SAVE this private key in a secure location");
  console.log("   2. NEVER share this private key with anyone");
  console.log("   3. NEVER commit this to Git");
  console.log("   4. Add the address to .env as PRIVATE_KEY\n");
  
  console.log("📝 Next steps:");
  console.log("   1. Go to https://www.sepoliafaucet.com/");
  console.log(`   2. Paste this address: ${wallet.address}`);
  console.log("   3. Request test ETH");
  console.log("   4. Update .env with the PRIVATE_KEY above\n");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
