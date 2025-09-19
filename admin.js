function loadStudents() {
    const students = getStudents();
    const tbody = document.getElementById('students-list');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Nenhum aluno cadastrado</td></tr>';
        return;
    }
    
    students.forEach(student => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${student.nome}</td>
            <td>${student.email}</td>
            <td>${student.cpf}</td>
            <td>${formatCourseName(student.curso)}</td>
            <td><span class="status-badge status-${student.status}">${formatStatus(student.status)}</span></td>
            <td class="action-buttons">
                <button class="btn-action btn-edit" data-id="${student.id}"><i class="fas fa-edit"></i></button>
                <button class="btn-action btn-delete" data-id="${student.id}"><i class="fas fa-trash"></i></button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Adicionar event listeners para os botões
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const studentId = parseInt(this.getAttribute('data-id'));
            editStudent(studentId);
        });
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const studentId = parseInt(this.getAttribute('data-id'));
            deleteStudent(studentId);
        });
    });
}

// Formatar nome do curso para exibição
function formatCourseName(courseKey) {
    const courses = {
        'medicina-veterinaria': 'Medicina Veterinária',
        'especializacao-cirurgia': 'Especialização em Cirurgia',
        'especializacao-animais-silvestres': 'Especialização em Animais Silvestres'
    };
    
    return courses[courseKey] || courseKey;
}

// Formatar status para exibição
function formatStatus(status) {
    const statusMap = {
        'ativo': 'Ativo',
        'inativo': 'Inativo',
        'formado': 'Formado'
    };
    
    return statusMap[status] || status;
}

// Adicionar novo aluno
function addStudent(studentData) {
    const students = getStudents();
    
    // Verificar se o e-mail já existe
    if (students.find(student => student.email === studentData.email)) {
        alert('Já existe um aluno com este e-mail!');
        return false;
    }
    
    // Verificar se o CPF já existe
    if (students.find(student => student.cpf === studentData.cpf)) {
        alert('Já existe um aluno com este CPF!');
        return false;
    }
    
    // Adicionar novo aluno
    const newStudent = {
        id: students.length > 0 ? Math.max(...students.map(student => student.id)) + 1 : 1,
        nome: studentData.nome,
        email: studentData.email,
        cpf: studentData.cpf,
        curso: studentData.curso,
        status: studentData.status,
        dataCadastro: new Date().toISOString()
    };
    
    students.push(newStudent);
    saveStudents(students);
    
    return true;
}

// Handler para adicionar aluno
function addStudentHandler(e) {
    e.preventDefault();
    
    const studentData = {
        nome: document.getElementById('add-nome').value,
        email: document.getElementById('add-email').value,
        cpf: document.getElementById('add-cpf').value,
        curso: document.getElementById('add-curso').value,
        status: document.getElementById('add-status').value
    };
    
    // Validação básica
    if (!studentData.nome || !studentData.email || !studentData.cpf) {
        alert('Por favor, preencha todos os campos obrigatórios!');
        return;
    }
    
    if (addStudent(studentData)) {
        alert('Aluno adicionado com sucesso!');
        document.getElementById('add-student-form').reset();
        loadStudents();
    }
}

// Editar aluno
function editStudent(studentId) {
    const students = getStudents();
    const student = students.find(s => s.id === studentId);
    
    if (!student) {
        alert('Aluno não encontrado!');
        return;
    }
    
    // Preencher formulário com dados do aluno
    document.getElementById('add-nome').value = student.nome;
    document.getElementById('add-email').value = student.email;
    document.getElementById('add-cpf').value = student.cpf;
    document.getElementById('add-curso').value = student.curso;
    document.getElementById('add-status').value = student.status;
    
    // Alterar o botão para "Atualizar"
    const form = document.getElementById('add-student-form');
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.innerHTML = '<span><i class="fas fa-sync-alt"></i> Atualizar Aluno</span>';
    
    // Armazenar o ID do aluno sendo editado
    form.setAttribute('data-editing-id', studentId);
    
    // Remover event listener antigo temporariamente
    form.onsubmit = function(e) {
        e.preventDefault();
        updateStudentHandler(studentId);
    };
}

// Atualizar aluno
function updateStudent(studentId, studentData) {
    const students = getStudents();
    const studentIndex = students.findIndex(s => s.id === studentId);
    
    if (studentIndex === -1) {
        return false;
    }
    
    // Verificar se o e-mail já existe em outro aluno
    const emailExists = students.some((s, index) => 
        index !== studentIndex && s.email === studentData.email
    );
    
    if (emailExists) {
        alert('Já existe outro aluno com este e-mail!');
        return false;
    }
    
    // Verificar se o CPF já existe em outro aluno
    const cpfExists = students.some((s, index) => 
        index !== studentIndex && s.cpf === studentData.cpf
    );
    
    if (cpfExists) {
        alert('Já existe outro aluno com este CPF!');
        return false;
    }
    
    // Atualizar dados do aluno
    students[studentIndex] = {
        ...students[studentIndex],
        ...studentData
    };
    
    saveStudents(students);
    return true;
}

