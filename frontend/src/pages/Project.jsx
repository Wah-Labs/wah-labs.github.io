import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
    getPortfolio,
    getImageUrl,
    getProjectAttachments
} from '../services/api.js';

function Project() {
    const { id, projectId } = useParams();

    const [portfolio, setPortfolio] = useState(null);
    const [project, setProject] = useState(null);
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        async function carregarProjeto() {
            try {
                setLoading(true);
                setError('');

                const data = await getPortfolio(id);

                if (cancelled) return;

                const selectedProject = (data.projetosSENAI || []).find(
                    (item) => String(item.id) === String(projectId)
                );

                if (!selectedProject) {
                    setPortfolio(data);
                    setProject(null);
                    return;
                }

                const projectFiles = await getProjectAttachments(
                    selectedProject.id
                );

                if (cancelled) return;

                setPortfolio(data);
                setProject(selectedProject);
                setAttachments(projectFiles || []);
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        carregarProjeto();

        return () => {
            cancelled = true;
        };
    }, [id, projectId]);

    if (loading) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status">Carregando projeto...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status portfolio-error">
                    Erro ao carregar projeto: {error}
                </p>
            </main>
        );
    }

    if (!project || !portfolio) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status">
                    Projeto não encontrado.
                </p>

                <div className="project-back">
                    <Link to={`/portfolio/${id}#projects`}>
                        Voltar aos projetos
                    </Link>
                </div>
            </main>
        );
    }

    const secoes = [
        ['Informação', project.informacao],
        ['Descrição', project.descricao],
        ['Relatórios técnicos', project.relatorios_tecnicos],
        ['Aprendizagens', project.aprendizagens],
        ['Competências', project.competencias],
        ['Autoavaliação', project.autoavaliacao]
    ];

    return (
        <main className="portfolio-page project-detail-page">
            <div className="project-breadcrumb">
                <Link to={`/portfolio/${id}`}>
                    Portfólio de {portfolio.name}
                </Link>

                <span aria-hidden="true"> / </span>

                <span>{project.titulo}</span>
            </div>

            <section className="project-detail-header">
                <span className="portfolio-project-number">
                    PROJETO SENAI
                </span>

                <h1>{project.titulo}</h1>

                <p>
                    Projeto desenvolvido por {portfolio.name}.
                </p>
            </section>

            <nav className="portfolio-menu project-detail-menu">
                <a href="#project-information">Informações</a>
                <a href="#project-attachments">Anexos</a>
                <Link to={`/portfolio/${id}#projects`}>
                    Todos os projetos
                </Link>
            </nav>

            <section
                className="portfolio-section"
                id="project-information"
            >
                <h2>Sobre o projeto</h2>

                <div className="portfolio-project-details">
                    {secoes.map(([heading, content]) => (
                        <div
                            className="portfolio-text-block"
                            key={heading}
                        >
                            <h3>{heading}</h3>

                            <p>
                                {content || 'Não informado.'}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <section
                className="portfolio-section"
                id="project-attachments"
            >
                <h2>Anexos</h2>

                {attachments.length === 0 ? (
                    <p className="portfolio-empty">
                        Nenhum anexo disponível para este projeto.
                    </p>
                ) : (
                    <div className="portfolio-attachment-list">
                        {attachments.map((attachment) => (
                            <div
                                className="portfolio-attachment"
                                key={attachment.id}
                            >
                                {attachment.tipo?.startsWith('image/') && (
                                    <a
                                        href={getImageUrl(attachment.url)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <img
                                            src={getImageUrl(attachment.url)}
                                            alt={attachment.nome}
                                            loading="lazy"
                                        />
                                    </a>
                                )}

                                <a
                                    className="portfolio-attachment-link"
                                    href={getImageUrl(attachment.url)}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {attachment.nome}
                                </a>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="project-back">
                <Link to={`/portfolio/${id}#projects`}>
                    ← Voltar aos projetos
                </Link>
            </div>
        </main>
    );
}

export default Project;