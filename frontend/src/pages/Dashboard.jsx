import { useEffect, useState } from 'react';

import {
    getMyPortfolio,
    updateAboutMe,
    getImageUrl,
    uploadProfilePicture,
    createSenaiProject,
    updateSenaiProject,
    deleteSenaiProject,
    uploadProjectAttachment,
    getProjectAttachments,
    createSesiProject,
    updateSesiProject,
    deleteSesiProject,
    uploadSesiProjectAttachment,
    getSesiProjectAttachments
} from '../services/api.js';

const categoriasSESI = [
    'Ciências da Natureza',
    'Ciências Humanas',
    'Linguagens',
    'Matemática'
];

const projetoSenaiVazio = {
    titulo: '',
    informacao: '',
    descricao: '',
    relatorios_tecnicos: '',
    aprendizagens: '',
    competencias: '',
    autoavaliacao: ''
};

const projetoSesiVazio = {
    categoria: 'Ciências da Natureza',
    fundamentos_teoricos: '',
    participacao_sala_aula: '',
    projetos_trabalhos_desenvolvidos: '',
    reflexao_critica: '',
    conexoes_interdisciplinares: '',
    aprendizados_escola_vida: ''
};

function Dashboard({ user, onLogout }) {
    const [portfolio, setPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({
        itinerario: '',
        turma: '',
        apresentacao: '',
        reflexao_anual: ''
    });

    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    // SENAI
    const [anexosProjeto, setAnexosProjeto] = useState({});
    const [retornoAnexo, setRetornoAnexo] = useState({});
    const [arquivosAnexo, setArquivosAnexo] = useState({});
    const [idProjetoEnviandoAnexo, setIdProjetoEnviandoAnexo] = useState(null);

    const [idProjetoEmEdicao, setIdProjetoEmEdicao] = useState(null);
    const [formularioEdicaoProjeto, setFormularioEdicaoProjeto] = useState(
        projetoSenaiVazio
    );
    const [formularioProjeto, setFormularioProjeto] = useState(
        projetoSenaiVazio
    );
    const [criandoProjeto, setCriandoProjeto] = useState(false);

    // SESI
    const [anexosSESI, setAnexosSESI] = useState({});
    const [arquivosSESI, setArquivosSESI] = useState({});
    const [retornoAnexoSESI, setRetornoAnexoSESI] = useState({});
    const [idSESIEnviandoAnexo, setIdSESIEnviandoAnexo] = useState(null);

    const [formularioSESI, setFormularioSESI] = useState(projetoSesiVazio);
    const [criandoSESI, setCriandoSESI] = useState(false);
    const [idSESIEmEdicao, setIdSESIEmEdicao] = useState(null);
    const [formularioEdicaoSESI, setFormularioEdicaoSESI] = useState(
        projetoSesiVazio
    );

    useEffect(() => {
        async function carregarPortfolio() {
            try {
                const data = await getMyPortfolio();

                setPortfolio(data);

                setForm({
                    itinerario: data.itinerario || '',
                    turma: data.turma || '',
                    apresentacao: data.apresentacao || '',
                    reflexao_anual: data.reflexao_anual || ''
                });
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        carregarPortfolio();
    }, []);

    useEffect(() => {
        if (!portfolio) return;

        let cancelled = false;

        async function carregarAnexos() {
            try {
                const [senaiResults, sesiResults] = await Promise.all([
                    Promise.all(
                        (portfolio.projetosSENAI || []).map(async project => {
                            const attachments = await getProjectAttachments(
                                project.id
                            );

                            return [project.id, attachments];
                        })
                    ),
                    Promise.all(
                        (portfolio.projetosSESI || []).map(async project => {
                            const attachments = await getSesiProjectAttachments(
                                project.id
                            );

                            return [project.id, attachments];
                        })
                    )
                ]);

                if (!cancelled) {
                    setAnexosProjeto(Object.fromEntries(senaiResults));
                    setAnexosSESI(Object.fromEntries(sesiResults));
                }
            } catch (error) {
                console.error('Erro ao carregar anexos:', error);
            }
        }

        carregarAnexos();

        return () => {
            cancelled = true;
        };
    }, [portfolio]);

    async function atualizarPortfolio() {
        const atualizado = await getMyPortfolio();
        setPortfolio(atualizado);
        return atualizado;
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function handleAlterarProjeto(event) {
        const { name, value } = event.target;

        setFormularioProjeto(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function handleAlterarProjetoEmEdicao(event) {
        const { name, value } = event.target;

        setFormularioEdicaoProjeto(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function handleAlterarSESI(event) {
        const { name, value } = event.target;

        setFormularioSESI(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function handleAlterarSESIEmEdicao(event) {
        const { name, value } = event.target;

        setFormularioEdicaoSESI(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function handleAlterarAnexo(event, projectId) {
        const file = event.target.files[0] || null;

        setArquivosAnexo(previous => ({
            ...previous,
            [projectId]: file
        }));
    }

    function handleAlterarAnexoSESI(event, projectId) {
        const file = event.target.files[0] || null;

        setArquivosSESI(previous => ({
            ...previous,
            [projectId]: file
        }));
    }

    async function handleSalvar(event) {
        event.preventDefault();

        setError('');
        setMessage('');
        setSaving(true);

        try {
            await updateAboutMe(form);

            setPortfolio(previous => ({
                ...previous,
                ...form
            }));

            setEditing(false);
            setMessage('Informações atualizadas com sucesso!');
        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleEnviarFoto(event) {
        event.preventDefault();

        const uploadForm = event.currentTarget;

        if (!selectedFile) {
            setError('Selecione uma imagem primeiro.');
            return;
        }

        setError('');
        setMessage('');
        setUploading(true);

        try {
            await uploadProfilePicture(selectedFile);

            await atualizarPortfolio();

            setSelectedFile(null);
            uploadForm.reset();

            setMessage('Foto de perfil atualizada com sucesso!');
        } catch (error) {
            setError(error.message);
        } finally {
            setUploading(false);
        }
    }

    // SENAI: criar projeto
    async function handleEnviarProjeto(event) {
        event.preventDefault();

        setError('');
        setMessage('');
        setCriandoProjeto(true);

        try {
            await createSenaiProject(formularioProjeto);
            await atualizarPortfolio();

            setFormularioProjeto(projetoSenaiVazio);
            event.currentTarget.reset();

            setMessage('Projeto SENAI criado com sucesso!');
        } catch (error) {
            setError(error.message);
        } finally {
            setCriandoProjeto(false);
        }
    }

    function handleEditarProjeto(project) {
        setIdProjetoEmEdicao(project.id);

        setFormularioEdicaoProjeto({
            titulo: project.titulo || '',
            informacao: project.informacao || '',
            descricao: project.descricao || '',
            relatorios_tecnicos: project.relatorios_tecnicos || '',
            aprendizagens: project.aprendizagens || '',
            competencias: project.competencias || '',
            autoavaliacao: project.autoavaliacao || ''
        });
    }

    async function handleSalvarEdicaoProjeto(event) {
        event.preventDefault();

        setError('');
        setMessage('');

        try {
            await updateSenaiProject(
                idProjetoEmEdicao,
                formularioEdicaoProjeto
            );

            await atualizarPortfolio();

            setIdProjetoEmEdicao(null);
            setMessage('Projeto SENAI atualizado com sucesso!');
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleExcluirProjeto(id) {
        const confirmed = window.confirm(
            'Tem certeza de que deseja excluir este projeto?'
        );

        if (!confirmed) return;

        setError('');
        setMessage('');

        try {
            await deleteSenaiProject(id);
            await atualizarPortfolio();

            setMessage('Projeto SENAI excluído com sucesso!');
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleEnviarAnexo(event, projectId) {
        event.preventDefault();

        const uploadForm = event.currentTarget;
        const file = arquivosAnexo[projectId];

        if (!file) {
            setRetornoAnexo(previous => ({
                ...previous,
                [projectId]: 'Selecione um arquivo primeiro.'
            }));
            return;
        }

        setRetornoAnexo(previous => ({
            ...previous,
            [projectId]: 'Enviando arquivo...'
        }));

        setIdProjetoEnviandoAnexo(projectId);

        try {
            await uploadProjectAttachment(projectId, file);

            const attachments = await getProjectAttachments(projectId);

            setAnexosProjeto(previous => ({
                ...previous,
                [projectId]: attachments
            }));

            setRetornoAnexo(previous => ({
                ...previous,
                [projectId]: 'Arquivo enviado com sucesso!'
            }));

            setArquivosAnexo(previous => ({
                ...previous,
                [projectId]: null
            }));

            uploadForm.reset();
        } catch (error) {
            setRetornoAnexo(previous => ({
                ...previous,
                [projectId]: `Erro: ${error.message}`
            }));
        } finally {
            setIdProjetoEnviandoAnexo(null);
        }
    }

    // SESI: criar projeto
    async function handleCriarSESI(event) {
        event.preventDefault();

        setError('');
        setMessage('');
        setCriandoSESI(true);

        try {
            await createSesiProject(formularioSESI);
            await atualizarPortfolio();

            setFormularioSESI(projetoSesiVazio);
            event.currentTarget.reset();

            setMessage('Projeto SESI criado com sucesso!');
        } catch (error) {
            setError(error.message);
        } finally {
            setCriandoSESI(false);
        }
    }

    function handleEditarSESI(project) {
        setIdSESIEmEdicao(project.id);

        setFormularioEdicaoSESI({
            categoria: project.categoria || 'Ciências da Natureza',
            fundamentos_teoricos: project.fundamentos_teoricos || '',
            participacao_sala_aula: project.participacao_sala_aula || '',
            projetos_trabalhos_desenvolvidos:
                project.projetos_trabalhos_desenvolvidos || '',
            reflexao_critica: project.reflexao_critica || '',
            conexoes_interdisciplinares:
                project.conexoes_interdisciplinares || '',
            aprendizados_escola_vida: project.aprendizados_escola_vida || ''
        });
    }

    async function handleSalvarEdicaoSESI(event) {
        event.preventDefault();

        setError('');
        setMessage('');

        try {
            await updateSesiProject(
                idSESIEmEdicao,
                formularioEdicaoSESI
            );

            await atualizarPortfolio();

            setIdSESIEmEdicao(null);
            setMessage('Projeto SESI atualizado com sucesso!');
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleExcluirSESI(id) {
        const confirmed = window.confirm(
            'Tem certeza de que deseja excluir este projeto SESI? Os anexos também serão excluídos.'
        );

        if (!confirmed) return;

        setError('');
        setMessage('');

        try {
            await deleteSesiProject(id);
            await atualizarPortfolio();

            setMessage('Projeto SESI excluído com sucesso!');
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleEnviarAnexoSESI(event, projectId) {
        event.preventDefault();

        const uploadForm = event.currentTarget;
        const file = arquivosSESI[projectId];

        if (!file) {
            setRetornoAnexoSESI(previous => ({
                ...previous,
                [projectId]: 'Selecione um arquivo primeiro.'
            }));
            return;
        }

        setRetornoAnexoSESI(previous => ({
            ...previous,
            [projectId]: 'Enviando arquivo...'
        }));

        setIdSESIEnviandoAnexo(projectId);

        try {
            await uploadSesiProjectAttachment(projectId, file);

            const attachments = await getSesiProjectAttachments(projectId);

            setAnexosSESI(previous => ({
                ...previous,
                [projectId]: attachments
            }));

            setRetornoAnexoSESI(previous => ({
                ...previous,
                [projectId]: 'Arquivo enviado com sucesso!'
            }));

            setArquivosSESI(previous => ({
                ...previous,
                [projectId]: null
            }));

            uploadForm.reset();
        } catch (error) {
            setRetornoAnexoSESI(previous => ({
                ...previous,
                [projectId]: `Erro: ${error.message}`
            }));
        } finally {
            setIdSESIEnviandoAnexo(null);
        }
    }

    if (loading) {
        return <p className="dashboard-loading">Carregando dashboard...</p>;
    }

    if (error && !portfolio) {
        return <p className="dashboard-error">Erro: {error}</p>;
    }

    if (!portfolio) {
        return (
            <p className="dashboard-error">
                Não foi possível carregar o portfólio.
            </p>
        );
    }

    const projetosSENAI = portfolio.projetosSENAI || [];
    const projetosSESI = portfolio.projetosSESI || [];

    return (
        <main className="dashboard">
            <header className="dashboard-header">
                <div>
                    <span className="dashboard-label">
                        ÁREA DO ESTUDANTE
                    </span>

                    <h1>Meu Dashboard</h1>

                    <p>Bem-vindo, {user.name}!</p>
                </div>

                <button
                    type="button"
                    className="dashboard-logout"
                    onClick={onLogout}
                >
                    Sair
                </button>
            </header>

            {message && (
                <p className="dashboard-message" role="status">
                    {message}
                </p>
            )}

            {error && (
                <p className="dashboard-error" role="alert">
                    Erro: {error}
                </p>
            )}

            <section className="dashboard-card profile-section">
                <h2>Foto de perfil</h2>

                <div className="profile-picture-container">
                    {portfolio.foto_perfil ? (
                        <img
                            className="profile-picture"
                            src={getImageUrl(`/api/portfolio/${portfolio.id}/foto`)}
                            alt="Foto de perfil"
                        />
                    ) : (
                        <div className="profile-picture-placeholder">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>

                <p className="section-description">
                    Escolha uma imagem para representar seu perfil.
                </p>

                <form
                    className="dashboard-form"
                    onSubmit={handleEnviarFoto}
                >
                    <div className="form-group">
                        <label htmlFor="profile-photo">
                            Selecionar imagem
                        </label>

                        <input
                            id="profile-photo"
                            type="file"
                            accept="image/png, image/jpeg, image/webp, image/gif"
                            onChange={event => {
                                setSelectedFile(event.target.files[0] || null);
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="dashboard-button"
                        disabled={uploading || !selectedFile}
                    >
                        {uploading ? 'Enviando...' : 'Atualizar foto'}
                    </button>
                </form>
            </section>

            <section className="dashboard-card">
                <h2>Meu Portfólio</h2>

                {!editing ? (
                    <div className="portfolio-information">
                        <p>
                            <strong>Itinerário:</strong>{' '}
                            {portfolio.itinerario || 'Não informado'}
                        </p>

                        <p>
                            <strong>Turma:</strong>{' '}
                            {portfolio.turma || 'Não informada'}
                        </p>

                        <p>
                            <strong>Apresentação:</strong>{' '}
                            {portfolio.apresentacao || 'Não informada'}
                        </p>

                        <p>
                            <strong>Reflexão anual:</strong>{' '}
                            {portfolio.reflexao_anual || 'Não informada'}
                        </p>

                        <button
                            type="button"
                            className="dashboard-button"
                            onClick={() => {
                                setMessage('');
                                setEditing(true);
                            }}
                        >
                            Editar informações
                        </button>
                    </div>
                ) : (
                    <form
                        className="dashboard-form"
                        onSubmit={handleSalvar}
                    >
                        <div className="form-group">
                            <label htmlFor="itinerario">Itinerário</label>

                            <input
                                id="itinerario"
                                name="itinerario"
                                value={form.itinerario}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="turma">Turma</label>

                            <input
                                id="turma"
                                name="turma"
                                value={form.turma}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="apresentacao">Apresentação</label>

                            <textarea
                                id="apresentacao"
                                name="apresentacao"
                                value={form.apresentacao}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="reflexao_anual">
                                Reflexão anual
                            </label>

                            <textarea
                                id="reflexao_anual"
                                name="reflexao_anual"
                                value={form.reflexao_anual}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="dashboard-form-actions">
                            <button
                                type="submit"
                                className="dashboard-button"
                                disabled={saving}
                            >
                                {saving ? 'Salvando...' : 'Salvar alterações'}
                            </button>

                            <button
                                type="button"
                                className="dashboard-cancel"
                                onClick={() => {
                                    setForm({
                                        itinerario: portfolio.itinerario || '',
                                        turma: portfolio.turma || '',
                                        apresentacao: portfolio.apresentacao || '',
                                        reflexao_anual: portfolio.reflexao_anual || ''
                                    });

                                    setEditing(false);
                                    setError('');
                                }}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}
            </section>

            {/* PROJETOS SENAI */}
            <section className="dashboard-card">
                <h2>Meus Projetos SENAI</h2>

                <form
                    className="dashboard-form project-create-form"
                    onSubmit={handleEnviarProjeto}
                >
                    <h3>Novo projeto</h3>

                    {[
                        ['titulo', 'Título', 'input'],
                        ['informacao', 'Informação', 'textarea'],
                        ['descricao', 'Descrição', 'textarea'],
                        ['relatorios_tecnicos', 'Relatórios técnicos', 'textarea'],
                        ['aprendizagens', 'Aprendizagens', 'textarea'],
                        ['competencias', 'Competências', 'textarea'],
                        ['autoavaliacao', 'Autoavaliação', 'textarea']
                    ].map(([name, label, type]) => (
                        <div className="form-group" key={name}>
                            <label htmlFor={`senai-new-${name}`}>
                                {label}
                            </label>

                            {type === 'input' ? (
                                <input
                                    id={`senai-new-${name}`}
                                    name={name}
                                    value={formularioProjeto[name]}
                                    onChange={handleAlterarProjeto}
                                    required
                                />
                            ) : (
                                <textarea
                                    id={`senai-new-${name}`}
                                    name={name}
                                    value={formularioProjeto[name]}
                                    onChange={handleAlterarProjeto}
                                />
                            )}
                        </div>
                    ))}

                    <button
                        type="submit"
                        className="dashboard-button"
                        disabled={criandoProjeto}
                    >
                        {criandoProjeto ? 'Criando...' : 'Criar projeto'}
                    </button>
                </form>

                <h3 className="projects-heading">
                    Projetos cadastrados
                </h3>

                {projetosSENAI.length === 0 ? (
                    <p className="section-description">
                        Você ainda não cadastrou nenhum projeto.
                    </p>
                ) : (
                    projetosSENAI.map(project => (
                        <article
                            className="project-card"
                            key={project.id}
                        >
                            {idProjetoEmEdicao === project.id ? (
                                <form
                                    className="dashboard-form"
                                    onSubmit={handleSalvarEdicaoProjeto}
                                >
                                    <h3>Editando projeto</h3>

                                    {[
                                        ['titulo', 'Título', 'input'],
                                        ['informacao', 'Informação', 'textarea'],
                                        ['descricao', 'Descrição', 'textarea'],
                                        ['relatorios_tecnicos', 'Relatórios técnicos', 'textarea'],
                                        ['aprendizagens', 'Aprendizagens', 'textarea'],
                                        ['competencias', 'Competências', 'textarea'],
                                        ['autoavaliacao', 'Autoavaliação', 'textarea']
                                    ].map(([name, label, type]) => (
                                        <div className="form-group" key={name}>
                                            <label>{label}</label>

                                            {type === 'input' ? (
                                                <input
                                                    name={name}
                                                    value={formularioEdicaoProjeto[name]}
                                                    onChange={handleAlterarProjetoEmEdicao}
                                                    required
                                                />
                                            ) : (
                                                <textarea
                                                    name={name}
                                                    value={formularioEdicaoProjeto[name]}
                                                    onChange={handleAlterarProjetoEmEdicao}
                                                />
                                            )}
                                        </div>
                                    ))}

                                    <div className="dashboard-form-actions">
                                        <button
                                            type="submit"
                                            className="dashboard-button"
                                        >
                                            Salvar alterações
                                        </button>

                                        <button
                                            type="button"
                                            className="dashboard-cancel"
                                            onClick={() => setIdProjetoEmEdicao(null)}
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <h3>{project.titulo}</h3>

                                    <p>
                                        <strong>Informação:</strong>{' '}
                                        {project.informacao || 'Não informado'}
                                    </p>

                                    <p>
                                        <strong>Descrição:</strong>{' '}
                                        {project.descricao || 'Não informado'}
                                    </p>

                                    <p>
                                        <strong>Relatórios técnicos:</strong>{' '}
                                        {project.relatorios_tecnicos || 'Não informado'}
                                    </p>

                                    <p>
                                        <strong>Aprendizagens:</strong>{' '}
                                        {project.aprendizagens || 'Não informado'}
                                    </p>

                                    <p>
                                        <strong>Competências:</strong>{' '}
                                        {project.competencias || 'Não informado'}
                                    </p>

                                    <p>
                                        <strong>Autoavaliação:</strong>{' '}
                                        {project.autoavaliacao || 'Não informado'}
                                    </p>

                                    <div className="project-actions">
                                        <button
                                            type="button"
                                            className="dashboard-button"
                                            onClick={() => handleEditarProjeto(project)}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            className="dashboard-delete"
                                            onClick={() => handleExcluirProjeto(project.id)}
                                        >
                                            Excluir
                                        </button>
                                    </div>

                                    <form
                                        className="dashboard-form attachment-form"
                                        onSubmit={event =>
                                            handleEnviarAnexo(event, project.id)
                                        }
                                    >
                                        <h4>Adicionar anexo</h4>

                                        <div className="form-group">
                                            <label htmlFor={`attachment-${project.id}`}>
                                                Selecionar arquivo
                                            </label>

                                            <input
                                                id={`attachment-${project.id}`}
                                                type="file"
                                                onChange={event =>
                                                    handleAlterarAnexo(event, project.id)
                                                }
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            className="dashboard-button"
                                            disabled={
                                                idProjetoEnviandoAnexo === project.id ||
                                                !arquivosAnexo[project.id]
                                            }
                                        >
                                            {idProjetoEnviandoAnexo === project.id
                                                ? 'Enviando...'
                                                : 'Enviar arquivo'}
                                        </button>

                                        {retornoAnexo[project.id] && (
                                            <p className="attachment-feedback">
                                                {retornoAnexo[project.id]}
                                            </p>
                                        )}
                                    </form>

                                    <div className="project-attachments">
                                        <h4>Anexos</h4>

                                        {(anexosProjeto[project.id] || []).length === 0 ? (
                                            <p>Nenhum anexo enviado.</p>
                                        ) : (
                                            anexosProjeto[project.id].map(attachment => (
                                                <div
                                                    className="attachment-item"
                                                    key={attachment.id}
                                                >
                                                    {attachment.tipo?.startsWith('image/') && (
                                                        <img
                                                            src={getImageUrl(attachment.url)}
                                                            alt={attachment.nome}
                                                        />
                                                    )}

                                                    <p>
                                                        <a
                                                            href={getImageUrl(attachment.url)}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            {attachment.nome}
                                                        </a>
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </>
                            )}
                        </article>
                    ))
                )}
            </section>

            {/* PROJETOS SESI */}
            <section className="dashboard-card">
                <h2>Meus Projetos SESI</h2>

                <p className="section-description">
                    Cadastre projetos nas quatro áreas do conhecimento.
                </p>

                <form
                    className="dashboard-form project-create-form"
                    onSubmit={handleCriarSESI}
                >
                    <h3>Novo projeto SESI</h3>

                    <div className="form-group">
                        <label htmlFor="sesi-new-categoria">
                            Área do conhecimento
                        </label>

                        <select
                            id="sesi-new-categoria"
                            name="categoria"
                            value={formularioSESI.categoria}
                            onChange={handleAlterarSESI}
                            required
                        >
                            {categoriasSESI.map(categoria => (
                                <option key={categoria} value={categoria}>
                                    {categoria}
                                </option>
                            ))}
                        </select>
                    </div>

                    {[
                        ['fundamentos_teoricos', 'Fundamentos teóricos'],
                        ['participacao_sala_aula', 'Participação em sala de aula'],
                        [
                            'projetos_trabalhos_desenvolvidos',
                            'Projetos e trabalhos desenvolvidos'
                        ],
                        ['reflexao_critica', 'Reflexão crítica'],
                        [
                            'conexoes_interdisciplinares',
                            'Conexões interdisciplinares'
                        ],
                        [
                            'aprendizados_escola_vida',
                            'Aprendizados da escola para a vida'
                        ]
                    ].map(([name, label]) => (
                        <div className="form-group" key={name}>
                            <label htmlFor={`sesi-new-${name}`}>
                                {label}
                            </label>

                            <textarea
                                id={`sesi-new-${name}`}
                                name={name}
                                value={formularioSESI[name]}
                                onChange={handleAlterarSESI}
                            />
                        </div>
                    ))}

                    <button
                        type="submit"
                        className="dashboard-button"
                        disabled={criandoSESI}
                    >
                        {criandoSESI ? 'Criando...' : 'Criar projeto SESI'}
                    </button>
                </form>

                <h3 className="projects-heading">
                    Projetos SESI cadastrados
                </h3>

                {projetosSESI.length === 0 ? (
                    <p className="section-description">
                        Você ainda não cadastrou nenhum projeto SESI.
                    </p>
                ) : (
                    categoriasSESI.map(categoria => {
                        const projetosCategoria = projetosSESI.filter(
                            project => project.categoria === categoria
                        );

                        if (projetosCategoria.length === 0) return null;

                        return (
                            <div
                                className="portfolio-sesi-category"
                                key={categoria}
                            >
                                <h3>{categoria}</h3>

                                {projetosCategoria.map(project => (
                                    <article
                                        className="project-card"
                                        key={project.id}
                                    >
                                        {idSESIEmEdicao === project.id ? (
                                            <form
                                                className="dashboard-form"
                                                onSubmit={handleSalvarEdicaoSESI}
                                            >
                                                <h4>Editando projeto SESI</h4>

                                                <div className="form-group">
                                                    <label>Área do conhecimento</label>

                                                    <select
                                                        name="categoria"
                                                        value={formularioEdicaoSESI.categoria}
                                                        onChange={handleAlterarSESIEmEdicao}
                                                        required
                                                    >
                                                        {categoriasSESI.map(opcao => (
                                                            <option
                                                                key={opcao}
                                                                value={opcao}
                                                            >
                                                                {opcao}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {[
                                                    ['fundamentos_teoricos', 'Fundamentos teóricos'],
                                                    ['participacao_sala_aula', 'Participação em sala de aula'],
                                                    [
                                                        'projetos_trabalhos_desenvolvidos',
                                                        'Projetos e trabalhos desenvolvidos'
                                                    ],
                                                    ['reflexao_critica', 'Reflexão crítica'],
                                                    [
                                                        'conexoes_interdisciplinares',
                                                        'Conexões interdisciplinares'
                                                    ],
                                                    [
                                                        'aprendizados_escola_vida',
                                                        'Aprendizados da escola para a vida'
                                                    ]
                                                ].map(([name, label]) => (
                                                    <div className="form-group" key={name}>
                                                        <label>{label}</label>

                                                        <textarea
                                                            name={name}
                                                            value={formularioEdicaoSESI[name]}
                                                            onChange={handleAlterarSESIEmEdicao}
                                                        />
                                                    </div>
                                                ))}

                                                <div className="dashboard-form-actions">
                                                    <button
                                                        type="submit"
                                                        className="dashboard-button"
                                                    >
                                                        Salvar alterações
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="dashboard-cancel"
                                                        onClick={() => setIdSESIEmEdicao(null)}
                                                    >
                                                        Cancelar
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <>
                                                <span className="portfolio-project-number">
                                                    PROJETO SESI
                                                </span>

                                                <h3>{project.categoria}</h3>

                                                <p>
                                                    <strong>Fundamentos teóricos:</strong>{' '}
                                                    {project.fundamentos_teoricos || 'Não informado'}
                                                </p>

                                                <p>
                                                    <strong>Participação em sala de aula:</strong>{' '}
                                                    {project.participacao_sala_aula || 'Não informado'}
                                                </p>

                                                <p>
                                                    <strong>Projetos e trabalhos desenvolvidos:</strong>{' '}
                                                    {project.projetos_trabalhos_desenvolvidos || 'Não informado'}
                                                </p>

                                                <p>
                                                    <strong>Reflexão crítica:</strong>{' '}
                                                    {project.reflexao_critica || 'Não informado'}
                                                </p>

                                                <p>
                                                    <strong>Conexões interdisciplinares:</strong>{' '}
                                                    {project.conexoes_interdisciplinares || 'Não informado'}
                                                </p>

                                                <p>
                                                    <strong>Aprendizados da escola para a vida:</strong>{' '}
                                                    {project.aprendizados_escola_vida || 'Não informado'}
                                                </p>

                                                <div className="project-actions">
                                                    <button
                                                        type="button"
                                                        className="dashboard-button"
                                                        onClick={() => handleEditarSESI(project)}
                                                    >
                                                        Editar
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="dashboard-delete"
                                                        onClick={() => handleExcluirSESI(project.id)}
                                                    >
                                                        Excluir
                                                    </button>
                                                </div>
                                            </>
                                        )}

                                        <form
                                            className="dashboard-form attachment-form"
                                            onSubmit={event =>
                                                handleEnviarAnexoSESI(event, project.id)
                                            }
                                        >
                                            <h4>Adicionar anexo</h4>

                                            <div className="form-group">
                                                <label htmlFor={`sesi-attachment-${project.id}`}>
                                                    Selecionar arquivo
                                                </label>

                                                <input
                                                    id={`sesi-attachment-${project.id}`}
                                                    type="file"
                                                    onChange={event =>
                                                        handleAlterarAnexoSESI(event, project.id)
                                                    }
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                className="dashboard-button"
                                                disabled={
                                                    idSESIEnviandoAnexo === project.id ||
                                                    !arquivosSESI[project.id]
                                                }
                                            >
                                                {idSESIEnviandoAnexo === project.id
                                                    ? 'Enviando...'
                                                    : 'Enviar arquivo'}
                                            </button>

                                            {retornoAnexoSESI[project.id] && (
                                                <p className="attachment-feedback">
                                                    {retornoAnexoSESI[project.id]}
                                                </p>
                                            )}
                                        </form>

                                        <div className="project-attachments">
                                            <h4>Anexos</h4>

                                            {(anexosSESI[project.id] || []).length === 0 ? (
                                                <p>Nenhum anexo enviado.</p>
                                            ) : (
                                                anexosSESI[project.id].map(attachment => (
                                                    <div
                                                        className="attachment-item"
                                                        key={attachment.id}
                                                    >
                                                        {attachment.mime_type?.startsWith('image/') && (
                                                            <img
                                                                src={getImageUrl(attachment.url)}
                                                                alt={attachment.nome_original}
                                                            />
                                                        )}

                                                        <p>
                                                            <a
                                                                href={getImageUrl(attachment.url)}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                            >
                                                                {attachment.nome_original}
                                                            </a>
                                                        </p>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        );
                    })
                )}
            </section>
        </main>
    );
}

export default Dashboard;