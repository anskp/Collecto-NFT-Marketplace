// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// You can also run a script with `npx hardhat run <script>` or `yarn hardhat run <script>`.
const hre = require("hardhat");

async function main() {
  console.log("Deploying contracts with the account:", (await hre.ethers.getSigners())[0].address);

  // Deploy CollectionFactory
  const CollectionFactory = await hre.ethers.getContractFactory("CollectionFactory");
  const collectionCreationFee = hre.ethers.parseEther("0.01"); // 0.01 ETH
  const feeRecipient = (await hre.ethers.getSigners())[0].address;
  
  const collectionFactory = await CollectionFactory.deploy(collectionCreationFee, feeRecipient);
  await collectionFactory.waitForDeployment();
 console.log("CollectionFactory deployed to:", await collectionFactory.getAddress());

  // Deploy TokenFactory
  const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
  const tokenCreationFee = hre.ethers.parseEther("0.05"); // 0.05 ETH
  
  const tokenFactory = await TokenFactory.deploy(tokenCreationFee, feeRecipient);
  await tokenFactory.waitForDeployment();
  console.log("TokenFactory deployed to:", await tokenFactory.getAddress());

  // Deploy NFT Marketplace
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(feeRecipient);
  await marketplace.waitForDeployment();
  console.log("NFT Marketplace deployed to:", await marketplace.getAddress());

  // Deploy Token Marketplace
  const TokenMarketplace = await hre.ethers.getContractFactory("TokenMarketplace");
  const tokenMarketplace = await TokenMarketplace.deploy(feeRecipient);
  await tokenMarketplace.waitForDeployment();
  console.log("Token Marketplace deployed to:", await tokenMarketplace.getAddress());

  // Save deployment addresses to a file for frontend use
  const fs = require("fs");
  const contracts = {
    CollectionFactory: await collectionFactory.getAddress(),
    TokenFactory: await tokenFactory.getAddress(),
    Marketplace: await marketplace.getAddress(),
    TokenMarketplace: await tokenMarketplace.getAddress(),
    network: hre.network.name,
    deployedAt: new Date().toISOString()
  };

  // Create the directory if it doesn't exist
  const path = require("path");
  const dir = path.join(__dirname, "..", "..", "backend", "src");
  if (!fs.existsSync(dir)){
      fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(
    path.join(dir, "contracts.json"),
    JSON.stringify(contracts, null, 2)
  );

  console.log("Contracts saved to backend/src/contracts.json");

  // Save ABIs
  const abiDir = path.join(__dirname, "..", "..", "backend", "src", "abis");
  if (!fs.existsSync(abiDir)){
      fs.mkdirSync(abiDir, { recursive: true });
  }

  // Get artifacts
  const CollectionFactoryArtifact = await hre.artifacts.readArtifact("CollectionFactory");
  const TokenFactoryArtifact = await hre.artifacts.readArtifact("TokenFactory");
  const MarketplaceArtifact = await hre.artifacts.readArtifact("Marketplace");
  const TokenMarketplaceArtifact = await hre.artifacts.readArtifact("TokenMarketplace");
  const NFTArtifact = await hre.artifacts.readArtifact("NFT");
  const TokenArtifact = await hre.artifacts.readArtifact("Token");

  // Save ABIs
  fs.writeFileSync(
    path.join(abiDir, "CollectionFactory.json"),
    JSON.stringify(CollectionFactoryArtifact.abi, null, 2)
  );
  fs.writeFileSync(
    path.join(abiDir, "TokenFactory.json"),
    JSON.stringify(TokenFactoryArtifact.abi, null, 2)
  );
  fs.writeFileSync(
    path.join(abiDir, "Marketplace.json"),
    JSON.stringify(MarketplaceArtifact.abi, null, 2)
  );
  fs.writeFileSync(
    path.join(abiDir, "TokenMarketplace.json"),
    JSON.stringify(TokenMarketplaceArtifact.abi, null, 2)
  );
  fs.writeFileSync(
    path.join(abiDir, "NFT.json"),
    JSON.stringify(NFTArtifact.abi, null, 2)
  );
  fs.writeFileSync(
    path.join(abiDir, "Token.json"),
    JSON.stringify(TokenArtifact.abi, null, 2)
  );

  console.log("ABIs saved to backend/src/abis/");
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });