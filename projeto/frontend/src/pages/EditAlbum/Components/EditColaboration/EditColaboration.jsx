/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { fetchDados, postDados } from "../../../../utils/service/http";
import { toast, ToastContainer } from "react-toastify";
import Input from "../../../../components/Inputs/Input/Input";
import HeaderPainelPhotographer from "../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import EditMenuNavigationAlbum from "../EditMenuNavigationAlbum/EditMenuNavigationAlbum";
import useAlbumAccessGuard from "../../../../utils/useAlbumAccessGuard";
import { useParams } from "react-router-dom";
import userDefault from "../../../../assets/userDefault.png";
import {
  FaImage,
  FaMoneyBillWave,
  FaTrashAlt,
  FaChevronDown,
} from "react-icons/fa";

function EditColaboration() {
  const [email, setEmail] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [collaborators, setCollaborators] = useState([]);
  const { id } = useParams();
  const albumId = id;
  const { isOwner, isGuest, loading } = useAlbumAccessGuard(id);

  const baseURL = import.meta.env.VITE_BASE_URL;

  const getAvatarUrl = (avatar) => {
    if (!avatar) return userDefault;
    if (avatar.startsWith('http')) return avatar; // caso já venha com URL completa
    return `${baseURL}/docs/images/user/perfil/${avatar}`; // sem /api
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await postDados("album/send-collaboration", {
        email,
        photoable_id: albumId,
        photoable_type: "App\\Models\\Album",
      });

      // Adiciona o colaborador à lista local
      const newCollaborator = {
        id: Date.now(), // ID temporário
        name: "Novo Colaborador", // Nome padrão
        email: email,
        photosSent: 0,
        earnings: 0,
        photosSold: 0,
        status: "pending", // Status inicial
      };

      setCollaborators((prev) => [...prev, newCollaborator]);
      toast.success(res.message || "Convite enviado com sucesso!");
      setEmail("");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Erro ao enviar convite");
    }
  };

  useEffect(() => {
    const carregarColaboradores = async () => {
      try {
        const res = await fetchDados(`/album/${albumId}/collaborators`);
        if (res?.success) {
          setCollaborators(res.collaborators ?? []);
        }
      } catch (e) {
        console.error(e);
        toast.error("Não foi possível carregar os colaboradores.");
      }
    };
    if (albumId) carregarColaboradores();
  }, [albumId]);

  const handleFinalizar = () => {
    const keysToRemove = [
      "albumId",
      "albumInfoForm",
      "albumPrices",
      "albumPrivacy",
      "albumProgress",
      "albumRootPhotos",
      "albumFolderPhotos",
    ];

    keysToRemove.forEach((key) => localStorage.removeItem(key));

    toast.success("Álbum finalizado");
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (userToDelete) {
      setCollaborators((prev) =>
        prev.filter((collab) => collab.id !== userToDelete.id)
      );
      toast.success("Colaborador removido com sucesso!");
    }
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const handleStatusChange = (collaboratorId, newStatus) => {
    setCollaborators((prev) =>
      prev.map((collab) =>
        collab.id === collaboratorId ? { ...collab, status: newStatus } : collab
      )
    );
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
          <div>
            <div className="border rounded-md border-[#F1F1F4] shadow-md h-max">
              <div className="border-b border-b-[#F1F1F4] ">
                <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                  Colaboradores
                </p>
              </div>
              <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg px-4 py-6"
              >
                <Input
                  label="Indique quem irá colaborar com o álbum"
                  type="email"
                  placeholder="Digite o e-mail"
                  htmlFor="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <div className="flex flex-col lg:flex-row items-center mt-4 gap-4">
                  <button
                    type="submit"
                    className="w-full bg-[#2686EA] text-white px-6 py-2.5 rounded-md font-medium hover:bg-[#1671d4] transition cursor-pointer"
                  >
                    Adicionar colaborador
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalizar}
                    className="bg-[#28a745] w-full text-white px-6 py-2.5 rounded-md font-medium hover:bg-[#218838] transition cursor-pointer"
                  >
                    Finalizar Álbum
                  </button>
                </div>
              </form>
            </div>

            <div className="border rounded-md border-[#F1F1F4] shadow-md h-max mt-8">
              <div className="border-b border-b-[#F1F1F4] ">
                <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                  Colaboradores Adicionados
                </p>
              </div>

              {collaborators.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-[#676A71] text-sm">
                    Nenhum colaborador adicionado ainda
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#F1F1F4]">
                  {collaborators.map((collaborator) => (
                    <div key={collaborator.id} className="px-4 py-6">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
                        <div className="flex items-center gap-4">
                          <div>
                            <img
                              src={getAvatarUrl(collaborator.avatar)}
                              onError={(e) => { e.currentTarget.src = userDefault; }}
                              alt={`Avatar de ${collaborator.name}`}
                              className="w-16 h-16 rounded-full aspect-square object-cover"
                            />

                          </div>

                          <div className="space-y-1">
                            <p className="text-[#676A71] text-sm font-semibold">
                              {collaborator.name}
                            </p>
                            <p className="text-[#676A71] text-xs font-semibold">
                              {collaborator.email}
                            </p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                              <p className="text-[#676A71] text-sm font-semibold flex items-center gap-1.5">
                                <FaImage className="text-[#2686EA]" />
                                <span>
                                  {collaborator.photosSent} fotos enviadas
                                </span>
                              </p>
                              <p className="text-[#676A71] text-sm font-semibold flex items-center gap-1.5">
                                <FaMoneyBillWave className="text-green-500" />
                                <span>
                                  R$ {collaborator.earnings.toFixed(2)}
                                </span>
                              </p>
                              <p className="text-[#676A71] text-xs">
                                ({collaborator.photosSold} fotos vendidas)
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 lg:gap-6 flex-wrap">
                          <div className="relative">
                            <select
                              value={collaborator.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  collaborator.id,
                                  e.target.value
                                )
                              }
                              className="cursor-pointer appearance-none bg-white border border-[#E5E7EB] rounded-lg px-4 py-2 pr-8 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#2686EA] focus:border-transparent transition-all"
                            >
                              <option value="pending">Pendente</option>
                              <option value="confirmed">Confirmado</option>
                              <option value="removed">Removido</option>
                            </select>
                            <FaChevronDown
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[#6B7280] pointer-events-none"
                              size={12}
                            />
                          </div>
                          <button
                            onClick={() => handleDeleteClick(collaborator)}
                            className="cursor-pointer flex items-center gap-2 text-sm text-[#DC2626] hover:text-[#B91C1C] transition-colors px-3 py-2 rounded-md hover:bg-red-50"
                          >
                            <FaTrashAlt />
                            <span>Remover</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

        {showDeleteModal && (
          <div className="fixed inset-0 bg-[#0000007a] flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <FaTrashAlt className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Remover Colaborador
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  Tem certeza que deseja remover{" "}
                  <strong>{userToDelete?.name}</strong> ({userToDelete?.email})
                  como colaborador deste álbum?
                </p>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={cancelDelete}
                    className="cursor-pointer px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="cursor-pointer px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Sim, Remover
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default EditColaboration;
