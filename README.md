# 🔗 Blockchain Sertifika Doğrulama Sistemi

> Docker üzerinde çalışan yerel bir blokzincir ağı (Ganache) kullanarak sertifikaların oluşturulması, doğrulanması ve iptal edilmesi işlemlerini gerçekleştiren bir Web3 uygulaması.

**Konya Teknik Üniversitesi – Dijital Dönüşüme Giriş (1229748)**

---

## 📋 İçindekiler

- [Proje Hakkında](#-proje-hakkında)
- [Sistem Mimarisi](#-sistem-mimarisi)
- [Gereksinimler](#-gereksinimler)
- [Kurulum ve Başlatma](#-kurulum-ve-başlatma)
- [Test Adımları](#-test-adımları)
- [Ekran Görüntüleri](#-ekran-görüntüleri)
- [Teslim Bilgileri](#-teslim-bilgileri)

---

## 🚀 Proje Hakkında

Bu sistem, eğitim kurumlarının verdiği sertifikaların blokzincir üzerinde güvenli bir şekilde saklanmasını ve doğrulanmasını sağlar.

### ✨ Temel Özellikler

| Özellik | Açıklama |
|---------|----------|
| **🎓 Sertifika Oluşturma (Issue)** | Yeni sertifikaları blokzincire kaydetme |
| **✅ Sertifika Doğrulama (Verify)** | Mevcut sertifikaların geçerliliğini kontrol etme |
| **🚫 Sertifika İptali (Revoke)** | Geçersiz sertifikaları iptal etme |
| **🔒 KVKK Uyumluluğu** | Kişisel veriler Hash + Salt yöntemiyle maskelenerek saklanır |

### 🛡️ Akıllı Kontrat Fonksiyonları

```solidity
// Sertifika Verme
function issue(bytes32 id, bytes32 holderHash, string title, string issuer, uint64 expiresAt)

// Sertifika Doğrulama  
function verify(bytes32 id, bytes32 holderHash) → (valid, isRevoked, issuedAt, expiresAt, title, issuer)

// Sertifika İptal
function revoke(bytes32 id)
```

---

## 🏗 Sistem Mimarisi

```
┌─────────────────────────────────────────────────────────────┐
│                    Docker Network (certnet)                  │
├─────────────────┬─────────────────┬─────────────────────────┤
│                 │                 │                         │
│   ┌─────────┐   │   ┌─────────┐   │   ┌─────────────────┐   │
│   │ Ganache │   │   │ Hardhat │   │   │     Client      │   │
│   │  :8545  │◄──┼───│  Node   │   │   │    (Node.js)    │   │
│   │         │   │   │         │   │   │                 │   │
│   │  Local  │   │   │ Compile │   │   │  Issue/Verify   │   │
│   │  EVM    │   │   │ Deploy  │   │   │    /Revoke      │   │
│   │  Chain  │   │   │  Test   │   │   │                 │   │
│   └─────────┘   │   └─────────┘   │   └─────────────────┘   │
│                 │                 │                         │
└─────────────────┴─────────────────┴─────────────────────────┘
```

| Servis | Açıklama | Port |
|--------|----------|------|
| **ganache** | Yerel Ethereum blokzincir ağı (EVM) | 8545 |
| **hardhat** | Akıllı kontrat geliştirme ve deploy ortamı | - |
| **client** | Node.js istemci uygulaması | - |

---

## 🛠 Gereksinimler

Projeyi çalıştırmak için aşağıdaki yazılımların sisteminizde kurulu olması gerekmektedir:

- ✅ **Docker Desktop** (veya Podman)
- ✅ **Docker Compose**

---

## ⚙️ Kurulum ve Başlatma

### 📌 Adım 1: Servisleri Başlatma

Proje klasöründe terminal açarak tüm servisleri başlatın:

```bash
docker-compose up -d --build
```

> 💡 Bu komut tüm container'ları arka planda başlatır ve gerekli bağımlılıkları yükler.

---

### 📌 Adım 2: Private Key (Özel Anahtar) Alma

Ganache her başlatıldığında farklı Private Key üretir. Güncel anahtarı loglardan alın:

```bash
docker-compose logs ganache
```

**Örnek Çıktı:**
```
Available Accounts
==================
(0) 0x90F8bf6A479f320ead074411a4B0e7944Ea8c9C1  (1000 ETH)

Private Keys
==================
(0) 0xabcd1234...YOUR_PRIVATE_KEY_HERE...5678efgh
```

> ⚠️ **Önemli:** `(0)` numaralı hesabın karşısındaki Private Key değerini kopyalayın.

---

### 📌 Adım 3: Akıllı Kontratı Deploy Etme

Hardhat container'ı üzerinden kontratı blokzincire yükleyin:

```bash
docker-compose exec hardhat npx hardhat run scripts/deploy.js --network localhost
```

**Örnek Çıktı:**
```
Kontrat deploy ediliyor...
CertificateRegistry şuraya yüklendi: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

> 📝 Çıktıda verilen **Contract Address** değerini not edin.

---

### 📌 Adım 4: Konfigürasyon

`client/index.js` dosyasını açın ve aşağıdaki değerleri güncelleyin:

```javascript
// 1. BURAYA DEPLOY ETTİĞİN KONTRAT ADRESİNİ YAPIŞTIR
const CONTRACT_ADDRESS = "<DEPLOY_ÇIKTISINDAKI_ADRES>"; 

// 2. BURAYA GANACHE PRIVATE KEY'İNİ YAPIŞTIR
const ISSUER_PRIVATE_KEY = "<GANACHE_LOGLARINDAN_ALDIĞIN_KEY>"; 
```

> ⚠️ **Güvenlik Notu:** Private key'leri asla GitHub'a yüklemeyin! `client/index.js` dosyasındaki gerçek değerleri `.gitignore` ile koruyabilir veya environment variable kullanabilirsiniz.

---

## 🧪 Test Adımları

### 1️⃣ Birim Testleri (Unit Tests)

Akıllı kontrat fonksiyonlarını test etmek için:

```bash
docker-compose exec hardhat npx hardhat test
```

**Test Senaryoları:**
| Test | Açıklama |
|------|----------|
| ✅ Sertifika verme (Issue) | Yeni sertifika başarıyla oluşturulmalı |
| ✅ Sertifika doğrulama (Verify) | Geçerli sertifika doğrulanmalı |
| ✅ Sertifika iptali (Revoke) | İptal edilen sertifika geçersiz görünmeli |
| ✅ Yetki kontrolü | Yetkisiz kişi sertifika verememeli |

---

### 2️⃣ Senaryo Testi (Uçtan Uca - E2E)

Sertifika yaşam döngüsünü test etmek için:

```bash
docker-compose exec client node index.js
```

**Test Akışı:**
```
1. 📡 Blokzincire bağlan
2. ✍️  Yeni sertifika oluştur (Issue)
3. 🔍 Sertifikayı doğrula (Verify) → Geçerli
4. 🚫 Sertifikayı iptal et (Revoke)
5. 🔍 Tekrar doğrula → Geçersiz (İptal edilmiş)
```

---

## 📸 Ekran Görüntüleri

### 1. Senaryo Testi Çıktısı
> Sertifikanın başarıyla oluşturulup doğrulandığını gösteren terminal çıktısı:

![Senaryo Testi](ekran_goruntusu/resim1.png)

---

### 2. Birim Test Sonuçları
> Tüm testlerin başarılı geçtiğini gösteren Hardhat test çıktısı:

![Birim Testleri](ekran_goruntusu/resim2.png)

---

## 📁 Proje Yapısı

```
BlockchainProje/
├── 📄 docker-compose.yml    # Docker servis tanımları
├── 📄 README.md             # Proje dokümantasyonu
│
├── 📂 client/               # Node.js İstemci Uygulaması
│   ├── index.js             # Ana uygulama dosyası
│   └── package.json         # Bağımlılıklar
│
└── 📂 dapp/                 # Akıllı Kontrat Projesi
    ├── contracts/
    │   └── CertificateRegistry.sol   # Solidity kontratı
    ├── scripts/
    │   └── deploy.js                 # Deploy scripti
    ├── test/
    │   └── CertificateRegistry.test.js  # Birim testleri
    └── hardhat.config.js             # Hardhat ayarları
```

---

## 👤 Teslim Bilgileri

| Alan | Değer |
|------|-------|
| **Teslim Eden** | [Furkan kılıç] |
| **Öğrenci No** | [221229021] |
| **Ders** | Dijital Dönüşüme Giriş (1229748) |
| **Kurum** | Konya Teknik Üniversitesi |

---

<div align="center">

**🔗 Blockchain ile Güvenli Sertifika Yönetimi**

</div>