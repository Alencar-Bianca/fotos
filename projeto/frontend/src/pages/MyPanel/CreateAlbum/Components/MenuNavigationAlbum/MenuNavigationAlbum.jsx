/* eslint-disable no-unused-vars */
import { useLocation, Link, useNavigate } from "react-router-dom";
import { IoIosInformationCircleOutline, IoIosTrash } from "react-icons/io";
import { FiLock } from "react-icons/fi";
import { MdOutlinePhotoLibrary, MdOutlineDiscount } from "react-icons/md";
import { LuUsers } from "react-icons/lu";
import { useState, useEffect } from "react";
import { deleteDados } from "../../../../../utils/service/http";

function MenuNavigationAlbum() {
  const location = useLocation();
  const navigate = useNavigate();
  const albumProgress = parseInt(localStorage.getItem("albumProgress") || 1);

  const [photoCount, setPhotoCount] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [hasAlbum, setHasAlbum] = useState(false);
  const [busy, setBusy] = useState(false);

  function getAlbumRootPhotos() {
    try {
      const raw = JSON.parse(localStorage.getItem("albumRootPhotos") || "[]");
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      const out = [];
      for (const p of raw) {
        const key = p?.imgId ?? p?.file_path ?? p?.id;
        if (key == null) continue;
        if (!seen.has(key)) {
          seen.add(key);
          out.push(p);
        }
      }
      return out;
    } catch {
      return [];
    }
  }

  useEffect(() => {
    const updatePhotoCount = () => {
      const photos = getAlbumRootPhotos();
      setPhotoCount(photos.length);
    };

    const checkAlbum = () => {
      const keys = [
        "albumId",
        "albumInfoForm",
        "albumPrices",
        "albumPrivacy",
        "albumProgress",
        "albumRootPhotos",
        "albumFolderPhotos",
      ];
      const exists = keys.some((key) => localStorage.getItem(key));
      setHasAlbum(exists);
    };

   
    const onStorage = (e) => {
      if (!e || e.key === "albumRootPhotos") {
        updatePhotoCount();
        checkAlbum();
      }
    };
    const onCustom = () => {
      updatePhotoCount();
      checkAlbum();
    };
    const onVisibility = () => {
      if (!document.hidden) {
        updatePhotoCount();
        checkAlbum();
      }
    };


    updatePhotoCount();
    checkAlbum();


    window.addEventListener("storage", onStorage);
    window.addEventListener("albumRootPhotos:change", onCustom);
    document.addEventListener("visibilitychange", onVisibility);

    
    const intervalId = setInterval(() => {
      const len = getAlbumRootPhotos().length;
      setPhotoCount((prev) => (prev !== len ? len : prev));
    }, 1000);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("albumRootPhotos:change", onCustom);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(intervalId);
    };
  }, []);

  const handleExcluir = async () => {
    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    if (busy) return;
    setBusy(true);

    try {
      const albumId = Number(localStorage.getItem("albumId"));
      if (albumId) {
        await deleteDados(`album/${albumId}`); 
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

      setHasAlbum(false);
      setShowConfirm(false);
      navigate("/criar-album/informacoes");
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

  const menuItems = [
    {
      label: "Informações",
      href: "/criar-album/informacoes",
      icon: <IoIosInformationCircleOutline className="text-xl" />,
    },
    {
      label: "Privacidade",
      href: "/criar-album/privacidade",
      icon: <FiLock className="text-xl" />,
    },
    {
      label: "Preços e descontos",
      href: "/criar-album/precos-descontos",
      icon: <MdOutlineDiscount className="text-xl" />,
    },
    {
      label: photoCount > 0 ? `Fotos (${photoCount})` : "Fotos",
      href: "/criar-album/fotos",
      icon: <MdOutlinePhotoLibrary className="text-xl" />,
    },
    {
      label: "Colaboração",
      href: "/criar-album/colaboracao",
      icon: <LuUsers className="text-xl" />,
    },
  ];

  return (
    <aside className="lg:sticky top-28 h-max">
      <div className="border rounded-md border-[#F1F1F4] p-4">
        <nav>
          <ul className="flex flex-col gap-2.5">
            {menuItems.map((item, index) => {
              const isActive = location.pathname === item.href;
              const isDisabled = index + 1 > albumProgress;

              return (
                <li key={item.label}>
                  {isDisabled ? (
                    <span
                      className={`px-4 py-2.5 rounded-sm flex items-center gap-1.5 text-[#9CA3AF] cursor-not-allowed bg-gray-50`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                  ) : (
                    <Link
                      to={item.href}
                      className={`cursor-pointer px-4 py-2.5 transition duration-300 rounded-sm flex items-center gap-1.5
                      hover:text-[#2686EA] hover:bg-[#00000005]
                      ${
                        isActive
                          ? "text-[#2686EA] bg-[#00000005]"
                          : "text-[#41454E] "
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

      {hasAlbum && (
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
      )}
    </aside>
  );
}

export default MenuNavigationAlbum;
