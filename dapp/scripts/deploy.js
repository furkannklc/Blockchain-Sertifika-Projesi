const hre = require("hardhat");

async function main() {
  console.log("Kontrat deploy ediliyor...");

  // 1. Kontrat fabrikasını (şablonunu) getir
  const CertificateRegistry = await hre.ethers.getContractFactory("CertificateRegistry");

  // 2. Kontratı zincire gönder
  const registry = await CertificateRegistry.deploy();

  // 3. İşlemin bitmesini bekle
  await registry.waitForDeployment();

  // 4. Adresi ekrana yaz (Bunu bir yere not etmemiz gerekecek!)
  console.log("CertificateRegistry şuraya yüklendi:", registry.target);
}

// Hata yakalama mekanizması
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});