const API_URL = '/api/usuarios';

const telaAcesso = document.getElementById('telaAcesso');
const telaConta = document.getElementById('telaConta');
const telaAgencia = document.getElementById('telaAgencia');

const activeEndpointBadge = document.getElementById('activeEndpointBadge');
const btnHomeLogo = document.getElementById('btnHomeLogo');
const btnTrocarConta = document.getElementById('btnTrocarConta');
const btnVisaoAgencia = document.getElementById('btnVisaoAgencia');
const btnVoltarDeAgencia = document.getElementById('btnVoltarDeAgencia');

// Acesso / Seleção de contas
const gridContas = document.getElementById('gridContas');
const emptyContas = document.getElementById('emptyContas');
const btnAtualizarAcesso = document.getElementById('btnAtualizarAcesso');
const btnCriarDemo = document.getElementById('btnCriarDemo');
const formAbrirConta = document.getElementById('formAbrirConta');

// Conta logada
const contaAgenciaNumero = document.getElementById('contaAgenciaNumero');
const contaSaudacao = document.getElementById('contaSaudacao');
const contaSaldoValor = document.getElementById('contaSaldoValor');
const btnToggleSaldo = document.getElementById('btnToggleSaldo');
const cartaoNumero = document.getElementById('cartaoNumero');
const cartaoTitular = document.getElementById('cartaoTitular');

const formDepositar = document.getElementById('formDepositar');
const formSacar = document.getElementById('formSacar');
const formPix = document.getElementById('formPix');
const painelPerfil = document.getElementById('painelPerfil');
const formPerfil = document.getElementById('formPerfil');
const pixDestinoId = document.getElementById('pixDestinoId');
const btnEnviarPix = document.getElementById('btnEnviarPix');
const btnSacarTudo = document.getElementById('btnSacarTudo');
const btnEncerrarConta = document.getElementById('btnEncerrarConta');
const listaExtrato = document.getElementById('listaExtrato');
const btnAtualizarExtrato = document.getElementById('btnAtualizarExtrato');

// Agência
const filtroTipo = document.getElementById('filtroTipo');
const filtroNumero = document.getElementById('filtroNumero');
const filtroGenero = document.getElementById('filtroGenero');
const btnAplicarFiltro = document.getElementById('btnAplicarFiltro');
const btnLimparFiltro = document.getElementById('btnLimparFiltro');
const tabelaAgencia = document.getElementById('tabelaAgencia');

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
});

let todasAsContas = [];
let contaAtual = null;
let saldoVisivel = true;

