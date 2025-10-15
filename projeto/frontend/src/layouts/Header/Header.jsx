/* eslint-disable no-unused-vars */
import { useState, useEffect, useRef } from "react";
import { IoMenu, IoClose } from "react-icons/io5";
import { FaTimes } from "react-icons/fa";
import Button from "../../components/Button/Button";
import { LuShoppingCart } from "react-icons/lu";
import { FiShoppingCart } from "react-icons/fi";
import { FaRegTrashCan } from "react-icons/fa6";
import logo from "../../assets/logo.png";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { deleteDados, fetchDados } from "../../utils/service/http";
import userDefault from "../../assets/userDefault.png";
import { IoIosArrowDown } from "react-icons/io";

function Header() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const profileRef = useRef(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const photographerId = localStorage.getItem("photographerId");
  const userId = localStorage.getItem("userId");

  const baseURL = import.meta.env.VITE_BASE_URL;

  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const getItemCart = async () => {
      try {
        const response = await fetchDados(`/cart/user/${userId}`);
        const carts = response.carts.carts;

        const mappedItems = (carts || []).map((item) => {
          const isPhoto = item.cartable_type === "App\\Models\\Photo";
          const isAlbum = item.cartable_type === "App\\Models\\Album";
          const isEvent = item.cartable_type === "App\\Models\\Event";
          const unitPrice = Number(item?.cartable?.photoable.price ?? 0);
         
          
          return {
            id: item.id,
            title: item.cartable?.description || "Foto do evento",
            price: unitPrice,
            image: isPhoto
              ? item.cartable?.file_path || "caminho/para/imagem/default.jpg"
              : isAlbum
              ? `${baseURL}/docs/images/albums/cover/${
                  item.cartable?.photoable?.cover || "fotoRecent1.png"
                }`
              : "caminho/para/imagem/default.jpg",
          };
        });

        setCartItems(mappedItems);
      } catch (error) {
        console.error(
          "Erro ao buscar itens do carrinho:",
          error.response?.data?.message
        );
      }
    };

    getItemCart();
  }, [userId]);

  const handleDeleteItem = async (itemId) => {
    try {
      await deleteDados(`/cart/delete/${itemId}`);
      setCartItems((prevItems) =>
        prevItems.filter((item) => item.id !== itemId)
      );
    } catch (error) {
      console.error("Erro ao excluir item do carrinho:", error);
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteDados(`/cart/delete/all/${userId}`);
      setCartItems([]);
    } catch (error) {
      console.error("Erro ao excluir todos os itens do carrinho:", error);
    }
  };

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
    const aboutMe = async () => {
      try {
        const response = await fetchDados("/user/me");
        setUser(response.user);
      } catch (error) {
        console.error(
          "Erro ao buscar dados do usuário:",
          error.response?.data?.message
        );
      }
    };

    aboutMe();
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleCart = () => {
    setIsCartOpen(!isCartOpen);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const headerClasses = `fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-md ${
    isHomePage
      ? isScrolled
        ? "bg-[rgba(0,0,0,0.8)]"
        : "bg-[rgba(0,0,0,0.6)]"
      : "bg-white shadow-sm"
  }`;

  const textColor = isHomePage ? "text-[#E8E8E8]" : "text-[#2E3137]";
  const hoverUnderlineColor = isHomePage
    ? "after:bg-[#FFD60A]"
    : "after:bg-[#2E3137]";
  const logoColor = isHomePage ? "text-white" : "text-[#2E3137]";
  const cartIconColor = isHomePage ? "text-white" : "text-[#2E3137]";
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
    <>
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
                    href="/buscar-foto"
                    className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                  >
                    Buscar fotos
                  </a>
                </li>
                <li>
                  <a
                    href="/todos-eventos"
                    className={`${textColor} relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 ${hoverUnderlineColor} after:transition-all after:duration-300 hover:after:w-full py-2`}
                  >
                    Eventos
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-5">
            {isLoggedIn ? (
              <>
                {!isMenuOpen && (
                  <button
                    onClick={toggleCart}
                    className="flex items-center gap-2.5 transition duration-300 hover:opacity-65 cursor-pointer"
                  >
                    <div className="relative">
                      {cartItems.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-[#FFD60A] text-[#353535] font-bold rounded-full h-5 w-5 flex items-center justify-center">
                          {cartItems.length}
                        </span>
                      )}
                      <FiShoppingCart className={`${cartIconColor} text-xl`} />
                    </div>
                    <p className={textColor}>Carrinho</p>
                  </button>
                )}

                <div className={`${dividerColor} h-[26.5px] w-0.5`}></div>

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
                      className="rounded-full w-10 h-10 border border-white transition-all duration-300 group-hover:opacity-90 group-hover:ring-2 group-hover:ring-[#FFD60A] group-hover:scale-105 object-cover"
                    />
                    <IoIosArrowDown
                      className={`${textColor} text-lg transition-transform duration-200 ${
                        isProfileOpen ? "transform rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1.5 z-50">
                      {user?.role?.role === 3 && (
                        <Link
                          to={`/albuns/${photographerId}`}
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          Meu perfil
                        </Link>
                      )}

                      {user?.role?.role === 2 && (
                        <Link
                          to={`/meu-perfil/usuario/atividades`}
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          Meu perfil
                        </Link>
                      )}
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
              </>
            ) : (
              <>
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

                <div className={`${dividerColor} h-[26.5px] w-0.5`}></div>

                {!isMenuOpen && (
                  <button
                    onClick={toggleCart}
                    className="flex items-center gap-2.5 transition duration-300 hover:opacity-65 cursor-pointer"
                  >
                    <div className="relative">
                      {cartItems.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-[#FFD60A] text-[#353535] font-bold rounded-full h-5 w-5 flex items-center justify-center">
                          {cartItems.length}
                        </span>
                      )}
                      <FiShoppingCart className={`${cartIconColor} text-xl`} />
                    </div>
                    <p className={textColor}>Carrinho</p>
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-4">
            <button
              onClick={toggleCart}
              className="flex items-center gap-2.5 transition duration-300 hover:opacity-65 cursor-pointer"
            >
              <div className="relative">
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#FFD60A] text-[#353535] font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
                <FiShoppingCart className={`${cartIconColor} text-xl`} />
              </div>
              <span className="sr-only">Carrinho</span>
            </button>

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
                    className="rounded-full w-10 h-10 border border-white transition-all duration-300 group-hover:opacity-90 group-hover:ring-2 group-hover:ring-[#FFD60A] group-hover:scale-105 object-cover"
                  />
                  <IoIosArrowDown
                    className={`${textColor} text-lg transition-transform duration-200 ${
                      isProfileOpen ? "transform rotate-180" : ""
                    }`}
                  />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1.5 z-50">
                    {user?.role?.role === 3 && (
                      <Link
                        to={`/albuns/${photographerId}`}
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        Meu perfil
                      </Link>
                    )}
                    {user?.role?.role === 1 && (
                      <Link
                        to="https://dash.kerofoto.com.br"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        Painel Administrador
                      </Link>
                    )}

                    {user?.role?.role === 2 && (
                      <Link
                        to={`/meu-perfil/usuario/atividades`}
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        Meu perfil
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
                    href="/buscar-foto"
                    className="text-[#E8E8E8] text-xl block py-3"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Buscar fotos
                  </a>
                </li>
                <li>
                  <a
                    href="/todos-eventos"
                    className="text-[#E8E8E8] text-xl block py-3"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Eventos
                  </a>
                </li>
              </ul>
            </nav>

            {(!isLoggedIn || isLoggedIn) && (
              <div
                className={`mt-auto pt-6 ${
                  !isLoggedIn && "border-t border-[#FFFFFF33]"
                }`}
              >
                {!isLoggedIn && (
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
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      {isCartOpen && (
        <div
          onClick={toggleCart}
          className="fixed inset-0 bg-black/40 z-50 transition-opacity duration-300"
        />
      )}

      <div
        className={`fixed inset-0 h-full w-full lg:w-[460px] bg-white z-50 transition-all duration-300 ease-in-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        } lg:left-auto lg:right-0`}
      >
        <div className="px-6 pt-6 flex items-center justify-between">
          <p className="text-2xl font-semibold text-[#2E3137]">Seu carrinho</p>
          <button
            onClick={toggleCart}
            className="p-2 top-1 right-1 z-50 text-gray-500 cursor-pointer hover:text-gray-700 transition-colors duration-200"
            aria-label="Fechar carrinho"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        <div className="flex flex-col h-screen justify-between bg-white">
          <div className="px-6 mt-9 space-y-4 flex-1">
            {cartItems.length > 0 ? (
              cartItems.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden">
                      <img src={item.image} alt={`Imagem ${item.title}`} />
                    </div>

                    <div className="flex flex-col gap-1">
                      <p className="text-xl font-semibold text-[#2E3137]">
                        R$ {(item.price ?? 0).toFixed(2).replace(".", ",")}
                      </p>
                      <p className="text-sm text-[#A8A9AE]">{item.title}</p>
                    </div>
                  </div>

                  <button
                    className="cursor-pointer p-2"
                    title="Remover item"
                    onClick={() => handleDeleteItem(item.id)}
                  >
                    <FaRegTrashCan className="text-[#A8A9AE]" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-center text-[#A8A9AE] py-10">
                Seu carrinho está vazio
              </p>
            )}
          </div>

          <div className="p-6 flex items-center justify-between sticky bottom-0">
            <div className="flex flex-col gap-0.5">
              <p className="text-sm text-[#A8A9AE]">Subtotal</p>
              <p className="text-xl font-semibold text-[#2E3137]">
                R${" "}
                {cartItems
                  .reduce((total, item) => total + Number(item?.price || 0), 0)
                  .toFixed(2)
                  .replace(".", ",")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleDeleteAll}
                className="text-[#353535] border border-[#ECECED] hover:bg-[#ECECED] rounded-xl py-3 px-5 text-base font-medium transition duration-300 cursor-pointer"
              >
                Limpar
              </button>
              <Button
                href={`/pagamento`}
                className="text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B] flex items-center gap-2.5"
                disabled={cartItems.length === 0}
              >
                <LuShoppingCart className="text-lg" />
                <span>Finalizar</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Header;
