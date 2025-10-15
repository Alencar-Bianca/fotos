import { NavLink } from "react-router-dom";

function MenuEvents() {
  return (
    <div className="border-b border-b-[#F1F1F4] mb-12 flex items-center gap-1.5">
      <NavLink
        to="/todos-eventos"
        className={({ isActive }) =>
          isActive
            ? "text-[#2686EA] font-medium border-b-2 border-[#2686EA] p-4"
            : "text-[#2E3137] font-medium hover:text-[#2686EA] hover:border-b-2 hover:border-[#2686EA] p-4 transition duration-300"
        }
      >
        Todos os eventos
      </NavLink>
      <NavLink
        to="/meus-eventos"
        className={({ isActive }) =>
          isActive
            ? "text-[#2686EA] font-medium border-b-2 border-[#2686EA] p-4"
            : "text-[#2E3137] font-medium hover:text-[#2686EA] hover:border-b-2 hover:border-[#2686EA] p-4 transition duration-300"
        }
      >
        Meus eventos
      </NavLink>
    </div>
  );
}

export default MenuEvents;