function mostrarToast(mensagem, erro = false) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${erro ? 'error' : ''}`;
    toast.textContent = mensagem;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
}

function registrarRota(metodo, rota) {
    activeEndpointBadge.textContent = `${metodo} ${rota}`;
}

function escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

function obterIniciais(nome) {
    const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return 'BM';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function formatarNumeroConta(id) {
    return String(id).padStart(4, '0');
}

function mostrarTela(nomeTela) {
    telaAcesso.classList.toggle('hidden', nomeTela !== 'acesso');
    telaConta.classList.toggle('hidden', nomeTela !== 'conta');
    telaAgencia.classList.toggle('hidden', nomeTela !== 'agencia');

    btnTrocarConta.classList.toggle('hidden', nomeTela !== 'conta');
}

// ==================== CARREGAMENTO DE CONTAS ====================
async function buscarContasDaApi() {
    registrarRota('GET', API_URL);
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Falha ao buscar contas');
    const lista = await res.json();
    todasAsContas = [...lista].sort((a, b) => a.id - b.id);
    return todasAsContas;
}

async function abrirTelaAcesso() {
    contaAtual = null;
    mostrarTela('acesso');
    try {
        await buscarContasDaApi();
        renderizarGridContas();
    } catch (err) {
        mostrarToast('Erro ao conectar no servidor Spring Boot.', true);
    }
}

function renderizarGridContas() {
    gridContas.innerHTML = '';

    if (todasAsContas.length === 0) {
        emptyContas.classList.remove('hidden');
        return;
    }

    emptyContas.classList.add('hidden');

    todasAsContas.forEach((conta) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'account-item';
        btn.innerHTML = `
            <div class="account-item-top">
                <div class="avatar">${escaparHtml(obterIniciais(conta.nome))}</div>
                <div class="account-meta">
                    <strong>${escaparHtml(conta.nome)}</strong>
                    <span>Ag 0001 • Conta #${formatarNumeroConta(conta.id)} • ${conta.idade} anos</span>
                </div>
            </div>
            <div class="account-item-bottom">
                <span class="account-balance">${formatadorMoeda.format(conta.valor)}</span>
                <span class="enter-link">Entrar →</span>
            </div>
        `;
        btn.addEventListener('click', () => entrarNaConta(conta.id));
        gridContas.appendChild(btn);
    });
}

// ==================== ABRIR NOVA CONTA ====================
formAbrirConta.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
        nome: document.getElementById('novoNome').value.trim(),
        idade: parseInt(document.getElementById('novaIdade').value, 10),
        genero: document.getElementById('novoGenero').value,
        valor: Math.trunc(Number(document.getElementById('novoSaldoInicial').value) || 0)
    };

    try {
        registrarRota('POST', API_URL);
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const msg = await res.text();
        if (!res.ok) throw new Error(msg);

        formAbrirConta.reset();
        document.getElementById('novoSaldoInicial').value = '0';
        mostrarToast('Conta aberta com sucesso! Bem-vindo(a) ao BancoM.');

        const contas = await buscarContasDaApi();
        const novaConta = contas[contas.length - 1];
        if (novaConta) {
            await entrarNaConta(novaConta.id);
        }
    } catch (err) {
        mostrarToast(err.message || 'Não foi possível abrir a conta.', true);
    }
});

btnCriarDemo.addEventListener('click', async () => {
    const demos = [
        { nome: 'Ana Souza', idade: 28, genero: 'F', valor: 4500 },
        { nome: 'Carlos Mendes', idade: 35, genero: 'M', valor: 12800 },
        { nome: 'Beatriz Lima', idade: 22, genero: 'F', valor: 1950 }
    ];

    try {
        for (const cliente of demos) {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cliente)
            });
        }
        mostrarToast('3 contas de demonstração abertas no BancoM!');
        await abrirTelaAcesso();
    } catch (err) {
        mostrarToast('Erro ao criar contas de demonstração.', true);
    }
});

// ==================== CONTA LOGADA ====================
async function entrarNaConta(id) {
    try {
        await buscarContasDaApi();
        registrarRota('GET', `${API_URL}/${id}`);
        const res = await fetch(`${API_URL}/${id}`);
        const texto = await res.text();
        const usuario = texto ? JSON.parse(texto) : null;

        if (!usuario) {
            mostrarToast('Conta não encontrada.', true);
            return abrirTelaAcesso();
        }

        contaAtual = usuario;
        mostrarTela('conta');
        renderizarCabecalhoConta();
        preencherDestinosPix();
        preencherFormularioPerfil();
        await carregarExtrato();
    } catch (err) {
        mostrarToast('Erro ao acessar a conta.', true);
    }
}

function renderizarCabecalhoConta() {
    if (!contaAtual) return;
    const numFormatado = formatarNumeroConta(contaAtual.id);
    contaAgenciaNumero.textContent = `Agência 0001 • Conta #${numFormatado}`;
    contaSaudacao.textContent = `Olá, ${contaAtual.nome}`;
    contaSaldoValor.textContent = saldoVisivel
        ? formatadorMoeda.format(contaAtual.valor)
        : 'R$ ••••••';

    cartaoNumero.textContent = `0001  ••••  ••••  ${numFormatado}`;
    cartaoTitular.textContent = contaAtual.nome.toUpperCase();
}

function preencherDestinosPix() {
    pixDestinoId.innerHTML = '';
    const outrasContas = todasAsContas.filter(c => c.id !== contaAtual?.id);

    if (outrasContas.length === 0) {
        const opt = new Option('Abra outra conta primeiro para transferir', '');
        opt.disabled = true;
        opt.selected = true;
        pixDestinoId.add(opt);
        btnEnviarPix.disabled = true;
        return;
    }

    btnEnviarPix.disabled = false;
    outrasContas.forEach((c) => {
        const label = `Conta #${formatarNumeroConta(c.id)} — ${c.nome}`;
        pixDestinoId.add(new Option(label, c.id));
    });
}

