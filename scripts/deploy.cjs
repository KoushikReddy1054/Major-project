const hre = require("hardhat");

async function main() {
  console.log("Deploying EvidenceRegistry contract...");

  const EvidenceRegistry = await hre.ethers.getContractFactory(
    "EvidenceRegistry"
  );

  const evidenceRegistry = await EvidenceRegistry.deploy();
  await evidenceRegistry.deployed();

  console.log(
    "EvidenceRegistry deployed to:",
    evidenceRegistry.address
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
