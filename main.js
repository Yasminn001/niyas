// ===== FUNÇÕES GERAIS =====
function mascaraCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
    cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    return cpf;
}

function mascaraTelefone(telefone) {
    telefone = telefone.replace(/\D/g, '');
    telefone = telefone.replace(/^(\d{2})(\d)/g, '($1) $2');
    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');
    return telefone;
}

function calcularIdade(dataNascimento) {
    if (!dataNascimento) return 'N/A';
    const nascimento = new Date(dataNascimento);
    const hoje = new Date();
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    if (hoje.getMonth() < nascimento.getMonth() || 
        (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate())) {
        idade--;
    }
    return idade;
}

// ===== GERENCIAMENTO DE ALUNOS =====
function getAlunos() {
    return JSON.parse(localStorage.getItem('alunos') || '[]');
}

function salvarAlunos(alunos) {
    localStorage.setItem('alunos', JSON.stringify(alunos));
}

function adicionarAluno(aluno) {
    const alunos = getAlunos();
    
    // Verificar se email já existe
    if (alunos.some(a => a.email === aluno.email)) {
        throw new Error('Já existe um cadastro com este e-mail!');
    }
    
    // Verificar se CPF já existe
    if (alunos.some(a => a.cpf === aluno.cpf)) {
        throw new Error('Já existe um cadastro com este CPF!');
    }
    
    alunos.push(aluno);
    salvarAlunos(alunos);
    return true;
}

// ===== AUTENTICAÇÃO =====
function fazerLoginAdmin(email, senha) {
    if (email === 'admin@niyas.edu.br' && senha === 'admin123') {
        sessionStorage.setItem('adminLogado', 'true');
        sessionStorage.setItem('adminEmail', email);
        return true;
    }
    return false;
}

function fazerLoginAluno(email, senha) {
    const alunos = getAlunos();
    const aluno = alunos.find(a => a.email === email && a.senha === senha);
    
    if (aluno) {
        sessionStorage.setItem('usuarioLogado', 'true');
        sessionStorage.setItem('usuarioEmail', email);
        sessionStorage.setItem('usuarioNome', aluno.nome);
        return true;
    }
    return false;
}

function verificarAdminLogado() {
    return sessionStorage.getItem('adminLogado') === 'true';
}

function fazerLogout() {
    sessionStorage.removeItem('adminLogado');
    sessionStorage.removeItem('adminEmail');
    sessionStorage.removeItem('usuarioLogado');
    sessionStorage.removeItem('usuarioEmail');
    sessionStorage.removeItem('usuarioNome');
}