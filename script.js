// API ExchangeRate (gratuita, sem chave)
const API_URL = 'https://api.exchangerate-api.com/v4/latest/USD';

// Elementos DOM
const valorInput = document.getElementById('valorInput');
const moedaOrigem = document.getElementById('moedaOrigem');
const moedaDestino = document.getElementById('moedaDestino');
const inverterBtn = document.getElementById('inverterBtn');
const converterBtn = document.getElementById('converterBtn');
const loading = document.getElementById('loading');
const erro = document.getElementById('erro');
const resultado = document.getElementById('resultado');
const valorOriginalEl = resultado.querySelector('.valor-original');
const valorConvertidoEl = resultado.querySelector('.valor-convertido');

// Carregar preferências do LocalStorage
document.addEventListener('DOMContentLoaded', carregarPreferencias);

// Event listeners
converterBtn.addEventListener('click', converter);
inverterBtn.addEventListener('click', inverterMoedas);
valorInput.addEventListener('keypress', (e) => e.key === 'Enter' && converter());

// Função principal de conversão
async function converter() {
    const valor = parseFloat(valorInput.value);
    
    if (isNaN(valor) || valor <= 0) {
        mostrarErro('Digite um valor válido!');
        return;
    }

    mostrarLoading(true);
    esconderErro();
    esconderResultado();

    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Erro na API');
        
        const data = await response.json();
        const taxas = data.rates;
        
        const taxaOrigem = taxas[moedaOrigem.value];
        const taxaDestino = taxas[moedaDestino.value];
        
        if (!taxaOrigem || !taxaDestino) {
            throw new Error('Moeda não suportada!');
        }
        
        // Lógica USD pivot: valorUSD = valor / taxaOrigem * taxaDestino
        const valorUSD = valor / taxaOrigem;
        const resultado = valorUSD * taxaDestino;
        
        // Formatar com Intl.NumberFormat
        const formatterOrigem = new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: moedaOrigem.value
        });
        const formatterDestino = new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: moedaDestino.value
        });
        
        valorOriginalEl.innerHTML = `1 ${moedaOrigem.value} = ${formatterDestino.format(1 / taxaOrigem * taxaDestino)}`;
        valorConvertidoEl.textContent = formatterDestino.format(resultado);
        
        salvarPreferencias();
        mostrarResultado();
        
    } catch (error) {
        mostrarErro(error.message);
    } finally {
        mostrarLoading(false);
    }
}

// Inverter moedas
function inverterMoedas() {
    [moedaOrigem.value, moedaDestino.value] = [moedaDestino.value, moedaOrigem.value];
    converter(); // Auto-converte após inverter
}

// LocalStorage
function carregarPreferencias() {
    const prefs = JSON.parse(localStorage.getItem('conversorPrefs') || '{}');
    valorInput.value = prefs.valor || '';
    moedaOrigem.value = prefs.origem || 'BRL';
    moedaDestino.value = prefs.destino || 'USD';
}

function salvarPreferencias() {
    const prefs = {
        valor: valorInput.value,
        origem: moedaOrigem.value,
        destino: moedaDestino.value
    };
    localStorage.setItem('conversorPrefs', JSON.stringify(prefs));
}

// UI Utils
function mostrarLoading(visivel = true) {
    loading.classList.toggle('hidden', !visivel);
}

function mostrarErro(msg) {
    erro.textContent = msg;
    erro.classList.remove('hidden');
    esconderLoading();
}

function esconderErro() {
    erro.classList.add('hidden');
}

function esconderResultado() {
    resultado.classList.add('hidden');
}

function mostrarResultado() {
    resultado.classList.remove('hidden');
}

function esconderLoading() {
    loading.classList.add('hidden');
}

/*
 * Instruções:
 * 1. API gratuita, sem chave necessária
 * 2. Abra index.html no navegador
 * 3. Teste conversões (ex: 100 BRL -> USD)
 * 4. Botão ↔️ inverte automaticamente e converte
 */
