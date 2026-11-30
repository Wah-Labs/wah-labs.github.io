import { Link, NavLink } from 'react-router-dom';

function Navbar({ user, onLogout, showPortfolioLinks = false }) {
    return (
        <nav className="navbar" aria-label="Navegação principal">
            <div className="navbar-brand">
                <img
                    src="/White_Chicken.png"
                    alt=""
                    className="header-chicken"
                />

                <Link to="/" className="navbar-logo">
                    Meu Portfólio
                </Link>
            </div>

            {showPortfolioLinks && (
                <div
                    className="navbar-portfolio-links"
                    aria-label="Seções do portfólio"
                >
                    <a href="#about">Sobre Mim</a>
                    <a href="#projects">Projetos SENAI</a>
                    <a href="#sesi-projects">Projetos SESI</a>
                </div>
            )}

            <div className="navbar-links">
                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        isActive ? 'nav-link active' : 'nav-link'
                    }
                >
                    Início
                </NavLink>

                {user ? (
                    <>
                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) =>
                                isActive ? 'nav-link active' : 'nav-link'
                            }
                        >
                            Meu painel
                        </NavLink>

                        <button
                            type="button"
                            className="nav-button"
                            onClick={onLogout}
                        >
                            Sair
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink
                            to="/login"
                            className={({ isActive }) =>
                                isActive ? 'nav-link active' : 'nav-link'
                            }
                        >
                            Entrar
                        </NavLink>

                        <NavLink
                            to="/register"
                            className={({ isActive }) =>
                                isActive ? 'nav-link active' : 'nav-link'
                            }
                        >
                            Criar conta
                        </NavLink>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;