function preencherFormularioPerfil() {
    if (!contaAtual) return;
    document.getElementById('perfilNome').value = contaAtual.nome;
    document.getElementById('perfilIdade').value = contaAtual.idade;

    const selectGen = document.getElementById('perfilGenero');
    const existe = Array.from(selectGen.options).some(o => o.value === contaAtual.genero);
    if (!existe && contaAtual.genero) {
        selectGen.add(new Option(contaAtual.genero, contaAtual.genero));
    }
    selectGen.value = contaAtual.genero;
}

async function carregarExtrato() {
    if (!contaAtual) return;
    try {
        const rota = `${API_URL}/${contaAtual.id}/transacoes`;
        registrarRota('GET', rota);
        const res = await fetch(rota);
        if (!res.ok) throw new Error('Falha ao carregar extrato');
        const transacoes = await res.json();
        renderizarExtrato(transacoes);
    } catch (err) {
        mostrarToast('Erro ao carregar o extrato.', true);
    }
}

function renderizarExtrato(transacoes) {
    listaExtrato.innerHTML = '';

    if (transacoes.length === 0) {
        listaExtrato.innerHTML = `<li class="muted" style="padding: 18px 0;">Nenhuma movimentação registrada ainda.</li>`;
        return;
    }

    transacoes.forEach((t) => {
        const entrada = t.tipo === 'ABERTURA' || t.tipo === 'DEPOSITO' || t.tipo === 'PIX_RECEBIDO';
        const sinal = entrada ? '+' : '-';
        const icone = t.tipo === 'PIX_ENVIADO' || t.tipo === 'PIX_RECEBIDO'
            ? '❖'
            : entrada ? '↓' : '↑';

        const li = document.createElement('li');
        li.className = 'statement-item';
        li.innerHTML = `
            <div class="st-left">
                <div class="st-icon ${entrada ? 'st-in' : 'st-out'}">${icone}</div>
                <div class="st-desc">
                    <strong>${escaparHtml(t.descricao)}</strong>
                    <span>${escaparHtml(t.dataHora)}</span>
                </div>
            </div>
            <div class="st-right">
                <span class="st-amount ${entrada ? 'plus' : 'minus'}">${sinal} ${formatadorMoeda.format(t.valor)}</span>
                <span class="st-after">Saldo: ${formatadorMoeda.format(t.saldoApos)}</span>
            </div>
        `;
        listaExtrato.appendChild(li);
    });
}

// Alternar abas de operação (Depositar, Sacar, Pix, Meus Dados)
document.querySelectorAll('.action-tile').forEach((botao) => {
    botao.addEventListener('click', () => {
        document.querySelectorAll('.action-tile').forEach(b => b.classList.remove('active'));
        botao.classList.add('active');

        const op = botao.dataset.operacao;
        formDepositar.classList.toggle('hidden', op !== 'depositar');
        formSacar.classList.toggle('hidden', op !== 'sacar');
        formPix.classList.toggle('hidden', op !== 'pix');
        painelPerfil.classList.toggle('hidden', op !== 'perfil');
    });
});

// Chips rápidos de valor
document.querySelectorAll('[data-add-input]').forEach((chip) => {
    chip.addEventListener('click', () => {
        const input = document.getElementById(chip.dataset.addInput);
        const atual = Number(input.value) || 0;
        input.value = atual + Number(chip.dataset.valor);
    });
});

document.querySelectorAll('[data-set-input]').forEach((chip) => {
    chip.addEventListener('click', () => {
        const input = document.getElementById(chip.dataset.setInput);
        input.value = chip.dataset.valor;
    });
});

btnSacarTudo.addEventListener('click', () => {
    if (contaAtual && contaAtual.valor > 0) {
        document.getElementById('valorSaque').value = contaAtual.valor;
    }
});

btnToggleSaldo.addEventListener('click', () => {
    saldoVisivel = !saldoVisivel;
    renderizarCabecalhoConta();
});

