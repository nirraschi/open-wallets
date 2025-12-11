// funciones-palabras.js

const bip39 = require('./bip39-words'); // Importar el array de palabras de bip39-words.js

// Función para generar frases aleatorias
function generarFrasesAleatorias(cantidad) {
    const frases = [];
    const frasesGeneradas = new Set();

    // Generar frases aleatorias hasta alcanzar la cantidad deseada
    while (frases.length < cantidad) {
        const palabras = [];
        // Tomar 12 palabras aleatorias de bip39
        for (let i = 0; i < 12; i++) {
            const palabraAleatoria = bip39[Math.floor(Math.random() * bip39.length)];
            palabras.push(palabraAleatoria);
        }
        // Construir la frase como una cadena de texto
        let frase = palabras.join(' ');
        
        // Verificar si la frase termina con un espacio y eliminarlo si es necesario
        if (frase.endsWith(' ')) {
            frase = frase.trimRight();
        }
        
        // Agregar la frase al array si no está repetida
        if (!frasesGeneradas.has(frase)) {
            frases.push(frase);
            frasesGeneradas.add(frase);
        }
    }
    return frases;
}

module.exports = { generarFrasesAleatorias };
