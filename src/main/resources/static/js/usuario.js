const API_USUARIOS = '/api/usuarios';
const API_FAZENDAS = '/api/fazendas';

let listaUsuariosCache = [];

document.addEventListener('DOMContentLoaded', () => {
    carregarFazendasTopbar();
    carregarUsuarios();

    document.getElementById('form-usuario').addEventListener('submit', salvarUsuario);
    document.getElementById('filtro-busca').addEventListener('input', renderizarTabelaFiltrada);
    document.getElementById('filtro-status').addEventListener('change', renderizarTabelaFiltrada);
});

function exibirMensagem(tipo, texto) {
    const sucessoEl = document.getElementById('alerta-sucesso');
    const erroEl = document.getElementById('alerta-erro');
    sucessoEl.style.display = 'none';
    erroEl.style.display = 'none';

    if (tipo === 'sucesso') {
        sucessoEl.textContent = texto;
        sucessoEl.style.display = 'block';
    } else {
        erroEl.textContent = texto;
        erroEl.style.display = 'block';
    }
}

function focarPesquisa() {
    const campoBusca = document.getElementById('filtro-busca');
    campoBusca.scrollIntoView({ behavior: 'smooth' });
    campoBusca.focus();
}

// Preenche o seletor de Fazenda Ativa na barra de contexto
async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) return;

        const fazendas = await response.json();
        select.innerHTML = '';

        if (fazendas.length === 0) {
            select.innerHTML = '<option value="">Nenhuma fazenda cadastrada</option>';
            return;
        }

        fazendas.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.nome;
            select.appendChild(opt);
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}

// Busca todos os usuários da API (GET)
async function carregarUsuarios() {
    const tbody = document.getElementById('tabela-usuarios');

    try {
        const response = await fetch(API_USUARIOS);
        if (!response.ok) throw new Error('Erro ao buscar usuários.');

        listaUsuariosCache = await response.json();
        renderizarTabelaFiltrada();
    } catch {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #c1121f;">Erro ao carregar usuários do servidor.</td></tr>';
    }
}

// Filtra e preenche a tabela
function renderizarTabelaFiltrada() {
    const tbody = document.getElementById('tabela-usuarios');
    const termo = document.getElementById('filtro-busca').value.toLowerCase().trim();
    const statusFiltro = document.getElementById('filtro-status').value;

    const filtrados = listaUsuariosCache.filter(u => {
        const bateTexto =
            u.nome.toLowerCase().includes(termo) ||
            u.cpf.toLowerCase().includes(termo) ||
            u.email.toLowerCase().includes(termo);

        const bateStatus =
            statusFiltro === 'TODOS' ||
            (statusFiltro === 'ATIVO' && u.ativo === true) ||
            (statusFiltro === 'INATIVO' && u.ativo === false);

        return bateTexto && bateStatus;
    });

    tbody.innerHTML = '';

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Nenhum usuário encontrado.</td></tr>';
        return;
    }

    filtrados.forEach(u => {
        const dataFormatada = u.criadoEm ? new Date(u.criadoEm).toLocaleDateString('pt-BR') : '-';
        const badgeStatus = u.ativo
            ? '<span class="badge badge-ativo">Ativo</span>'
            : '<span class="badge badge-inativo">Inativo</span>';

        const botaoStatus = u.ativo
            ? `<button type="button" class="btn btn-danger btn-sm" onclick="prepararInativacao(${u.id})">Inativar</button>`
            : `<button type="button" class="btn btn-info btn-sm" onclick="prepararReativacao(${u.id})">Reativar</button>`;

            const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${u.id}</td>
            <td><strong>${u.nome}</strong></td>
            <td>${u.fone}</td>
            <td>${u.cpf}</td>
            <td>${u.email}</td>
            <td><span class="badge badge-terracota">${u.perfil}</span></td>
            <td>${badgeStatus}</td>
            <td>${dataFormatada}</td>
            <td class="table-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="editarUsuario(${u.id})">Editar</button>
                ${botaoStatus}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Salvar novo usuário (POST) ou atualizar existente (PUT)
async function salvarUsuario(e) {
    e.preventDefault();

    const id = document.getElementById('usuario-id').value;
    const btnSalvar = document.getElementById('btn-salvar');

    const payload = {
        nome: document.getElementById('nome').value.trim(),
        fone: document.getElementById('fone').value.trim(),
        cpf: document.getElementById('cpf').value.trim(),
        email: document.getElementById('email').value.trim(),
        senha: document.getElementById('senha').value,
        perfil: document.getElementById('perfil').value,
        ativo: document.getElementById('ativo').value === 'true'
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_USUARIOS}/${id}` : API_USUARIOS;

    try {
        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Salvando...';

        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            exibirMensagem('sucesso', id ? 'Usuário atualizado com sucesso!' : 'Usuário cadastrado com sucesso!');
            prepararNovoCadastro();
            carregarUsuarios();
        } else {
            const erroData = await response.text();
            try {
                const jsonErro = JSON.parse(erroData);
                if (jsonErro.errors && jsonErro.errors.length > 0) {
                    exibirMensagem('erro', jsonErro.errors.map(err => err.defaultMessage).join(' | '));
                } else {
                    exibirMensagem('erro', jsonErro.message || erroData);
                }
            } catch {
                exibirMensagem('erro', erroData || 'Erro ao salvar usuário.');
            }
        }
        } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.textContent = id ? 'Atualizar' : 'Salvar';
    }
}

// Carrega dados do usuário no formulário central
async function editarUsuario(id, forcarStatus = null) {
    try {
        const response = await fetch(`${API_USUARIOS}/${id}`);
        if (!response.ok) throw new Error('Usuário não encontrado.');

        const u = await response.json();
        document.getElementById('usuario-id').value = u.id;
        document.getElementById('nome').value = u.nome;
        document.getElementById('fone').value = u.fone;
        document.getElementById('cpf').value = u.cpf;
        document.getElementById('email').value = u.email;
        document.getElementById('senha').value = '';
        document.getElementById('perfil').value = u.perfil;
        document.getElementById('ativo').value = forcarStatus !== null ? String(forcarStatus) : String(u.ativo);

        if (forcarStatus === false) {
            document.getElementById('titulo-form').textContent = `Inativando Usuário #${u.id} (${u.nome})`;
            exibirMensagem('erro', 'Informe uma senha para confirmar a inativação e clique em "Atualizar".');
        } else if (forcarStatus === true) {
            document.getElementById('titulo-form').textContent = `Reativando Usuário #${u.id} (${u.nome})`;
            exibirMensagem('sucesso', 'Informe uma senha para confirmar a reativação e clique em "Atualizar".');
        } else {
            document.getElementById('titulo-form').textContent = `Editando Usuário #${u.id}`;
        }

        document.getElementById('label-senha').textContent = 'Nova Senha *';
        document.getElementById('btn-salvar').textContent = 'Atualizar';
        document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('senha').focus();
        } catch (error) {
        exibirMensagem('erro', error.message);
    }
}

function prepararInativacao(id) {
    editarUsuario(id, false);
}

function prepararReativacao(id) {
    editarUsuario(id, true);
}

function prepararNovoCadastro() {
    document.getElementById('form-usuario').reset();
    document.getElementById('usuario-id').value = '';
    document.getElementById('titulo-form').textContent = 'Cadastrar Novo Usuário';
    document.getElementById('label-senha').textContent = 'Senha *';
    document.getElementById('btn-salvar').textContent = 'Salvar';
    document.getElementById('nome').focus();
}