// ==================== OPERAÇÕES BANCÁRIAS ====================
formDepositar.addEventListener('submit', async (e) => {
    e.preventDefault();
    const valor = Math.trunc(Number(document.getElementById('valorDeposito').value));
    const rota = `${API_URL}/${contaAtual.id}/depositos`;

    try {
        registrarRota('POST', rota);
        const res = await fetch(rota, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ valor })
        });
        if (!res.ok) throw new Error(await res.text());

        contaAtual = await res.json();
        formDepositar.reset();
        renderizarCabecalhoConta();
        await buscarContasDaApi();
        await carregarExtrato();
        mostrarToast(`Depósito de ${formatadorMoeda.format(valor)} confirmado!`);
    } catch (err) {
        mostrarToast(err.message || 'Erro ao realizar depósito.', true);
    }
});

formSacar.addEventListener('submit', async (e) => {
    e.preventDefault();
    const valor = Math.trunc(Number(document.getElementById('valorSaque').value));
    const rota = `${API_URL}/${contaAtual.id}/saques`;

    try {
        registrarRota('POST', rota);
        const res = await fetch(rota, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ valor })
        });
        if (!res.ok) throw new Error(await res.text());

        contaAtual = await res.json();
        formSacar.reset();
        renderizarCabecalhoConta();
        await buscarContasDaApi();
        await carregarExtrato();
        mostrarToast(`Saque de ${formatadorMoeda.format(valor)} realizado!`);
    } catch (err) {
        mostrarToast(err.message || 'Erro ao realizar saque.', true);
    }
});

formPix.addEventListener('submit', async (e) => {
    e.preventDefault();
    const destinoId = parseInt(pixDestinoId.value, 10);
    const valor = Math.trunc(Number(document.getElementById('valorPix').value));
    const rota = `${API_URL}/${contaAtual.id}/transferencias`;

    try {
        registrarRota('POST', rota);
        const res = await fetch(rota, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ destinoId, valor })
        });
        if (!res.ok) throw new Error(await res.text());

        contaAtual = await res.json();
        formPix.reset();
        await buscarContasDaApi();
        preencherDestinosPix();
        renderizarCabecalhoConta();
        await carregarExtrato();
        mostrarToast(`Pix de ${formatadorMoeda.format(valor)} enviado com sucesso!`);
    } catch (err) {
        mostrarToast(err.message || 'Erro ao enviar Pix.', true);
    }
});

formPerfil.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rota = `${API_URL}/${contaAtual.id}`;
    const payload = {
        nome: document.getElementById('perfilNome').value.trim(),
        idade: parseInt(document.getElementById('perfilIdade').value, 10),
        genero: document.getElementById('perfilGenero').value,
        valor: contaAtual.valor
    };

    try {
        registrarRota('PUT', rota);
        const res = await fetch(rota, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const msg = await res.text();
        if (!res.ok) throw new Error(msg);

        mostrarToast(msg || 'Dados atualizados!');
        await entrarNaConta(contaAtual.id);
    } catch (err) {
        mostrarToast(err.message || 'Erro ao atualizar dados.', true);
    }
});

btnEncerrarConta.addEventListener('click', async () => {
    if (!contaAtual) return;
    const ok = window.confirm(`Tem certeza que deseja encerrar a conta de "${contaAtual.nome}"?`);
    if (!ok) return;

    try {
        const rota = `${API_URL}/${contaAtual.id}`;
        registrarRota('DELETE', rota);
        const res = await fetch(rota, { method: 'DELETE' });
        const msg = await res.text();
        if (!res.ok) throw new Error(msg);

        mostrarToast(msg || 'Conta encerrada.');
        await abrirTelaAcesso();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao encerrar conta.', true);
    }
});

// ==================== VISÃO AGÊNCIA (GERENTE) ====================
async function abrirVisaoAgencia() {
    mostrarTela('agencia');
    filtroTipo.value = 'todos';
    atualizarControlesFiltro();
    await executarFiltroAgencia();
}

function atualizarControlesFiltro() {
    const tipo = filtroTipo.value;
    const usaNumero = tipo === 'id' || tipo === 'idade-menor' || tipo === 'idade-maior';
    filtroNumero.classList.toggle('hidden', !usaNumero);
    filtroGenero.classList.toggle('hidden', tipo !== 'genero');
    btnAplicarFiltro.classList.toggle('hidden', tipo === 'todos');
    btnLimparFiltro.classList.toggle('hidden', tipo === 'todos');
}

