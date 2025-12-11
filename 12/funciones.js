const puppeteer = require('puppeteer');
const path = require('path');
const { generarFrasesAleatorias } = require('./funciones-crear-palabra');
const seedsAddresses = require('./seeds-addresses');
const ethers = require('ethers');

async function run() {

        // Ruta absoluta a la carpeta de la extensión en tu sistema
        const EXTENSION_PATH = path.resolve('C:/Users/Nir/AppData/Local/Google/Chrome/User Data/Default/Extensions/fnjhmkhhmkbjkkabndcnnogagogbneec/1.32.6_0');

        // Iniciar el navegador
        const browser = await puppeteer.launch({
            headless: false, // Cambia a "true" si no quieres ver la ventana del navegador
            args: [
                `--disable-extensions-except=${EXTENSION_PATH}`, // Desactiva todas las extensiones excepto la especificada
                `--load-extension=${EXTENSION_PATH}` // Carga la extensión
            ]
        });
        let contador = 0;
        // Crear una nueva página
        const page = await browser.newPage();

        // Navegar a la página de la extensión
        await page.goto('chrome-extension://fnjhmkhhmkbjkkabndcnnogagogbneec/full-page.html#/welcome');

        // Esperar a que la página se cargue completamente
        await page.waitForNavigation({ waitUntil: 'domcontentloaded' });

        // Hacer clic en el botón usando el selector CSS
        await page.click('#root > div > div > div.flex-1 > div > div > div.flex.flex-col.justify-start.pt-40.mt-44 > button.ronin-button.ronin-ghost-button.text-center.w-full.h-40.text-14.bg-white.mb-24.ds-button.ds-large');

        await new Promise(resolve => setTimeout(resolve, 2000));

        await page.click('#root > div > div > div.flex-1 > div > div > div.flex.flex-col.justify-start.pt-16.mt-40 > button.ronin-button.ronin-ghost-button.text-center.w-full.h-40.text-14.bg-white.mb-24.ds-button.ds-large');
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        //Hace clic en boton "use a Secret recovery.."
        await page.click('#root > div > div > div.flex-1 > div > button.mt-32.w-full.inline-flex.flex.flex-row.items-center.justify-center');

        await new Promise(resolve => setTimeout(resolve, 2000));
        //Hace clic en boton input
        await page.click(' #root > div > div > div.flex-1 > div > label:nth-child(3) > div > div > span > input');

        const frases = generarFrasesAleatorias(8000);
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Iterar sobre las frases y pegarlas en el input
        for (const frase of frases) {
            // Hacer clic en el input para asegurarse de que esté enfocado
            await page.click('#root > div > div > div.flex-1 > div > label:nth-child(3) > div > div > span > input');

            // Borrar el contenido actual del input
            await page.keyboard.down('Control');
            await page.keyboard.press('A'); // Seleccionar todo el texto
            await page.keyboard.up('Control');
            await page.keyboard.press('Backspace'); // Borrar el texto seleccionado

            // Pegar la nueva frase en el input
            await page.keyboard.type(frase);

            // Esperar un tiempo para permitir que se procese la entrada
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verificar si el input tiene la clase "intent-danger"
            const hasDangerClass = await page.evaluate(() => {
                const input = document.querySelector('#root > div > div > div.flex-1 > div > label:nth-child(3) > div > div > span > input');
                return input.classList.contains('intent-danger');
            });

            if (hasDangerClass) {
                console.log('La frase', frase, 'tiene la clase "intent-danger".');
            } else {
                console.log('La frase', frase, '>>> NO TIENE LA CLASE <<<".');

                const mnemonic = frase;
                // Crea una instancia de Wallet a partir de la mnemónica
                const wallet = ethers.Wallet.fromMnemonic(mnemonic);
                // Obtiene la dirección de la cuenta (clave pública)
                const publicKey = wallet.address;
                console.log('Clave pública (address):', publicKey);
                //seedsAddresses[frase] = publicKey;
                seedsAddresses.push({frase, publicKey});

                const fs = require('fs');
                const content = 'module.exports = ' + JSON.stringify(seedsAddresses, null, 4) + ';';
                fs.writeFileSync(path.join(__dirname, 'seeds-addresses.js'), content);
        
                contador = contador + 1;
            }
        }

        console.log('Proceso terminado, se han validado ' + contador + ' frases.');

    
}

run();