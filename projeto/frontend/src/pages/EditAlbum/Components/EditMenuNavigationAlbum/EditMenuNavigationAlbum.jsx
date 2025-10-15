/* eslint-disable no-unused-vars */
import { useLocation, Link, useParams, useNavigate } from "react-router-dom";
import { IoIosInformationCircleOutline, IoIosTrash } from "react-icons/io";
import { FiLock } from "react-icons/fi";
import { MdOutlinePhotoLibrary, MdOutlineDiscount } from "react-icons/md";
import { LuUsers } from "react-icons/lu";
import { useEffect, useMemo, useState } from "react";
import { deleteDados, fetchDados } from "../../../../utils/service/http";

const baseMenuItems = [
  {
    key: "info",
    label: "Informações",
    href: "/editar-album/informacoes/:id",
    icon: <IoIosInformationCircleOutline className="text-xl" />,
  },
  {
    key: "privacy",
    label: "Privacidade",
    href: "/editar-album/privacidade/:id",
    icon: <FiLock className="text-xl" />,
  },
  {
    key: "prices",
    label: "Preços e descontos",
    href: "/editar-album/precos-descontos/:id",
    icon: <MdOutlineDiscount className="text-xl" />,
  },
  {
    key: "photos",
    // o label será sobrescrito dinamicamente no componente
    label: "Fotos",
    href: "/editar-album/fotos/:id",
    icon: <MdOutlinePhotoLibrary className="text-xl" />,
  },
  {
    key: "collab",
    label: "Colaboração",
    href: "/editar-album/colaboracao/:id",
    icon: <LuUsers className="text-xl" />,
  },
];

function EditMenuNavigationAlbum() {
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const albumProgress = 6;
  const [busy, setBusy] = useState(false);
  const [photoCount, setPhotoCount] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    let canceled = false;

    const load = async () => {
      try {
        const data = await fetchDados(`photos/photo-album/${id}`);

        const count = Array.isArray(data)
          ? data.length
          : Array.isArray(data?.photos)
          ? data.photos.length
          : typeof data?.total === "number"
          ? data.total
          : 0;

        if (!canceled) setPhotoCount(count);
      } catch (err) {
        if (!canceled) setPhotoCount(0);
        console.error("Erro ao buscar fotos do álbum:", err);
      }
    };

    if (id) load();
    return () => {
      canceled = true;
    };
  }, [id]);

  const menuItems = useMemo(() => {
    return baseMenuItems.map((it) =>
      it.key === "photos"
        ? {
            ...it,
            label: photoCount !== null ? `Fotos (${photoCount})` : "Fotos",
          }
        : it
    );
  }, [photoCount]);

  const handleExcluir = async () => {
    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    if (busy) return;
    setBusy(true);

    try {
      if (id) {
        await deleteDados(`album/${id}`);
      }

      const keysToRemove = [
        "albumId",
        "albumInfoForm",
        "albumPrices",
        "albumPrivacy",
        "albumProgress",
        "albumRootPhotos",
        "albumFolderPhotos",
        "albumCover",
      ];
      keysToRemove.forEach((key) => localStorage.removeItem(key));

      window.dispatchEvent(new Event("albumRootPhotos:change"));

      navigate("/meus-albuns");
    } catch (err) {
      console.error(err);
      alert("Não foi possível excluir o álbum. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  return (
    <aside className="lg:sticky top-28 h-max">
      <div className="border rounded-md border-[#F1F1F4] p-4">
        <nav>
          <ul className="flex flex-col gap-2.5">
            {menuItems.map((item, index) => {
              const href = item.href.replace(":id", id ?? "");
              const isActive = location.pathname === href;
              const isDisabled = index + 1 > albumProgress;

              return (
                <li key={item.key}>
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
      </div>
      <div className="mt-4 border rounded-md border-[#F1F1F4] p-4">
        {showConfirm ? (
          <div className="space-y-3">
            <p className="text-sm text-[#6B7280] text-center">
              Tem certeza que deseja excluir este álbum?
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2 text-sm border border-[#E5E7EB] rounded-md text-[#6B7280] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                disabled={busy}
                onClick={handleExcluir}
                className="flex-1 px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <IoIosTrash className="text-base" />
                {busy ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={handleExcluir}
            className="w-full px-4 py-2.5 rounded-sm text-[#DC2626] hover:bg-red-50 transition-colors flex items-center gap-2 cursor-pointer group"
          >
            <IoIosTrash className="text-xl text-[#DC2626] group-hover:scale-110 transition-transform" />
            <span className="text-[#DC2626]">Excluir Álbum</span>
          </button>
        )}
      </div>
    </aside>
  );
}

export default EditMenuNavigationAlbum;
