import { useState, useEffect } from "react";
import { FaRegCircleCheck } from "react-icons/fa6";
import MenuNavigationAlbum from "../MenuNavigationAlbum/MenuNavigationAlbum";
import HeaderPainelPhotographer from "../../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { useAlbum } from "../AlbumContext/AlbumContext";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { postDados } from "../../../../../utils/service/http";

const options = [
  { label: "Público", value: 1 },
  { label: "Privado", value: 2 },
  { label: "Não listado", value: 3 },
];

function PrivacyAlbum() {
  const { albumData, updateAlbumData } = useAlbum();
  const [selected, setSelected] = useState(1);
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const albumId = localStorage.getItem("albumId") ?? null;

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("albumPrivacy"));
    if (saved?.status) {
      setSelected(saved.status);
      setPassword(saved.password || "");
    } else if (albumData?.status) {
      setSelected(albumData.status);
      setPassword(albumData.password || "");
    }
  }, [albumData]);

  const handleSelect = (value) => {
    setSelected(value);
    if (value !== 2) setPassword(""); 
  };

  const handleNextStep = async () => {
    if (selected === 2 && !password) {
      toast.error("Por favor, insira uma senha para álbuns privados");
      return;
    }

    const privacyData = {
      id: albumId,
      status: selected,
      ...(selected === 2 && { password }), 
    };

    updateAlbumData(privacyData);
    const resp = await postDados("album/create/status", privacyData, true);
    if (resp?.success) {
      localStorage.setItem("albumProgress", "3");
  
      toast.success("Privacidade salva com sucesso!");
      navigate("/criar-album/precos-descontos");
    }
  };

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="container mx-auto px-6 mt-[138px] mb-16">
        <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Adicionar/Detalhes do álbum
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <MenuNavigationAlbum />

          <div className="border rounded-md border-[#F1F1F4] shadow-md">
            <div className="border-b border-b-[#F1F1F4]">
              <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                Privacidade
              </p>
            </div>

            <div className="px-4 py-6">
              <p className="text-[#2E3137] font-medium mb-4">
                Defina a privacidade do álbum
              </p>

              <div className="w-full max-w-[570px] grid grid-cols-3 gap-4 mb-6">
                {options.map((option) => {
                  const isSelected = selected === option.value;

                  return (
                    <button
                      key={option.value}
                      onClick={() => handleSelect(option.value)}
                      className={`font-medium px-4 py-3.5 border border-[#F1F1F4] rounded-md text-start flex items-center justify-between transition duration-300 cursor-pointer ${
                        isSelected
                          ? "bg-[#2686EA] text-white"
                          : "bg-[#00000005] text-[#2E3137] hover:bg-[#00000023]"
                      }`}
                    >
                      <span>{option.label}</span>
                      {isSelected && <FaRegCircleCheck className="text-2xl" />}
                    </button>
                  );
                })}
              </div>

              {selected === 2 && (
                <div className="w-full max-w-[570px] mb-6">
                  <label className="block text-[#2E3137] font-medium mb-2">
                    Senha do álbum
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite uma senha para o álbum"
                    className="w-full px-4 py-3 border border-[#F1F1F4] rounded-md focus:outline-none focus:ring-2 focus:ring-[#2686EA]"
                    required
                  />
                  <p className="text-sm text-[#6C757D] mt-2">
                    Esta senha será necessária para acessar o álbum.
                  </p>
                </div>
              )}

              <div className="flex justify-end mt-4">
                <button
                  onClick={handleNextStep}
                  className="font-medium text-white bg-[#2686EA] px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#0C60B8] cursor-pointer"
                >
                  Próxima Etapa
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </>
  );
}

export default PrivacyAlbum;
