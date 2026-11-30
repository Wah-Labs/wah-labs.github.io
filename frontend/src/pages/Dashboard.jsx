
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
    getProjectAttachments
} from '../services/api.js';

function Dashboard({ user, onLogout }) {
    const [portfolio, setPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [anexosProjeto, setAnexosProjeto] = useState({});
    const [retornoAnexo, setRetornoAnexo] = useState({});
    const [arquivosAnexo, setArquivosAnexo] = useState({});
    const [idProjetoEnviandoAnexo, setIdProjetoEnviandoAnexo] = useState(null);
    const [message, setMessage] = useState('');
    const [editing, setEditing] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const projetoVazio = {
        titulo: '',
        informacao: '',
        descricao: '',
        relatorios_tecnicos: '',
        aprendizagens: '',
        competencias: '',
        autoavaliacao: ''
    };

    const [idProjetoEmEdicao, setIdProjetoEmEdicao] = useState(null);
    const [formularioEdicaoProjeto, setFormularioEdicaoProjeto] = useState(projetoVazio);
    const [formularioProjeto, setFormularioProjeto] = useState(projetoVazio);
    const [criandoProjeto, setCriandoProjeto] = useState(false);

    const [form, setForm] = useState({
        itinerario: '',
        turma: '',
        apresentacao: '',
        reflexao_anual: ''
    });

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
        if (!portfolio?.projetosSENAI) return;

        async function carregarAnexos() {
            try {
                const results = await Promise.all(
                    portfolio.projetosSENAI.map(async (project) => {
                        const attachments = await getProjectAttachments(project.id);
                        return [project.id, attachments];
                    })
                );

                setAnexosProjeto(Object.fromEntries(results));
            } catch (error) {
                console.error('Erro ao carregar anexos:', error);
            }
        }

        carregarAnexos();
    }, [portfolio]);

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

    function handleAlterarAnexo(event, projectId) {
        const file = event.target.files[0] || null;

        setArquivosAnexo(previous => ({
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

            const portfolioAtualizado = await getMyPortfolio();
            setPortfolio(portfolioAtualizado);

            setSelectedFile(null);
            uploadForm.reset();

            setMessage('Foto de perfil atualizada com sucesso!');
        } catch (error) {
            setError(error.message);
        } finally {
            setUploading(false);
        }
    }

    async function handleEnviarProjeto(event) {
        event.preventDefault();

        setError('');
        setMessage('');
        setCriandoProjeto(true);

        try {
            await createSenaiProject(formularioProjeto);

            const portfolioAtualizado = await getMyPortfolio();
            setPortfolio(portfolioAtualizado);

            setFormularioProjeto(projetoVazio);
            event.currentTarget.reset();

            setMessage('Projeto criado com sucesso!');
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
            await updateSenaiProject(idProjetoEmEdicao, formularioEdicaoProjeto);

            const portfolioAtualizado = await getMyPortfolio();
            setPortfolio(portfolioAtualizado);

            setIdProjetoEmEdicao(null);
            setMessage('Projeto atualizado com sucesso!');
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

            const portfolioAtualizado = await getMyPortfolio();
            setPortfolio(portfolioAtualizado);

            setMessage('Projeto excluído com sucesso!');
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
            console.error('Erro no upload:', error);

            setRetornoAnexo(previous => ({
                ...previous,
                [projectId]: `Erro: ${error.message}`
            }));
        } finally {
            setIdProjetoEnviandoAnexo(null);
        }
    }

    if (loading) {
        return <p className="dashboard-loading">Carregando dashboard...</p>;
    }

    if (error && !portfolio) {
        return <p className="dashboard-error">Erro: {error}</p>;
    }

    if (!portfolio) {
        return <p className="dashboard-error">Não foi possível carregar o portfólio.</p>;
    }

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
                            <label htmlFor="itinerario">
                                Itinerário
                            </label>

                            <input
                                id="itinerario"
                                name="itinerario"
                                value={form.itinerario}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="turma">
                                Turma
                            </label>

                            <input
                                id="turma"
                                name="turma"
                                value={form.turma}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="apresentacao">
                                Apresentação
                            </label>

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

            <section className="dashboard-card">
                <h2>Meus Projetos SENAI</h2>

                <form
                    className="dashboard-form project-create-form"
                    onSubmit={handleEnviarProjeto}
                >
                    <h3>Novo projeto</h3>

                    <div className="form-group">
                        <label htmlFor="titulo">Título</label>

                        <input
                            id="titulo"
                            name="titulo"
                            value={formularioProjeto.titulo}
                            onChange={handleAlterarProjeto}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="informacao">Informação</label>

                        <textarea
                            id="informacao"
                            name="informacao"
                            value={formularioProjeto.informacao}
                            onChange={handleAlterarProjeto}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="descricao">Descrição</label>

                        <textarea
                            id="descricao"
                            name="descricao"
                            value={formularioProjeto.descricao}
                            onChange={handleAlterarProjeto}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="relatorios_tecnicos">
                            Relatórios técnicos
                        </label>

                        <textarea
                            id="relatorios_tecnicos"
                            name="relatorios_tecnicos"
                            value={formularioProjeto.relatorios_tecnicos}
                            onChange={handleAlterarProjeto}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="aprendizagens">
                            Aprendizagens
                        </label>

                        <textarea
                            id="aprendizagens"
                            name="aprendizagens"
                            value={formularioProjeto.aprendizagens}
                            onChange={handleAlterarProjeto}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="competencias">
                            Competências
                        </label>

                        <textarea
                            id="competencias"
                            name="competencias"
                            value={formularioProjeto.competencias}
                            onChange={handleAlterarProjeto}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="autoavaliacao">
                            Autoavaliação
                        </label>

                        <textarea
                            id="autoavaliacao"
                            name="autoavaliacao"
                            value={formularioProjeto.autoavaliacao}
                            onChange={handleAlterarProjeto}
                        />
                    </div>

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

                {portfolio.projetosSENAI.length === 0 ? (
                    <p className="section-description">
                        Você ainda não cadastrou nenhum projeto.
                    </p>
                ) : (
                    portfolio.projetosSENAI.map(project => (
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

                                    <div className="form-group">
                                        <label>Título</label>

                                        <input
                                            name="titulo"
                                            value={formularioEdicaoProjeto.titulo}
                                            onChange={handleAlterarProjetoEmEdicao}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Informação</label>

                                        <textarea
                                            name="informacao"
                                            value={formularioEdicaoProjeto.informacao}
                                            onChange={handleAlterarProjetoEmEdicao}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Descrição</label>

                                        <textarea
                                            name="descricao"
                                            value={formularioEdicaoProjeto.descricao}
                                            onChange={handleAlterarProjetoEmEdicao}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Relatórios técnicos</label>

                                        <textarea
                                            name="relatorios_tecnicos"
                                            value={formularioEdicaoProjeto.relatorios_tecnicos}
                                            onChange={handleAlterarProjetoEmEdicao}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Aprendizagens</label>

                                        <textarea
                                            name="aprendizagens"
                                            value={formularioEdicaoProjeto.aprendizagens}
                                            onChange={handleAlterarProjetoEmEdicao}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Competências</label>

                                        <textarea
                                            name="competencias"
                                            value={formularioEdicaoProjeto.competencias}
                                            onChange={handleAlterarProjetoEmEdicao}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Autoavaliação</label>

                                        <textarea
                                            name="autoavaliacao"
                                            value={formularioEdicaoProjeto.autoavaliacao}
                                            onChange={handleAlterarProjetoEmEdicao}
                                        />
                                    </div>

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
        </main>
    );
}

export default Dashboard;
