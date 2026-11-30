import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
    searchPortfolios,
    getImageUrl
} from '../services/api.js';

function obterPortfoliosRecentes() {
    try {
        const saved = JSON.parse(
            localStorage.getItem('recentPortfolios') || '[]'
        );

        return Array.isArray(saved) ? saved.slice(0, 5) : [];
    } catch {
        return [];
    }
}

function Home({ user }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searched, setSearched] = useState(false);

    const [recentPortfolios] = useState(obterPortfoliosRecentes);

    async function handlePesquisa(event) {
        event.preventDefault();

        if (query.trim().length < 2) {
            setError('Digite pelo menos 2 caracteres.');
            setResults([]);
            setSearched(false);
            return;
        }

        setLoading(true);
        setError('');
        setSearched(true);

        try {
            const portfolios = await searchPortfolios(query.trim());
            setResults(portfolios);
        } catch (error) {
            setError(error.message);
            setResults([]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="home">
            <section className="hero">
                <span className="hero-label">PORTFÓLIOS ESTUDANTIS</span>

                <h1>
                    Suas conquistas,
                    <br />
                    suas experiências,
                    <br />
                    <span>seu portfólio.</span>
                </h1>

                <p className="hero-description">
                    Um espaço para apresentar seus projetos,
                    aprendizagens e experiências ao longo da
                    sua trajetória estudantil.
                </p>

                <div className="hero-actions">
                    {user ? (
                        <Link to="/dashboard" className="primary-button">
                            Acessar meu portfólio
                        </Link>
                    ) : (
                        <>
                            <Link to="/register" className="primary-button">
                                Criar meu portfólio
                            </Link>

                            <Link to="/login" className="secondary-button">
                                Já tenho uma conta
                            </Link>
                        </>
                    )}
                </div>
            </section>

            <section className="search-section">
                <h2>Explore outros portfólios</h2>

                <p>
                    Encontre estudantes e conheça seus projetos
                    pesquisando pelo nome.
                </p>

                <form className="search-form" onSubmit={handlePesquisa}>
                    <input
                        type="search"
                        placeholder="Nome do estudante..."
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Pesquisando...' : 'Pesquisar'}
                    </button>
                </form>

                {error && (
                    <p className="search-error" role="alert">
                        {error}
                    </p>
                )}

                {searched && !loading && !error && (
                    <div className="search-results">
                        <h3>Resultados da pesquisa</h3>

                        {results.length === 0 ? (
                            <p>Nenhum portfólio encontrado.</p>
                        ) : (
                            <ul>
                                {results.map((portfolio) => (
                                    <li key={portfolio.id}>
                                        <Link to={`/portfolio/${portfolio.id}`}>
                                            {portfolio.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </section>

            {recentPortfolios.length > 0 && (
                <section className="recent-portfolios-section">
                    <h2>Portfólios visitados recentemente</h2>

                    <p>
                        Continue explorando os portfólios que você visitou.
                    </p>

                    <div className="recent-portfolios-list">
                        {recentPortfolios.map((portfolio) => (
                            <Link
                                to={`/portfolio/${portfolio.id}`}
                                className="recent-portfolio-card"
                                key={portfolio.id}
                            >
                                <div className="recent-portfolio-photo">
                                    {portfolio.foto_perfil ? (
                                        <img
                                            src={getImageUrl(
                                                portfolio.foto_perfil
                                            )}
                                            alt=""
                                        />
                                    ) : (
                                        <span>
                                            {portfolio.name
                                                ?.charAt(0)
                                                .toUpperCase() || '?'}
                                        </span>
                                    )}
                                </div>

                                <div className="recent-portfolio-info">
                                    <h3>{portfolio.name}</h3>

                                    <p>
                                        {portfolio.turma || 'Turma não informada'}
                                    </p>

                                    <span>Visitar portfólio →</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}

export default Home;