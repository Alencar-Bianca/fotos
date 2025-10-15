import { useEffect, useState } from "react";
import { FaRegCircleCheck } from "react-icons/fa6";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import HeaderPainelPhotographer from "../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import EditMenuNavigationAlbum from "../EditMenuNavigationAlbum/EditMenuNavigationAlbum";
import { fetchDados, postDadosComArquivo } from "../../../../utils/service/http";
import useAlbumAccessGuard from "../../../../utils/useAlbumAccessGuard";

const options = [
  { label: "Público", value: 1 },
  { label: "Privado", value: 2 },
  { label: "Não listado", value: 3 },
];

function EditPrivacyAlbum() {
  const [selected, setSelected] = useState(1);
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { id } = useParams();
  const { isOwner, loading } = useAlbumAccessGuard(id);

  const handleSelect = (value) => {
    setSelected(value);
    if (value !== 2) setPassword("");
  };

  useEffect(() => {
    async function fetchAlbumData() {
      try {
        const response = await fetchDados(`/album/get/one-album-photographer/${id}`, true);

        const album = response.album;

        const loggedPhotographerId = parseInt(localStorage.getItem("photographerId"));
        const ownerId = album.owner_photographer_id;
        const invitedPhotographers = album.photographers?.map((p) => p.id) || [];

        const isOwner = loggedPhotographerId === ownerId;
        const isInvited = invitedPhotographers.includes(loggedPhotographerId);

        if (!isOwner && !isInvited) {
          toast.error("Você não tem permissão para acessar este álbum.");
          return;
        }

        setSelected(parseInt(album.status) || 1);
        if (parseInt(album.status) === 2) {
          setPassword(album.password || "");
        }

        localStorage.setItem("albumId", album.id);

      } catch (error) {
        toast.error(error.response.data.message);
        
    
      }
    }

    fetchAlbumData();
  }, [id]);

  const handleNextStep = async () => {
    if (selected === 2 && !password) {
      toast.error("Por favor, insira uma senha para álbuns privados");
      return;
    }

    const statusData = {
      id: id, 
      status: selected,
      password: selected === 2 ? password : null
    };

    try {
      await postDadosComArquivo("album/create/status", statusData, true);
      toast.success("Privacidade atualizada com sucesso!");
      setTimeout(() => {
        navigate(`/editar-album/precos-descontos/${id}`);
      }, 2000);
    } catch (error) {
      toast.error(error.response.data.message);
    }
    
  };

   if (loading) return null;

  if (!isOwner) {
    return (
      <main className="container mx-auto px-6 mt-[138px] mb-16">
         <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Editar detalhes do álbum
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <EditMenuNavigationAlbum />
          <p className="text-center mt-10 text-red-600">
            Você não tem permissão para acessar esta página.
          </p>
        </div>
      </main>
    
    );
  }

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="container mx-auto px-6 mt-[138px] mb-16">
        <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Editar detalhes do álbum
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <EditMenuNavigationAlbum />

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

export default EditPrivacyAlbum;
