const fs = require('fs');
const axios = require('axios');

// Cargar el archivo JSON que contiene las frases y direcciones de las billeteras
const walletData = require('./seeds-addresses.js');

// API Key
const apiKey = 'f067f1ca-1f09-48fd-9288-cfd529d39936';

// walletData.forEach(wallet => {
//     // Acceder a la frase y dirección de cada billetera
//     const frase = wallet.frase;
//     const address = wallet.address;

//     // Imprimir la frase y la dirección
//     console.log('Frase:', frase);
//     console.log('Dirección:', address);
// });

// Función para realizar consultas a la API de Oklink
async function queryBalance(chainShortName, address) {
    const url = `https://www.oklink.com/api/v5/explorer/address/address-summary?chainShortName=${chainShortName}&address=${address}`;

    try {
        const response = await axios.get(url, {
            headers: {
                'Ok-Access-Key': apiKey
            }
        });
        console.log('Respuesta de la API:', response.data);
        return response.data.data;
        
    } catch (error) {
        console.error('Error al consultar la API de Oklink:', error);
        return null;
    }
}

// Función para verificar si el saldo es distinto de cero y guardar la información
function processBalance(wallet, chainShortName, address, balance, blockchain) {
    if (parseFloat(balance) !== 0) {
        const processedWalletData = {
            frase: wallet.frase,
            address: address,
            balance: balance,
            blockchain: chainShortName

        };
        return processedWalletData;
    }
    return null;
}

// Función principal
async function main() {
    const balances = [];

    // Iterar sobre cada billetera
    for (const wallet of walletData) {
        console.log(`Procesando wallet: ${wallet.address}`);
        const { address } = wallet;
        

        // Iterar sobre cada blockchain
        const blockchains = [
            "BTC", "BCH", "LTC", "DASH", "DOGE", "ETH", "OKTC", "BSC",
            "ETC", "POLYGON", "AVAXC", "ETHW", "FTM",
            "GNOSIS", "RONIN", "TRON", "BASE"
        ];
        // "BTC", "BCH", "LTC", "DASH", "DOGE", "ETH", "OKTC", "XLAYER", "XLAYER_TESTNET", "BSC",
        // "ETC", "POLYGON", "AVAXC", "ETHW", "DIS", "FTM", "OP", "ARBITRUM", "KLAYTN", "ZKSYNC",
        // "GNOSIS", "RONIN", "LINEA", "POLYGON_ZKEVM", "APT", "SUI", "TRON", "BASE", "SCROLL",
        // "OMEGA", "OPBNB", "MANTA", "CANTO", "SEPOLIA_TESTNET", "GOERLI_TESTNET", "AMOY_TESTNET",
        // "MUMBAI_TESTNET", "POLYGON_ZKEVM_TESTNET"


        for (const blockchain of blockchains) {
            const balanceData = await queryBalance(blockchain, address);
            console.log('Por consultar el balance en ' + blockchain)
            if (balanceData && balanceData.length > 0) {
                const { balance } = balanceData[0];
                console.log(`Balance para ${address} en ${blockchain}: ${balance}`);
                const processedData = processBalance(wallet, blockchain, address, balance);
                if (processedData) {
                    console.log('Agregado a la lista de balances:', processedData);
                    balances.push(processedData);
                    // Escribir el objeto en un nuevo archivo JSON
                    fs.writeFileSync('addresses_with_balance.json', JSON.stringify(balances, null, 2));
                }
            }
        }
    }


}

// Ejecutar la función principal
main();
