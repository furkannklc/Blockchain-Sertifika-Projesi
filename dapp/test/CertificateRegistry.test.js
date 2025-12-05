const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  let registry;
  let owner;
  let otherAccount;

  // Her testten önce kontratı yeniden yükle
  beforeEach(async function () {
    [owner, otherAccount] = await ethers.getSigners();
    const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    registry = await CertificateRegistry.deploy();
  });

  it("Sertifika verme (Issue) işlemi başarılı olmalı", async function () {
    const id = ethers.encodeBytes32String("cert123");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("ogrenciverisi"));
    
    // Sertifika ver
    await registry.issue(id, holderHash, "Mezuniyet Belgesi", "KTUN", 0);

    // Kaydedildi mi kontrol et
    const cert = await registry.certificates(id);
    expect(cert.title).to.equal("Mezuniyet Belgesi");
  });

  it("Sertifika doğrulama (Verify) işlemi doğru çalışmalı", async function () {
    const id = ethers.encodeBytes32String("cert123");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("ogrenciverisi"));
    
    await registry.issue(id, holderHash, "Mezuniyet Belgesi", "KTUN", 0);

    // Verify fonksiyonunu çağır
    const result = await registry.verify(id, holderHash);
    
    // result[0] valid mi?
    expect(result[0]).to.equal(true); 
  });

  it("İptal (Revoke) işlemi çalışmalı", async function () {
    const id = ethers.encodeBytes32String("cert123");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("ogrenciverisi"));
    
    await registry.issue(id, holderHash, "Mezuniyet Belgesi", "KTUN", 0);
    
    // İptal et
    await registry.revoke(id);

    // Tekrar doğrula (Artık geçersiz olmalı)
    const result = await registry.verify(id, holderHash);
    expect(result[0]).to.equal(false); // Valid false olmalı
    expect(result[1]).to.equal(true);  // Revoked true olmalı
  });

  it("Yetkisiz kişi sertifika verememeli", async function () {
    const id = ethers.encodeBytes32String("cert999");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("hack"));

    // Başka bir hesaptan (otherAccount) issue denemesi yap
    // "not owner" hatası almayı bekliyoruz
    await expect(
      registry.connect(otherAccount).issue(id, holderHash, "Sahte", "Fake", 0)
    ).to.be.revertedWith("not owner");
  });
});