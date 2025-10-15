import { useLocation, Link } from "react-router-dom";
import { IoIosInformationCircleOutline } from "react-icons/io";

const menuItems = [
  {
    label: "Sobre",
    href: "/editar-perfil",
    icon: <IoIosInformationCircleOutline className="text-xl" />,
  },
];

function MenuNavigationProfile() {
  const location = useLocation();

  return (
    <aside className="border rounded-md border-[#F1F1F4] p-4 lg:sticky top-28 h-max">
      <nav>
        <ul className="flex flex-col gap-2.5">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.href;

            return (
              <li key={item.label}>
                <Link
                  to={item.href}
                  className={`cursor-pointer px-4 py-2.5 transition duration-300 rounded-sm flex items-center gap-1.5
                    hover:text-[#2686EA] hover:bg-[#00000005]
                    ${isActive ? "text-[#2686EA] bg-[#00000005]" : "text-[#41454E] "}
                  `}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export default MenuNavigationProfile;
