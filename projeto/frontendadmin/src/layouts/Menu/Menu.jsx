import { useState, useEffect } from "react";
import {
  FaImage,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaMoneyBillWave,
  FaNewspaper,
} from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import logo from "../../../assets/logo.png";
import { MdDashboard } from "react-icons/md";
import { FaUsers, FaShoppingCart } from "react-icons/fa";

function Menu() {
  const [isLgScreen, setIsLgScreen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      setIsLgScreen(window.innerWidth >= 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const menuItems = [
    { icon: <MdDashboard />, text: "Dashboard", to: "/admin" },
    { icon: <FaUsers />, text: "Usuários", to: "/admin/usuarios" },
    { icon: <FaImage />, text: "Imagens", to: "/admin/imagens" },
    { icon: <FaShoppingCart />, text: "Vendas", to: "/admin/vendas" },
    { icon: <FaMoneyBillWave />, text: "Saques", to: "/admin/saques" },
    { icon: <FaNewspaper />, text: "Postagens", to: "/admin/postagens" },
  ];

  return (
    <>
      {!isLgScreen && (
        <button
          onClick={toggleMenu}
          className="fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md"
        >
          {menuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>
      )}

      <aside
        className={`w-full max-w-[300px] min-h-screen bg-white border-r border-gray-200 shadow-lg flex flex-col
        ${
          !isLgScreen
            ? `fixed top-0 left-0 z-40 transform ${
                menuOpen ? "translate-x-0" : "-translate-x-full"
              } transition-transform duration-300 ease-in-out`
            : "fixed"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center py-6 border-b border-gray-200">
            <img src={logo} alt="Logo" className="w-20 md:w-28" />
          </div>

          <nav className="flex-1 overflow-y-auto">
            <div className="flex flex-col gap-4 p-4">
              {menuItems.map((item, index) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={index}
                    to={item.to}
                    onClick={() => !isLgScreen && setMenuOpen(false)}
                    className={`flex items-center gap-3 p-4 rounded-md ${
                      isActive
                        ? "bg-[#0041b11f] text-[#0041b1] font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.text}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mx-4 mb-4 mt-auto">
            <Link
              to="/login"
              onClick={() => {
                localStorage.removeItem("photographerId");
                localStorage.removeItem("token");
                localStorage.removeItem("userEmail");
                localStorage.removeItem("userId");
                localStorage.removeItem("userRole");
                if (!isLgScreen) setMenuOpen(false);
              }}
              className="w-full p-4 flex items-center gap-3 rounded-md text-red-500 hover:text-red-700 font-semibold hover:bg-red-200"
            >
              <FaSignOutAlt />
              Sair
            </Link>
          </div>
        </div>
      </aside>

      {!isLgScreen && menuOpen && (
        <div
          className="fixed inset-0 bg-[#0000003b] bg-opacity-50 z-30"
          onClick={toggleMenu}
        />
      )}
    </>
  );
}

export default Menu;
