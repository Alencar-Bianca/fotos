import { BiPhotoAlbum } from "react-icons/bi";
import { FaChevronDown, FaChevronUp, FaRegCalendar, FaRegUser } from "react-icons/fa";
import { LuSquareMenu } from "react-icons/lu";
import { useLocation, Link, useParams } from "react-router-dom";
import { useState } from "react";

function MenuNavigation() {
  const location = useLocation();
  const pathname = location.pathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const { id } = useParams();
  const menuItems = [
    { label: "Álbuns", href: `/albuns/${id}`, icon: <BiPhotoAlbum className="text-xl" /> },
    { label: "Eventos", href: `/eventos/${id}`, icon: <FaRegCalendar className="text-xl" /> },
    { label: "Atividades", href: `/atividades/${id}`, icon: <LuSquareMenu className="text-xl" /> },
    { label: "Sobre", href: `/sobre/${id}`, icon: <FaRegUser className="text-xl" /> },
  ];

  return (
    <nav className="container mx-auto px-6 mt-4 md:mt-8">
      <div className="md:hidden flex justify-end items-center">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-2 text-[#0f6acc] font-medium border border-[#f1f1f4] py-2 px-4 rounded-lg"
        >
          Menu {menuOpen ? <FaChevronUp /> : <FaChevronDown />}
        </button>
      </div>

      {menuOpen && (
        <ul className="flex flex-col gap-4 mt-2 md:hidden border border-[#f1f1f4] p-4 rounded-lg">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 font-medium p-2 transition duration-300 ${
                    isActive
                      ? "text-[#0f6acc]"
                      : "text-[#41454E] hover:text-[#0f6acc]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <ul className="border-b border-b-[#F1F1F4] pb-1.5 hidden md:flex items-center gap-8">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                to={item.href}
                className={`flex items-center gap-2 font-medium p-2 transition duration-300 ${
                  isActive
                    ? "text-[#0f6acc]"
                    : "text-[#41454E] hover:text-[#0f6acc]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default MenuNavigation;
