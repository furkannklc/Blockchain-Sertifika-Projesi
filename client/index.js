const { ethers } = require("ethers");
const crypto = require("crypto");

// --- AYARLAR ---
// 1. BURAYA DEPLOY ETTİĞİN KONTRAT ADRESİNİ YAPIŞTIR (Tırnak içine)
const CONTRACT_ADDRESS = "BURAYA_KONTRAT_ADRESI_GELECEK"; 
// 2. BURAYA GANACHE PRIVATE KEY'İNİ YAPIŞTIR (Başına "0x" eklemeyi unutma!)
const ISSUER_PRIVATE_KEY = "BURAYA_PRIVATE_KEY_GELECEK";


// Ganache RPC Adresi
const RPC_URL = process.env.RPC_URL || "http://ganache:8545";

// --- ABI (Kontratın Kullanma Kılavuzu) ---
const ABI = [
    "function issue(bytes32 id, bytes32 holderHash, string title, string issuer, uint64 expiresAt) external",
    "function verify(bytes32 id, bytes32 holderHash) external view returns (bool valid, bool isRevoked, uint64 issuedAt, uint64 expiresAt, string title, string issuer)",
    "function revoke(bytes32 id) external"
];

// --- YARDIMCI FONKSİYONLAR ---
function generateHolderHash(ogrNo, adSoyad, salt) {
    const payload = `${ogrNo}|${adSoyad.toUpperCase().trim()}|${salt}`;
    return ethers.keccak256(ethers.toUtf8Bytes(payload));
}

function randomBytes32() {
    return ethers.hexlify(crypto.randomBytes(32));
}

// --- ANA AKIŞ ---
async function main() {
    console.log("📡 Blokzincire bağlanılıyor...", RPC_URL);
    
    // Bağlantıyı kur
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    
    // Cüzdanı hazırla
    const wallet = new ethers.Wallet(ISSUER_PRIVATE_KEY, provider);

    // Kontrat nesnesini oluştur
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

    console.log("\n--- SENARYO BAŞLIYOR ---");

    // Senaryo Verileri
    const ogrNo = "1229748";
    const adSoyad = "Ahmet Yilmaz";
    const salt = randomBytes32(); 
    const certID = randomBytes32();
    
    const holderHash = generateHolderHash(ogrNo, adSoyad, salt);

    console.log(`🎓 Öğrenci: ${adSoyad} (${ogrNo})`);
    console.log(`🔑 Salt (Gizli): ${salt}`);
    console.log(`🔒 Holder Hash: ${holderHash}`);
    console.log(`🆔 Sertifika ID: ${certID}`);

    try {
        // 1. SERTİFİKA VERME (ISSUE)
        console.log("\n✍️  Sertifika blokzincire yazılıyor (Issue)...");
        // Süresiz sertifika (expiresAt = 0)
        const tx = await contract.issue(certID, holderHash, "Yazilim Muhendisligi Diplomasi", "Konya Teknik Univ", 0);
        console.log("⏳ İşlem onaylanıyor... (Tx Hash:", tx.hash, ")");
        await tx.wait(); // Blok onayını bekle
        console.log("✅ Sertifika başarıyla oluşturuldu!");

        // 2. DOĞRULAMA (VERIFY)
        console.log("\n🔍 Sertifika doğrulanıyor (Verify)...");
        const result = await contract.verify(certID, holderHash);
        
        // Dönen değerleri ayrıştır (Dizi olarak döner)
        const isValid = result[0];    
        const rTitle = result[4];      
        
        if (isValid) {
            console.log(`✅ DOĞRULAMA BAŞARILI!`);
            console.log(`   Sertifika: ${rTitle}`);
            console.log(`   Durum: Geçerli`);
        } else {
            console.error("❌ Doğrulama Başarısız!");
        }

        // 3. İPTAL (REVOKE) SENARYOSU
        console.log("\n🚫 Sertifika iptal ediliyor (Revoke)...");
        const revokeTx = await contract.revoke(certID);
        await revokeTx.wait();
        console.log("✅ İptal işlemi onaylandı.");

        // 4. TEKRAR DOĞRULAMA
        console.log("\n🔍 İptal sonrası tekrar doğrulanıyor...");
        const result2 = await contract.verify(certID, holderHash);
        
        if (result2[0] === false && result2[1] === true) {
             console.log("✅ BEKLENEN SONUÇ: Sertifika geçersiz ve iptal edilmiş görünüyor.");
        } else {
             console.log("⚠️ Beklenmeyen durum.");
        }

    } catch (error) {
        console.error("HATA OLUŞTU:", error);
    }
}

main().catch(console.error);