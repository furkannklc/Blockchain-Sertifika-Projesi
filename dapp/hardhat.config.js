require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",
  networks: {
    // Docker içindeki ağ ayarları
    // 'ganache' ismi docker-compose.yml'deki servis isminden gelir.
    localhost: {
      url: "http://ganache:8545",
      chainId: 1337,
    },
  },
};