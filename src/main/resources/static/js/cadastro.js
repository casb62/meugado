document.addEventListener('DOMContentLoaded', () => {
	const formCadastro = document.getElementById('form-cadastro');

	if (!formCadastro) return;

	formCadastro.addEventListener('submit', async function(e) {
		e.preventDefault();

		const msgErro = document.getElementById('msg-erro');
		const btnSalvar = document.getElementById('btn-salvar');
		msgErro.style.display = 'none';

		const senha = document.getElementById('senha').value;
		const confirmarSenha = document.getElementById('confirmar-senha').value;

		if (senha !== confirmarSenha) {
			msgErro.textContent = 'As senhas digitadas não conferem.';
			msgErro.style.display = 'block';
			return;
		}

		// Monta o objeto exatamente no padrão esperado por UsuarioRequestDTO
		const payload = {
			nome: document.getElementById('nome').value.trim(),
			fone: document.getElementById('fone').value.trim(),
			cpf: document.getElementById('cpf').value.trim(),
			email: document.getElementById('email').value.trim(),
			senha: senha,
			perfil: 'OPERADOR',
			ativo: true
		};

		try {
			btnSalvar.disabled = true;
			btnSalvar.textContent = 'Cadastrando...';

			const response = await fetch('/api/usuarios', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});

			if (response.ok) {
				window.location.href = '/login.html?cadastrado=true';
			} else {
				const erroData = await response.text();
				try {
					const jsonErro = JSON.parse(erroData);
					if (jsonErro.errors && jsonErro.errors.length > 0) {
						msgErro.textContent = jsonErro.errors.map(err => err.defaultMessage).join(' | ');
					} else {
						msgErro.textContent = jsonErro.message || erroData;
					}
				} catch {
					msgErro.textContent = erroData || 'Erro ao realizar cadastro.';
				}
				msgErro.style.display = 'block';
			}

		} catch (error) {
			msgErro.textContent = 'Erro de conexão com o servidor.';
			msgErro.style.display = 'block';
		} finally {
			btnSalvar.disabled = false;
			btnSalvar.textContent = 'Finalizar Cadastro';
		}
	});
});