// Handler para atualizar aluno
function updateStudentHandler(studentId) {
    const studentData = {
        nome: document.getElementById('add-nome').value,
        email: document.getElementById('add-email').value,
        cpf: document.getElementById('add-cpf').value,
        curso: document.getElementById('add-curso').value,
        status: document.getElementById('add-status').value
    };
    
    // Validação básica
    if (!studentData.nome || !studentData.email || !studentData.cpf) {
        alert('Por favor, preencha todos os campos obrigatórios!');
        return;
    }
    
    if (updateStudent(studentId, studentData)) {
        alert('Aluno atualizado com sucesso!');
        
        // Resetar formulário
        const form = document.getElementById('add-student-form');
        form.reset();
        form.removeAttribute('data-editing-id');
        
        // Restaurar botão original
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.innerHTML = '<span><i class="fas fa-plus-circle"></i> Adicionar Aluno</span>';
        
        // Restaurar handler original
        form.onsubmit = function(e) {
            e.preventDefault();
            addStudentHandler(e);
        };
        
        loadStudents();
    }
}

// Excluir aluno
function deleteStudent(studentId) {
    if (!confirm('Tem certeza que deseja excluir este aluno?\nEsta ação não pode ser desfeita.')) {
        return;
    }
    
    const students = getStudents();
    const studentIndex = students.findIndex(s => s.id === studentId);
    
    if (studentIndex === -1) {
        alert('Aluno não encontrado!');
        return;
    }
    
    // Remover aluno
    students.splice(studentIndex, 1);
    saveStudents(students);
    
    alert('Aluno excluído com sucesso!');
    loadStudents();
}

// Inicializar a página administrativa
document.addEventListener('DOMContentLoaded', function() {
    initializeAdmin();
});

function initializeAdmin() {
    // Verificar se é admin
    try {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.tipo !== 'admin') {
            alert('Acesso restrito à administração!');
            window.location.href = 'login.html';
            return;
        }
    } catch (error) {
        console.error('Erro ao verificar usuário:', error);
        window.location.href = 'login.html';
        return;
    }
    
    // Carregar lista de alunos
    loadStudents();
    
    // Configurar handler para adicionar aluno
    const form = document.getElementById('add-student-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Verificar se está editando
            const editingId = form.getAttribute('data-editing-id');
            if (editingId) {
                updateStudentHandler(parseInt(editingId));
            } else {
                addStudentHandler(e);
            }
        });
    }
    
    // Configurar logout
    const logoutBtn = document.getElementById('logout-admin');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Deseja sair do painel administrativo?')) {
                localStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            }
        });
    }
    
    // Configurar busca e filtros
    const searchInput = document.getElementById('search-students');
    const courseFilter = document.getElementById('filter-course');
    const statusFilter = document.getElementById('filter-status');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterStudents);
    }
    if (courseFilter) {
        courseFilter.addEventListener('change', filterStudents);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', filterStudents);
    }
}

// Filtrar alunos
function filterStudents() {
    const searchTerm = document.getElementById('search-students')?.value.toLowerCase() || '';
    const courseFilter = document.getElementById('filter-course')?.value || '';
    const statusFilter = document.getElementById('filter-status')?.value || '';
    
    const students = getStudents();
    const tbody = document.getElementById('students-list');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const filteredStudents = students.filter(student => {
        const matchesSearch = student.nome.toLowerCase().includes(searchTerm) ||
                             student.email.toLowerCase().includes(searchTerm) ||
                             student.cpf.includes(searchTerm);
        
        const matchesCourse = !courseFilter || student.curso === courseFilter;
        const matchesStatus = !statusFilter || student.status === statusFilter;
        
        return matchesSearch && matchesCourse && matchesStatus;
    });
    
    if (filteredStudents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Nenhum aluno encontrado</td></tr>';
        return;
    }
    
    filteredStudents.forEach(student => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${student.nome}</td>
            <td>${student.email}</td>
            <td>${student.cpf}</td>
            <td>${formatCourseName(student.curso)}</td>
            <td><span class="status-badge status-${student.status}">${formatStatus(student.status)}</span></td>
            <td class="action-buttons">
                <button class="btn-action btn-edit" data-id="${student.id}"><i class="fas fa-edit"></i></button>
                <button class="btn-action btn-delete" data-id="${student.id}"><i class="fas fa-trash"></i></button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Re-adicionar event listeners
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const studentId = parseInt(this.getAttribute('data-id'));
            editStudent(studentId);
        });
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const studentId = parseInt(this.getAttribute('data-id'));
            deleteStudent(studentId);
        });
    });
}