import {
    useEffect,
    useMemo,
    useRef,
    useState
} from 'react';

import { Link, useParams } from 'react-router-dom';

import {
    getPortfolio,
    getImageUrl
} from '../services/api.js';

function normalizarTexto(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function salvarPortfolioRecente(portfolio, id) {
    try {
        const saved = JSON.parse(
            localStorage.getItem('recentPortfolios') || '[]'
        );

        const recentPortfolio = {
            id: String(id),
            name: portfolio.name || 'Estudante',
            turma: portfolio.turma || '',
            foto_perfil: portfolio.foto_perfil || null
        };

        const updated = [
            recentPortfolio,
            ...(Array.isArray(saved)
                ? saved.filter(
                    (item) => String(item.id) !== String(id)
                )
                : [])
        ].slice(0, 5);

        localStorage.setItem(
            'recentPortfolios',
            JSON.stringify(updated)
        );
    } catch {
    }
}

function Portfolio({ onMenuVisibilityChange }) {
    const { id } = useParams();

    const [portfolio, setPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [sesiSearch, setSesiSearch] = useState('');

    const menuRef = useRef(null);

    useEffect(() => {
        let cancelled = false;

        async function carregarPortfolio() {
            try {
                setLoading(true);
                setError('');

                const data = await getPortfolio(id);

                if (!cancelled) {
                    setPortfolio(data);
                    salvarPortfolioRecente(data, id);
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

        carregarPortfolio();

        return () => {
            cancelled = true;
        };
    }, [id]);

    useEffect(() => {
        const menu = menuRef.current;

        if (!menu) return;

        const navbar = document.querySelector('.navbar');
        const navbarHeight = navbar
            ? navbar.getBoundingClientRect().height
            : 72;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    onMenuVisibilityChange(false);
                    return;
                }

                const menuIsAboveNavbar =
                    entry.boundingClientRect.top < navbarHeight;

                onMenuVisibilityChange(menuIsAboveNavbar);
            },
            {
                root: null,
                rootMargin: `-${navbarHeight}px 0px 0px 0px`,
                threshold: 0
            }
        );

        observer.observe(menu);

        return () => {
            observer.disconnect();
            onMenuVisibilityChange(false);
        };
    }, [onMenuVisibilityChange, loading, error, portfolio]);

    const projects = portfolio?.projetosSENAI || [];
    const sesiProjects = portfolio?.projetosSESI || [];

    const categoriasSESI = [
        'Ciências da Natureza',
        'Ciências Humanas',
        'Linguagens',
        'Matemática'
    ];

    const filteredProjects = useMemo(() => {
        const query = normalizarTexto(search.trim());

        if (!query) return projects;

        return projects.filter((project) => {
            const conteudoPesquisavel = [
                project.titulo,
                project.informacao,
                project.descricao,
                project.relatorios_tecnicos,
                project.aprendizagens,
                project.competencias,
                project.autoavaliacao
            ].map(normalizarTexto).join(' ');

            return conteudoPesquisavel.includes(query);
        });
    }, [projects, search]);

    const filteredSesiProjects = useMemo(() => {
        const query = normalizarTexto(sesiSearch.trim());

        if (!query) return sesiProjects;

        return sesiProjects.filter((project) => {
            const conteudoPesquisavel = [
                project.categoria,
                project.fundamentos_teoricos,
                project.participacao_sala_aula,
                project.projetos_trabalhos_desenvolvidos,
                project.reflexao_critica,
                project.conexoes_interdisciplinares,
                project.aprendizados_escola_vida
            ].map(normalizarTexto).join(' ');

            return conteudoPesquisavel.includes(query);
        });
    }, [sesiProjects, sesiSearch]);

    if (loading) {
        return (
            <main className="portfolio-page">
                <p className="portfolio-status">
                    Carregando portfólio...
                </p>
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

    return (
        <main className="portfolio-page">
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

            <nav
                className="portfolio-menu"
                aria-label="Menu do portfólio"
                ref={menuRef}
            >
                <a href="#about">Sobre Mim</a>
                <a href="#projects">Projetos SENAI</a>
                <a href="#sesi-projects">Projetos SESI</a>
            </nav>

            <section
                className="portfolio-section"
                id="about"
            >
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

            <section
                className="portfolio-section"
                id="projects"
            >
                <h2>Projetos SENAI</h2>

                <div className="project-directory-intro">
                    <p>
                        Explore os projetos desenvolvidos ao longo da
                        formação. Selecione um deles para ver os detalhes.
                    </p>

                    <label
                        className="project-search"
                        htmlFor="project-search-input"
                    >
                        <span>Pesquisar projetos</span>

                        <input
                            id="project-search-input"
                            type="search"
                            placeholder="Digite um título ou palavra-chave..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </label>
                </div>

                {projects.length === 0 ? (
                    <p className="portfolio-empty">
                        Este portfólio ainda não possui projetos.
                    </p>
                ) : filteredProjects.length === 0 ? (
                    <p className="portfolio-empty">
                        Nenhum projeto encontrado para essa pesquisa.
                    </p>
                ) : (
                    <div className="portfolio-project-list">
                        {filteredProjects.map((project) => (
                            <article
                                className="portfolio-project-card"
                                key={project.id}
                            >
                                <span className="portfolio-project-number">
                                    PROJETO SENAI
                                </span>

                                <h3>{project.titulo}</h3>

                                <p>
                                    {project.informacao ||
                                        project.descricao ||
                                        'Confira os detalhes deste projeto.'}
                                </p>

                                <Link
                                    className="project-open-link"
                                    to={`/portfolio/${id}/projeto/${project.id}`}
                                >
                                    Ver projeto
                                    <span aria-hidden="true"> →</span>
                                </Link>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section
                className="portfolio-section"
                id="sesi-projects"
            >
                <h2>Projetos SESI</h2>

                <div className="project-directory-intro">
                    <p>
                        Explore os projetos desenvolvidos nas diferentes
                        áreas do conhecimento. Selecione um projeto para
                        consultar seus detalhes.
                    </p>

                    <label
                        className="project-search"
                        htmlFor="sesi-project-search-input"
                    >
                        <span>Pesquisar projetos SESI</span>

                        <input
                            id="sesi-project-search-input"
                            type="search"
                            placeholder="Digite uma palavra-chave..."
                            value={sesiSearch}
                            onChange={(event) =>
                                setSesiSearch(event.target.value)
                            }
                        />
                    </label>
                </div>

                {sesiProjects.length === 0 ? (
                    <p className="portfolio-empty">
                        Este portfólio ainda não possui projetos SESI.
                    </p>
                ) : filteredSesiProjects.length === 0 ? (
                    <p className="portfolio-empty">
                        Nenhum projeto encontrado para essa pesquisa.
                    </p>
                ) : (
                    <div className="portfolio-sesi-categories">
                        {categoriasSESI.map((categoria) => {
                            const projetosCategoria =
                                filteredSesiProjects.filter(
                                    (project) =>
                                        project.categoria === categoria
                                );

                            if (projetosCategoria.length === 0) {
                                return null;
                            }

                            return (
                                <div
                                    className="portfolio-sesi-category"
                                    key={categoria}
                                >
                                    <h3>{categoria}</h3>

                                    <div className="portfolio-project-list">
                                        {projetosCategoria.map(
                                            (project, index) => (
                                                <article
                                                    className="portfolio-project-card"
                                                    key={project.id}
                                                >
                                                    <span className="portfolio-project-number">
                                                        PROJETO SESI
                                                    </span>

                                                    <h3>
                                                        Registro {index + 1}
                                                    </h3>

                                                    <p>
                                                        {project.projetos_trabalhos_desenvolvidos ||
                                                            project.fundamentos_teoricos ||
                                                            'Confira os detalhes deste projeto.'}
                                                    </p>

                                                    <Link
                                                        className="project-open-link"
                                                        to={`/portfolio/${id}/sesi/${project.id}`}
                                                    >
                                                        Ver projeto
                                                        <span aria-hidden="true">
                                                            {' '}→
                                                        </span>
                                                    </Link>
                                                </article>
                                            )
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Portfolio;