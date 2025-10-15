/* eslint-disable no-unused-vars */
import HeaderPainelPhotographer from "../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import {
  FiChevronRight,
  FiChevronLeft,
  FiTrash2,
  FiEdit,
  FiShare2,
  FiEye,
  FiCopy,
} from "react-icons/fi";
import { useEffect, useState } from "react";
import { fetchDados, deleteDados } from "../../../utils/service/http";
import { useNavigate } from "react-router-dom";

function MyAlbum() {
  const [currentPage, setCurrentPage] = useState(1);
  const [albums, setAlbums] = useState([]);
  const albumsPerPage = 4;
  const photographerId = localStorage.getItem("photographerId");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showAcceptModal, setShowAcceptModal] = useState(false);

  const password = "senha123";
  const baseURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAlbum = async () => {
      if (!photographerId) {
        navigate("/entrar");
        return;
      }
      try {
        const response = await fetchDados(
          `/album/get-albums/photographer/${photographerId}`
        );
        setAlbums(response.albums || []);
      } catch (error) {
        console.error("Erro ao buscar álbum:", error);
      }
    };
    fetchAlbum();
  }, [photographerId, navigate]);

  const totalPages = Math.ceil(albums.length / albumsPerPage) || 1;
  const pageSafe = Math.min(currentPage, totalPages);
  const indexOfLastAlbum = pageSafe * albumsPerPage;
  const indexOfFirstAlbum = indexOfLastAlbum - albumsPerPage;
  const currentAlbums = albums.slice(indexOfFirstAlbum, indexOfLastAlbum);

  const renderStatus = (status) => {
    const statusComponents = {
      1: (
        <p className="text-sm font-medium text-[#008CFF] py-1.5 px-2.5 rounded-md border border-[#008CFF80] bg-[#008CFF1A] w-max">
          Público
        </p>
      ),
      2: (
        <div className="flex items-center flex-col md:flex-row gap-2">
          <p className="text-sm font-medium text-[#FF9D00] py-1.5 px-2.5 rounded-md border border-[#FF9D0080] bg-[#FF9D001A] w-max">
            Privado
          </p>

          {showPassword ? (
            <div className="flex items-center gap-2 bg-gray-100 rounded-md px-2 py-1">
              <span className="text-sm font-mono">{password}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(password);
                  alert("Senha copiada!");
                }}
                className="text-xs text-[#FF9D00] hover:text-[#FF9D00]/80 transition-colors cursor-pointer"
                title="Copiar senha"
              >
                <FiCopy size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowPassword(true)}
              className="text-xs text-[#FF9D00] hover:text-[#FF9D00]/80 transition-colors flex items-center gap-1 cursor-pointer"
              title="Ver senha"
            >
              <FiEye size={14} />
              <span className="hidden md:inline">Ver Senha</span>
            </button>
          )}
        </div>
      ),
      3: (
        <p className="text-sm font-medium text-[#999999] py-1.5 px-2.5 rounded-md border border-[#99999980] bg-[#9999991A] w-max">
          Não listado
        </p>
      ),
    };
    return statusComponents[status] || null;
  };

  const askDelete = (album) => {
    if (album.is_shared) return;
    setErrorMsg("");
    setConfirmDelete({ id: album.id, title: album.title });
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      setIsDeleting(true);
      setErrorMsg("");
      await deleteDados(`/album/${confirmDelete.id}`);
      setAlbums((prev) => {
        const next = prev.filter((a) => a.id !== confirmDelete.id);
        const newTotalPages = Math.ceil(next.length / albumsPerPage) || 1;
        if (currentPage > newTotalPages) {
          setCurrentPage(newTotalPages);
        }
        return next;
      });
      setConfirmDelete(null);
      alert("Álbum excluído com sucesso.");
    } catch (err) {
      const friendly =
        err?.response?.data?.message ||
        err?.message ||
        "Não foi possível excluir o álbum.";
      setErrorMsg(friendly);
      console.error("Erro ao excluir:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAcceptInvite = () => {
    setShowAcceptModal(true);
    navigate("/");
  };

  const confirmAcceptInvite = () => {
    setShowAcceptModal(false);
    navigate("/");
  };

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="container mx-auto px-6 mb-16 mt-[120px] md:mt-[170px]">
        <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Meus Álbuns
          </p>
        </div>

        <div className="shadow-md border border-[#F1F1F4] rounded-md">
          <div className="py-4 px-6 flex justify-end">
            <a
              href="/criar-album/informacoes"
              className="bg-[#2686EA] text-white px-4 py-2.5 rounded-sm transition duration-300 hover:bg-[#0C60B8] cursor-pointer"
            >
              Criar novo álbum
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-[#FAFAFA]">
                <tr className="grid grid-cols-[minmax(200px,2fr)_minmax(150px,1fr)_minmax(90px,1fr)_minmax(90px,1fr)_minmax(230px,2fr)_minmax(120px,1fr)]">
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Álbum
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Status
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Venda
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Total
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Ações
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Compartilhar
                  </th>
                </tr>
              </thead>

              <tbody>
                {currentAlbums.map((album) => (
                  <tr
                    key={album.id}
                    className="grid grid-cols-[minmax(200px,2fr)_minmax(150px,1fr)_minmax(90px,1fr)_minmax(90px,1fr)_minmax(230px,2fr)_minmax(120px,1fr)]"
                  >
                    <td className="px-6 py-2.5 flex items-center gap-3 border border-[#F1F1F4]">
                      <img
                        src={`${baseURL}/docs/images/albums/cover/${album.cover}`}
                        alt="Imagem da foto"
                        className="rounded-md w-[60px] h-[60px] object-cover"
                      />
                      <div className="min-w-0">
                        <span className="text-sm text-[#69696b]">
                          João da Silva
                        </span>
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="text-[#333] font-medium truncate">
                            {album.title}
                          </span>
                          {album.is_shared && (
                            <span className="text-xs text-[#2686EA] bg-[#E6F1FB] border border-[#2686EA66] px-2 py-0.5 rounded-full font-medium">
                              Convidado
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#808288] truncate">
                          {album.city}, {album.uf}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-2.5 flex items-center pl-6 gap-1.5 border border-[#F1F1F4]">
                      {renderStatus(album.status)}
                    </td>

                    <td className="text-[#41454E] px-6 py-2.5 flex items-center border border-[#F1F1F4]">
                      {album.sales}
                    </td>

                    <td className="text-[#41454E] px-6 py-2.5 flex items-center border border-[#F1F1F4]">
                      {album.total}
                    </td>

                    <td className="px-6 py-2.5 flex items-center justify-center md:justify-start gap-2 border border-[#F1F1F4]">
                      {album.is_shared ? (
                        <>
                          <button
                            onClick={handleAcceptInvite}
                            className="text-sm text-white bg-[#2686EA] py-3 px-4 md:py-1.5 cursor-pointer rounded-sm hover:bg-[#0C60B8] transition duration-300 flex items-center gap-1"
                          >
                            <FiEdit className="md:hidden text-xl" />
                            <span className="hidden md:inline">
                              Aceitar Convite
                            </span>
                          </button>
                          <button className="text-sm text-white bg-[#E53935] py-3 px-4 md:py-1.5 cursor-pointer rounded-sm hover:bg-[#C62828] transition duration-300 flex items-center gap-1">
                            <FiTrash2 className="md:hidden text-xl" />
                            <span className="hidden md:inline">
                              Não aceitar
                            </span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              navigate(`/editar-album/informacoes/${album.id}`);
                            }}
                            className="text-sm text-white bg-[#2686EA] py-3 px-4 md:py-1.5 cursor-pointer rounded-sm hover:bg-[#0C60B8] transition duration-300 flex items-center gap-1"
                          >
                            <FiEdit className="md:hidden text-xl" />
                            <span className="hidden md:inline">
                              Editar Álbum
                            </span>
                          </button>
                          <button
                            onClick={() => askDelete(album)}
                            className="text-sm text-white bg-[#E53935] py-3 px-4 md:py-1.5 cursor-pointer rounded-sm hover:bg-[#C62828] transition duration-300 flex items-center gap-1"
                            title="Excluir álbum"
                          >
                            <FiTrash2 className="md:hidden text-xl" />
                            <span className="hidden md:inline">Excluir</span>
                          </button>
                        </>
                      )}
                    </td>

                    <td className="px-6 py-2.5 flex items-center justify-center md:justify-start border border-[#F1F1F4]">
                      <button
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/album/${album.id}`;
                          navigator.clipboard.writeText(shareUrl);
                          alert(
                            "Link do álbum copiado para a área de transferência!"
                          );
                        }}
                        className="text-sm text-white bg-[#00B894] py-3 px-4 md:py-1.5 rounded-sm hover:bg-[#019874] transition duration-300 flex items-center gap-1 cursor-pointer"
                      >
                        <FiShare2 className="md:hidden text-xl" />
                        <span className="hidden md:inline">Compartilhar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 mb-4 px-6 flex items-center justify-between">
            <p className="text-sm text-[#69696b]">
              Exibindo página {pageSafe} de {totalPages} • {albums.length}{" "}
              álbuns ao todo
            </p>
            <div className="flex gap-1.5">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={pageSafe === 1}
                className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
              >
                <FiChevronLeft />
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={pageSafe === totalPages}
                className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>

        {confirmDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="bg-white rounded-md shadow-lg w-full max-w-md p-6">
              <h3 className="text-lg font-semibold text-[#2E3137] mb-2">
                Confirmar exclusão
              </h3>
              <p className="text-sm text-[#61636B] mb-4">
                Tem certeza que deseja excluir o álbum{" "}
                <span className="font-medium">“{confirmDelete.title}”</span>?
                <br />
                Essa ação não pode ser desfeita.
              </p>

              {errorMsg && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-3">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setConfirmDelete(null)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-md bg-[#ECECED] hover:bg-[#E0E0E0] transition disabled:opacity-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-md bg-[#E53935] text-white hover:bg-[#C62828] transition disabled:opacity-50 cursor-pointer"
                >
                  {isDeleting ? "Excluindo..." : "Excluir"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showAcceptModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="bg-white rounded-md shadow-lg w-full max-w-md p-6">
              <h3 className="text-lg font-semibold text-[#2E3137] mb-2">
                Aceitar Convite
              </h3>
              <p className="text-sm text-[#61636B] mb-4">
                Tem certeza que deseja aceitar o convite para este álbum?
              </p>

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowAcceptModal(false)}
                  className="px-4 py-2 rounded-md bg-[#ECECED] hover:bg-[#E0E0E0] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmAcceptInvite}
                  className="px-4 py-2 rounded-md bg-[#2686EA] text-white hover:bg-[#0C60B8] transition cursor-pointer"
                >
                  Aceitar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default MyAlbum;