const ethers = require('ethers');
const { generarFrasesAleatorias } = require('./funciones-crear-palabra-24');
const axios = require('axios');
const fs = require('fs');

const apiKey = 'f067f1ca-1f09-48fd-9288-cfd529d39936';

//const frases = generarFrasesAleatorias(3000);

const frases = ["security snap festival ivory practice ahead camera rule daughter able toss layer"]
const seedsAddresses = [];


for (const frase of frases) {
    try {
        const mnemonic = frase;
    // Crea una instancia de Wallet a partir de la mnemónica
        const wallet = ethers.Wallet.fromMnemonic(mnemonic);

    // Obtiene la dirección de la cuenta (clave pública)
        const address = wallet.address;
        console.log('Clave pública (address):', address);
        seedsAddresses.push({frase, address});

        const fs = require('fs');
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}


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

function processBalance(wallet, chainShortName, address, balance) {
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

async function main() {
    const balances = [];

    // Iterar sobre cada billetera
    for (const wallet of seedsAddresses) {
        console.log(`Procesando wallet: ${wallet.address}`);
        const { address } = wallet;
        

        // Iterar sobre cada blockchain
        const blockchains = [
            "BTC", "BCH", "LTC", "DASH", "DOGE", "ETH", "OKTC", "BSC",
            "ETC", "POLYGON", "ETHW", "RONIN", "TRON", "BASE", "OP"
        ];

        for (const blockchain of blockchains) {
            const balanceData = await queryBalance(blockchain, address);
            console.log('Por consultar el balance en ' + blockchain)
            if (balanceData && balanceData.length > 0) {
                const { balance } = balanceData[0].balance;
                console.log(`Balance para ${address} en ${blockchain}: ${balance}`);
                const processedData = processBalance(wallet, blockchain, address, balance);
                if (processedData) {
                    console.log('Agregado a la lista de balances:', processedData);
                    balances.push(processedData);
                    // Escribir el objeto en un nuevo archivo JSON
                    fs.writeFileSync('prueba-2.js', JSON.stringify(balances, null, 2));
                }
            }
        }
    }


}

// Ejecutar la función principal
main();