async function executarFiltroAgencia() {
    const tipo = filtroTipo.value;
    try {
        let lista = [];
        if (tipo === 'todos') {
            lista = await buscarContasDaApi();
        } else if (tipo === 'id') {
            const id = filtroNumero.value.trim();
            if (!id) return mostrarToast('Informe o ID da conta.', true);
            const rota = `${API_URL}/${encodeURIComponent(id)}`;
            registrarRota('GET', rota);
            const res = await fetch(rota);
            const txt = await res.text();
            const u = txt ? JSON.parse(txt) : null;
            lista = u ? [u] : [];
        } else if (tipo === 'genero') {
            const rota = `${API_URL}?genero=${encodeURIComponent(filtroGenero.value)}`;
            registrarRota('GET', rota);
            const res = await fetch(rota);
            lista = await res.json();
        } else {
            const idade = filtroNumero.value.trim();
            if (!idade) return mostrarToast('Informe a idade.', true);
            const param = tipo === 'idade-menor' ? 'idadeMenor' : 'idadeMaior';
const rota = `${API_URL}?${param}=${encodeURIComponent(idade)}`;
            registrarRota('GET', rota);
            const res = await fetch(rota);
            lista = await res.json();
        }

        renderizarTabelaAgencia(lista);
    } catch (err) {
        mostrarToast('Erro ao consultar contas.', true);
    }
}

function renderizarTabelaAgencia(lista) {
    const ordenada = [...lista].sort((a, b) => a.id - b.id);
    document.getElementById('agenciaTotal').textContent = ordenada.length;
    const soma = ordenada.reduce((acc, c) => acc + (Number(c.valor) || 0), 0);
    document.getElementById('agenciaCustodia').textContent = formatadorMoeda.format(soma);
    document.getElementById('agenciaIdadeMedia').textContent = ordenada.length
        ? `${Math.round(ordenada.reduce((acc, c) => acc + c.idade, 0) / ordenada.length)} anos`
        : '—';

    tabelaAgencia.innerHTML = '';
    if (ordenada.length === 0) {
        tabelaAgencia.innerHTML = `<tr><td colspan="6" class="muted" style="text-align:center; padding: 24px;">Nenhuma conta encontrada.</td></tr>`;
        return;
    }

    ordenada.forEach((c) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><code>#${formatarNumeroConta(c.id)}</code></td>
            <td><strong>${escaparHtml(c.nome)}</strong></td>
            <td>${c.idade} anos</td>
            <td>${escaparHtml(c.genero)}</td>
            <td class="col-right"><strong style="color:#059669">${formatadorMoeda.format(c.valor)}</strong></td>
            <td class="col-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-acessar="${c.id}">Entrar na Conta →</button>
            </td>
        `;
        tabelaAgencia.appendChild(tr);
    });
}

tabelaAgencia.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-acessar]');
    if (btn) entrarNaConta(Number(btn.dataset.acessar));
});

filtroTipo.addEventListener('change', () => {
    filtroNumero.value = '';
    atualizarControlesFiltro();
    if (filtroTipo.value === 'todos' || filtroTipo.value === 'genero') {
        executarFiltroAgencia();
    }
});
filtroGenero.addEventListener('change', executarFiltroAgencia);
btnAplicarFiltro.addEventListener('click', executarFiltroAgencia);
btnLimparFiltro.addEventListener('click', () => {
    filtroTipo.value = 'todos';
    filtroNumero.value = '';
    atualizarControlesFiltro();
    executarFiltroAgencia();
});

// Navegação geral
btnHomeLogo.addEventListener('click', abrirTelaAcesso);
btnTrocarConta.addEventListener('click', abrirTelaAcesso);
btnAtualizarAcesso.addEventListener('click', abrirTelaAcesso);
btnAtualizarExtrato.addEventListener('click', carregarExtrato);
btnVisaoAgencia.addEventListener('click', abrirVisaoAgencia);
btnVoltarDeAgencia.addEventListener('click', () => {
    if (contaAtual) {
        entrarNaConta(contaAtual.id);
    } else {
        abrirTelaAcesso();
    }
});

// Inicializar app
abrirTelaAcesso();
