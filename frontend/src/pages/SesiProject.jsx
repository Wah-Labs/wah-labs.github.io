import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
    getPortfolio,
    getImageUrl,
    getSesiProjectAttachments
} from '../services/api.js';

function SesiProject() {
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

                const selectedProject = (
                    data.projetosSESI || []
                ).find(
                    item => String(item.id) === String(projectId)
                );

                if (!selectedProject) {
                    setPortfolio(data);
                    setProject(null);
                    return;
                }

                const projectFiles = await getSesiProjectAttachments(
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
                <p className="portfolio-status">
                    Carregando projeto...
                </p>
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
                    <Link to={`/portfolio/${id}#sesi-projects`}>
                        Voltar aos projetos SESI
                    </Link>
                </div>
            </main>
        );
    }

    const secoes = [
        ['Fundamentos teóricos', project.fundamentos_teoricos],
        ['Participação em sala de aula', project.participacao_sala_aula],
        [
            'Projetos e trabalhos desenvolvidos',
            project.projetos_trabalhos_desenvolvidos
        ],
        ['Reflexão crítica', project.reflexao_critica],
        [
            'Conexões interdisciplinares',
            project.conexoes_interdisciplinares
        ],
        [
            'Aprendizados da escola para a vida',
            project.aprendizados_escola_vida
        ]
    ];

    return (
        <main className="portfolio-page project-detail-page">
            <div className="project-breadcrumb">
                <Link to={`/portfolio/${id}`}>
                    Portfólio de {portfolio.name}
                </Link>

                <span aria-hidden="true"> / </span>

                <span>Projetos SESI</span>

                <span aria-hidden="true"> / </span>

                <span>{project.categoria}</span>
            </div>

            <section className="project-detail-header">
                <span className="portfolio-project-number">
                    PROJETO SESI
                </span>

                <h1>{project.categoria}</h1>

                <p>
                    Projeto desenvolvido por {portfolio.name}.
                </p>
            </section>

            <nav className="portfolio-menu project-detail-menu">
                <a href="#project-information">Informações</a>
                <a href="#project-attachments">Anexos</a>

                <Link to={`/portfolio/${id}#sesi-projects`}>
                    Todos os projetos SESI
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

                            <p>{content || 'Não informado.'}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section
                className="portfolio-section"
                id="project-attachments"
            >
                <h2>Projetos e trabalhos desenvolvidos: anexos</h2>

                {attachments.length === 0 ? (
                    <p className="portfolio-empty">
                        Nenhum anexo disponível para este projeto.
                    </p>
                ) : (
                    <div className="portfolio-attachment-list">
                        {attachments.map(attachment => (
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
                <Link to={`/portfolio/${id}#sesi-projects`}>
                    ← Voltar aos projetos SESI
                </Link>
            </div>
        </main>
    );
}

export default SesiProject;