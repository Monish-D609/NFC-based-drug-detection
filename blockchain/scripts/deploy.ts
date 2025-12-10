// scripts/deploy.ts
/// <reference types="@nomicfoundation/hardhat-ethers" />
import hre from "hardhat";

async function main() {
  // Get signers using the Hardhat ethers provider
  const hreAny = hre as any;
  const [deployer] = await hreAny.ethers.getSigners();
  const validationEngineAddress = deployer.address;
  console.log("Validation Engine/Deployer Address:", validationEngineAddress);

  // Get the contract factory for MedTagLedger
  const MedTagLedgerFactory = await hreAny.ethers.getContractFactory("MedTagLedger");
  const medTagLedger = await MedTagLedgerFactory.deploy();

  // Wait for the contract to be deployed and confirmed on the blockchain
  await medTagLedger.waitForDeployment(); 

  const contractAddress = await medTagLedger.getAddress();
  console.log(`MedTagLedger deployed to: ${contractAddress}`);

  // This is the CRITICAL output: The permanent, immutable address of your ledger!
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
