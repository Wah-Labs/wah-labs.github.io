
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import {
    getPortfolio,
    getImageUrl,
    getProjectAttachments
} from '../services/api.js';

function Portfolio() {
    const { id } = useParams();

    const [portfolio, setPortfolio] = useState(null);
    const [projectAttachments, setProjectAttachments] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        async function loadPortfolio() {
            try {
                setLoading(true);
                setError('');

                const data = await getPortfolio(id);

                if (cancelled) return;

                setPortfolio(data);

                const projects = data.projetosSENAI || [];

                const results = await Promise.all(
                    projects.map(async (project) => {
                        try {
                            const attachments = await getProjectAttachments(
                                project.id
                            );

                            return [project.id, attachments];
                        } catch (error) {
                            console.error(
                                `Erro ao carregar anexos do projeto ${project.id}:`,
                                error
                            );

                            return [project.id, []];
                        }
                    })
                );

                if (!cancelled) {
                    setProjectAttachments(
                        Object.fromEntries(results)
                    );
                }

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

        loadPortfolio();

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status">Carregando portfólio...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status portfolio-error">
                    Erro ao carregar portfólio: {error}
                </p>
            </main>
        );
    }

    if (!portfolio) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status">
                    Portfólio não encontrado.
                </p>
            </main>
        );
    }

    const projects = portfolio.projetosSENAI || [];

    return (
        <main className="portfolio-page">

            {/* Profile header */}

            <section className="portfolio-profile">
                <div className="portfolio-profile-photo">
                    {portfolio.foto_perfil ? (
                        <img
                            src={getImageUrl(portfolio.foto_perfil)}
                            alt={`Foto de ${portfolio.name}`}
                        />
                    ) : (
                        <div className="portfolio-photo-placeholder">
                            {portfolio.name?.charAt(0).toUpperCase() || '?'}
                        </div>
                    )}
                </div>

                <div className="portfolio-profile-info">
                    <span className="portfolio-label">
                        PORTFÓLIO ESTUDANTIL
                    </span>

                    <h1>{portfolio.name}</h1>

                    <div className="portfolio-metadata">
                        <p>
                            <strong>Itinerário:</strong>{' '}
                            {portfolio.itinerario || 'Não informado'}
                        </p>

                        <p>
                            <strong>Turma:</strong>{' '}
                            {portfolio.turma || 'Não informada'}
                        </p>
                    </div>
                </div>
            </section>


            {/* About me */}

            <section className="portfolio-section">
                <h2>Sobre Mim</h2>

                <div className="portfolio-about-content">
                    <div className="portfolio-text-block">
                        <h3>Apresentação</h3>
                        <p>
                            {portfolio.apresentacao || 'Não informada.'}
                        </p>
                    </div>

                    <div className="portfolio-text-block">
                        <h3>Reflexão anual</h3>
                        <p>
                            {portfolio.reflexao_anual || 'Não informada.'}
                        </p>
                    </div>
                </div>
            </section>


            {/* SENAI projects */}

            <section className="portfolio-section">
                <h2>Projetos SENAI</h2>

                {projects.length === 0 ? (
                    <p className="portfolio-empty">
                        Este portfólio ainda não possui projetos.
                    </p>
                ) : (
                    <div className="portfolio-project-list">
                        {projects.map((project, index) => {
                            const attachments =
                                projectAttachments[project.id] || [];

                            return (
                                <article
                                    className="portfolio-project"
                                    key={project.id}
                                >
                                    <div className="portfolio-project-header">
                                        <span className="portfolio-project-number">
                                            PROJETO {index + 1}
                                        </span>

                                        <h3>{project.titulo}</h3>
                                    </div>

                                    <div className="portfolio-project-details">

                                        <div className="portfolio-text-block">
                                            <h4>Informação</h4>
                                            <p>
                                                {project.informacao || 'Não informado.'}
                                            </p>
                                        </div>

                                        <div className="portfolio-text-block">
                                            <h4>Descrição</h4>
                                            <p>
                                                {project.descricao || 'Não informado.'}
                                            </p>
                                        </div>

                                        <div className="portfolio-text-block">
                                            <h4>Relatórios técnicos</h4>
                                            <p>
                                                {project.relatorios_tecnicos || 'Não informado.'}
                                            </p>
                                        </div>

                                        <div className="portfolio-text-block">
                                            <h4>Aprendizagens</h4>
                                            <p>
                                                {project.aprendizagens || 'Não informado.'}
                                            </p>
                                        </div>

                                        <div className="portfolio-text-block">
                                            <h4>Competências</h4>
                                            <p>
                                                {project.competencias || 'Não informado.'}
                                            </p>
                                        </div>

                                        <div className="portfolio-text-block">
                                            <h4>Autoavaliação</h4>
                                            <p>
                                                {project.autoavaliacao || 'Não informado.'}
                                            </p>
                                        </div>

                                    </div>


                                    {/* Attachments */}

                                    <div className="portfolio-attachments">
                                        <h4>Anexos</h4>

                                        {attachments.length === 0 ? (
                                            <p className="portfolio-empty">
                                                Nenhum anexo disponível.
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
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            <footer className="portfolio-footer">
                Meu Portfólio — Plataforma de Portfólios Estudantis
            </footer>

        </main>
    );
}

export default Portfolio;
