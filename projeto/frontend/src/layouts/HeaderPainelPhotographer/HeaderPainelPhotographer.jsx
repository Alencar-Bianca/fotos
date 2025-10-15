/* eslint-disable no-unused-vars */
import { useState, useEffect, useRef } from "react";
import { IoMenu, IoClose } from "react-icons/io5";
import Button from "../../components/Button/Button";
import logo from "../../assets/logo.png";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { fetchDados } from "../../utils/service/http";
import userDefault from "../../assets/userDefault.png";
import { IoIosArrowDown } from "react-icons/io";

function HeaderPainelPhotographer() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const profileRef = useRef(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState([]);
  const baseURL = import.meta.env.VITE_BASE_URL;
  const photographerId = localStorage.getItem("photographerId");

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    window.addEventListener("login", updateLoginStatus);
    window.addEventListener("logout", updateLoginStatus);

    return () => {
      window.removeEventListener("login", updateLoginStatus);
      window.removeEventListener("logout", updateLoginStatus);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target) &&
        !event.target.closest(".dropdown-link")
      ) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  useEffect(() => {
    const aboutMe = async () => {
      try {
        const response = await fetchDados("/user/me");
        setUser(response.user);
        if (response.user.role.role !== 3) {
          navigate("/");
        }
      } catch (error) {
        console.error(
          "Erro ao buscar dados do usuário:",
          error.response?.data?.message
        );
      }
    };

    aboutMe();
  }, []);

  const headerClasses = `fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
    isHomePage
      ? isScrolled
        ? "bg-[#000000]"
        : "bg-[#0000004D]"
      : "bg-white shadow-sm"
  }`;

  const textColor = isHomePage ? "text-[#E8E8E8]" : "text-[#2E3137]";
  const hoverUnderlineColor = isHomePage
    ? "after:bg-[#FFD60A]"
    : "after:bg-[#2E3137]";
  const logoColor = isHomePage ? "text-white" : "text-[#2E3137]";
  const dividerColor = isHomePage ? "bg-[#FFFFFF33]" : "bg-[#2E313733]";

  const handleLogout = (e) => {
    e.preventDefault();

    try {
      localStorage.removeItem("token");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("profileEditData");
      localStorage.removeItem("userProfileData");
      localStorage.removeItem("photographerId");

      setIsLoggedIn(false);
      setIsProfileOpen(false);

      window.dispatchEvent(new Event("logout"));

      navigate("/");

      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (error) {
      console.error("Erro durante logout:", error);
    }
  };

  return (
    <header className={headerClasses}>
      <div className="container mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-20">
          <div>
            <a href="/" className="Logo do Kerofoto">
              <img src={logo} alt="Logo do Kerofoto" className="w-16" />
            </a>
          </div>

          <nav className="hidden lg:block">
            <ul className="flex items-center gap-8">
              <li>
                <a
                  href="/"
                  className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href="/painel-de-vendas"
                  className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                >
                  Painel de vendas
                </a>
              </li>
              <li>
                <a
                  href="/meus-albuns"
                  className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                >
                  Meus Álbuns
                </a>
              </li>
              <li>
                <a
                  href="/meus-eventos"
                  className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                >
                  Meus Eventos
                </a>
              </li>
              <li>
                <a
                  href="/editar-perfil"
                  className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                >
                  Editar Perfil
                </a>
              </li>
              <li>
                <a
                  href="/carrinhos-ativos"
                  className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                >
                  Carrinhos ativos
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-5">
          {isLoggedIn ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={toggleProfile}
                className="cursor-pointer group relative flex items-center gap-1"
                title="Meu perfil"
              >
                <img
                  src={
                    user.perfile_picture
                      ? `${baseURL}/docs/images/user/perfil/${user.perfile_picture}`
                      : userDefault
                  }
                  alt="Imagem de perfil"
                  className="rounded-full w-10 h-10 border border-white transition-all duration-300 group-hover:opacity-90 group-hover:ring-2 group-hover:ring-[#FFD60A] group-hover:scale-105"
                />
                <IoIosArrowDown
                  className={`${textColor} text-lg transition-transform duration-200 ${
                    isProfileOpen ? "transform rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1.5 z-50">
                  <Link
                    to={`/albuns/${photographerId}`}
                    className="dropdown-link block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    Meu perfil
                  </Link>
                  {user?.role?.role === 1 && (
                    <Link
                      to="https://dash.kerofoto.com.br"
                      className="dropdown-link block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Painel Administrador
                    </Link>
                  )}
                  {user?.role?.role === 3 && (
                    <Link
                      to={"/painel-de-vendas"}
                      className="dropdown-link block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Meu painel
                    </Link>
                  )}

                  <Link
                    to="/suas-fotos"
                    className="dropdown-link block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    Suas Fotos
                  </Link>
                  <button
                    className="dropdown-link block w-full text-start cursor-pointer px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={handleLogout}
                  >
                    Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Button
                href="/entrar"
                className={`${
                  isHomePage
                    ? "text-[#E8E8E8] border-white hover:bg-[#E8E8E8] hover:text-[#353535]"
                    : "text-[#2E3137] border-[#2E3137] hover:bg-[#2E3137] hover:text-white"
                } border hover:bg-opacity-10`}
              >
                Entrar
              </Button>
              <Button
                href="/cadastrar"
                className="text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B]"
              >
                Criar conta
              </Button>
            </div>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-4">
          <button
            onClick={toggleMenu}
            className={`${textColor} focus:outline-none`}
            aria-label="Abrir menu"
          >
            <IoMenu className="text-2xl" />
          </button>

          {isLoggedIn && (
            <div className="relative" ref={profileRef}>
              <button
                onClick={toggleProfile}
                className="cursor-pointer group relative flex items-center gap-1"
                title="Meu perfil"
              >
                <img
                  src={
                    user.perfile_picture
                      ? `${baseURL}/docs/images/user/perfil/${user.perfile_picture}`
                      : userDefault
                  }
                  alt="Imagem de perfil"
                  className="rounded-full w-10 h-10 border border-white transition-all duration-300 group-hover:opacity-90 group-hover:ring-2 group-hover:ring-[#FFD60A] group-hover:scale-105"
                />
                <IoIosArrowDown
                  className={`${textColor} text-lg transition-transform duration-200 ${
                    isProfileOpen ? "transform rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1.5 z-50">
                  <Link
                    to={`/albuns/${photographerId}`}
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    Meu perfil
                  </Link>
                  {user?.role?.role === 1 && (
                    <Link
                      to="https://dash.kerofoto.com.br"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Painel Administrador
                    </Link>
                  )}
                  {user?.role?.role === 3 && (
                    <Link
                      to={"/painel-de-vendas"}
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Meu painel
                    </Link>
                  )}

                  <Link
                    to="/suas-fotos"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    Suas Fotos
                  </Link>
                  <button
                    className="block w-full text-start cursor-pointer px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={handleLogout}
                  >
                    Sair
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div
        className={`lg:hidden fixed inset-0 h-screen w-full z-50 transition-all duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full w-full bg-[#222] flex flex-col p-6">
          <div className="flex justify-between items-center mb-8">
            <a href="/" className="Logo do Kerofoto">
              <img src={logo} alt="Logo do Kerofoto" className="w-16" />
            </a>
            <button
              onClick={toggleMenu}
              className="text-white focus:outline-none"
              aria-label="Fechar menu"
            >
              <IoClose className="text-2xl" />
            </button>
          </div>

          <nav className="flex-1">
            <ul className="flex flex-col gap-6">
              <li>
                <a
                  href="/"
                  className="text-[#E8E8E8] text-xl block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href="/painel-de-vendas"
                  className="text-[#E8E8E8] text-xl block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Painel de vendas
                </a>
              </li>
              <li>
                <a
                  href="/meus-albuns"
                  className="text-[#E8E8E8] text-xl block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Meus álbuns
                </a>
              </li>
              <li>
                <a
                  href="/meus-eventos"
                  className="text-[#E8E8E8] text-xl block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Meus eventos
                </a>
              </li>
              <li>
                <a
                  href="/editar-perfil"
                  className="text-[#E8E8E8] text-xl block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Editar perfil
                </a>
              </li>
              <li>
                <a
                  href="/carrinhos-ativos"
                  className="text-[#E8E8E8] text-xl block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Carrinhos ativos
                </a>
              </li>
            </ul>
          </nav>

          {!isLoggedIn && (
            <div className="mt-auto pt-6 border-t border-[#FFFFFF33]">
              <div className="flex flex-col gap-4">
                <Button
                  href="/entrar"
                  className="text-[#E8E8E8] border border-white hover:bg-[#E8E8E8] hover:text-[#353535] w-full text-center block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Entrar
                </Button>
                <Button
                  href="/cadastrar"
                  className="text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B] w-full text-center block py-3"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Criar conta
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default HeaderPainelPhotographer;
