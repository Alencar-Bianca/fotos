import { useLocation, Link, useParams } from "react-router-dom";
import { IoIosInformationCircleOutline } from "react-icons/io";
import { MdOutlinePhotoLibrary, MdOutlineDiscount } from "react-icons/md";

const menuItems = [
  {
    label: "Informações",
    href: "/meus-eventos/informacoes/:id",
    icon: <IoIosInformationCircleOutline className="text-xl" />,
  },
  {
    label: "Fotos",
    href: "/editar-evento/fotos/:id",
    icon: <MdOutlinePhotoLibrary className="text-xl" />,
  },
  {
    label: "Pendentes",
    href: "/eventos-pendentes/:id",
    icon: <MdOutlineDiscount className="text-xl" />,
  },
];

function EditMenuNavigationEvents() {
  const location = useLocation();
  const { id } = useParams(); 
  const eventProgress = 5;

  return (
    <aside className="border rounded-md border-[#F1F1F4] p-4 lg:sticky top-28 h-max">
      <nav>
        <ul className="flex flex-col gap-2.5">
          {menuItems.map((item, index) => {
            const href = item.href.replace(":id", id);
            const isActive = location.pathname === href;
            const isDisabled = index + 1 > eventProgress;

            return (
              <li key={item.label}>
                {isDisabled ? (
                  <span className="px-4 py-2.5 rounded-sm flex items-center gap-1.5 text-[#9CA3AF] cursor-not-allowed bg-gray-50">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                ) : (
                  <Link
                    to={href}
                    className={`cursor-pointer px-4 py-2.5 transition duration-300 rounded-sm flex items-center gap-1.5
                      hover:text-[#2686EA] hover:bg-[#00000005]
                      ${
                        isActive
                          ? "text-[#2686EA] bg-[#00000005]"
                          : "text-[#41454E]"
                      }
                    `}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export default EditMenuNavigationEvents;
