/* eslint-disable no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import HeaderPainelPhotographer from "../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { GrGallery } from "react-icons/gr";
import { IoClose } from "react-icons/io5";
import { FaCircleCheck } from "react-icons/fa6";
import { deleteDados, fetchDados, postDados, postDadosComArquivo } from "../../../../utils/service/http";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaLock } from "react-icons/fa6";
import EditMenuNavigationAlbum from "../EditMenuNavigationAlbum/EditMenuNavigationAlbum";
import useAlbumAccessGuard from "../../../../utils/useAlbumAccessGuard";

function EditAddPhotoAlbum() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [backendPhotos, setBackendPhotos] = useState([]);

  const [folderName, setFolderName] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingFolder, setLoadingFolder] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const albumId = id;
  const photographerId = (localStorage.getItem("photographerId") ?? "1").toString();
  const [albumOwnerId, setAlbumOwnerId] = useState(null);
  const isOwnerAlbum = photographerId === albumOwnerId;

  const { isOwner, isGuest, loading: accessLoading } = useAlbumAccessGuard(id);

  const handleCreateFolder = async () => {
    if (loadingFolder) return;

    if (!folderName.trim()) {
      toast.error("Informe um nome para a pasta");
      return;
    }

    setLoadingFolder(true);

    try {
      const payload = {
        name: folderName,
        folderable_id: albumId,  
        folderable_type: "App\\Models\\Album",
        photographer_id: photographerId,
      };

      const res = await postDados("folder/create", payload, true);

      if (res?.name) {
        toast.success("Pasta criada com sucesso!");
        setIsModalOpen(false);
        setFolderName("");
        await loadFolders(); // recarrega lista
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro ao criar pasta");
    } finally {
      setLoadingFolder(false);
    }
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("albumRootPhotos"));
    if (saved && Array.isArray(saved)) {
      setSelectedFiles(saved);
    }
  }, []);

  const updateStorage = (files) => {
    setSelectedFiles(files);
    localStorage.setItem("albumRootPhotos", JSON.stringify(files));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files).slice(0, 10);
    let currentFiles = [...selectedFiles];

    for (const file of files) {
      const tempPreview = URL.createObjectURL(file);

      const tempImage = {
        name: file.name,
        src: tempPreview,
        previewId: tempPreview,
        id: null, 
        isUploading: true,
        status: "Enviando...",
        isNew: true
      };

      currentFiles.push(tempImage);
      setSelectedFiles([...currentFiles]);
      localStorage.setItem("albumRootPhotos", JSON.stringify(currentFiles));

      const formData = new FormData();
      formData.append("img", file);
      formData.append("photographer_id", photographerId);
      formData.append("photoable_id", albumId);
      formData.append("photoable_type", "App\\Models\\Album");
      formData.append("titles", "");
      formData.append("descriptions", "");
      formData.append("prices", "");
      formData.append("folder_id", "");

      try {
        const response = await postDadosComArquivo("photos/upload-photo", formData);

        if (response?.success && response?.photo?.file_path) {
          const uploadedPreview = response.photo.preview_url;
          currentFiles = currentFiles.map((f) =>
            f.previewId === tempPreview
              ? {
                  ...f,
                  id: response.photo.id,
                  file_path: response.photo.file_path,  
                  imgId: uploadedPreview, 
                  isUploading: false,
                  status: "Enviado",
                  isNew: true
                }
              : f
          );

          setSelectedFiles(currentFiles);
          localStorage.setItem("albumRootPhotos", JSON.stringify(currentFiles));
        } else {
          console.error(`Erro no upload de ${file.name}:`, response?.message || "Resposta inválida");
          alert(`Erro ao enviar "${file.name}"`);
        }
      } catch (error) {
        console.error(`Erro técnico ao enviar ${file.name}:`, error);
        alert(`Erro técnico ao enviar "${file.name}"`);
      }
    }
  };

  const loadFolders = async () => {
    try {
      const res = await fetchDados(`folder/all/album-by-photographer/${albumId}`);
      if (res?.success) {
        const ownerId = res.album.owner_photographer_id?.toString();
        setAlbumOwnerId(ownerId);
        // **mostra TODAS as pastas** (dono e convidados veem tudo)
        setFolders(res.folders || []);
      }
    } catch (err) {
      console.error("Erro ao buscar pastas:", err);
    }
  };

  useEffect(() => {
    if (albumId) loadFolders();
    const saved = JSON.parse(localStorage.getItem("albumRootPhotos"));
    if (saved && Array.isArray(saved)) setSelectedFiles(saved);
  }, [albumId]);

  useEffect(() => {
    const loadAlbumPhotos = async () => {
      try {
        const response = await fetchDados(`/album/get/one-album-photographer/${albumId}`, true);
        if (response?.success && response.album?.photos) {
          const existing = response.album.photos.map((photo) => ({
            ...photo,
            isNew: false,
            src: photo.preview_url,
            status: "Enviado"
          }));
          setBackendPhotos(existing);
        }
      } catch (error) {
        console.error("Erro ao carregar fotos do álbum:", error);
      }
    };

    if (albumId) {
      loadAlbumPhotos();
    }
  }, [albumId]);

  const handleRemoveImage = async (photo, allIndex) => {
    try {
      if (photo.isNew) {
        if (photo.id) {
          try {
            await deleteDados(`photos/delete/${photo.id}`);
          } catch (e) {
            console.warn("Falha ao apagar temp no servidor:", e);
          }
        }

        const idxNew = allIndex - backendPhotos.length;
        if (idxNew >= 0) {
          const updated = selectedFiles.filter((_, i) => i !== idxNew);
          updateStorage(updated);
        }
        toast.success("Foto removida (rascunho).");

      } else {
        if (!photo.id) {
          toast.error("Foto existente sem ID.");
          return;
        }
        await deleteDados(`photos/delete/${photo.id}`);
        setBackendPhotos((prev) => prev.filter((p) => p.id !== photo.id));
        toast.success("Foto removida do álbum.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro ao remover foto.");
    }
  };


  const handleClearAll = () => {
    // Limpar apenas as fotos novas
    updateStorage([]);
  };
  
  const handleAdicionarFotos = async () => {
    setLoading(true); 
    const fotos = JSON.parse(localStorage.getItem("albumRootPhotos")) || [];

    // Filtrar apenas fotos que foram enviadas com sucesso
    const fotosParaEnviar = fotos.filter(f => f.id && !f.isUploading);

    if (fotosParaEnviar.length === 0) {
      toast.error("Nenhuma foto para adicionar");
      setLoading(false);
      return;
    }

    const payload = {
      srcs: fotosParaEnviar.map((f) => f.imgId || f.src),  
      photographer_id: photographerId,
      photoable_id: albumId,  
      photoable_type: "App\\Models\\Album",
      titles: fotosParaEnviar.map(() => null),
      descriptions: fotosParaEnviar.map(() => null),
      prices: fotosParaEnviar.map(() => null),
      folder_ids: fotosParaEnviar.map(() => null),
    };

    try {
      const res = await postDados("photos/add", payload, true);
      
      if(res.success) {
        toast.success("Fotos adicionadas com sucesso!");
        localStorage.removeItem('albumRootPhotos');
        setSelectedFiles([]);
        setTimeout(() => {
          navigate(`/editar-album/colaboracao/${id}`);
        }, 1500);
      }

    } catch (err) {
      console.error(err);
      toast.error("Erro ao adicionar fotos.");
    } finally {
      setLoading(false); 
    }
  };

  if (accessLoading) return null;

  if (!isOwner && !isGuest) {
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

  // Combinar fotos existentes e novas para exibição
  const allPhotos = [...backendPhotos, ...selectedFiles];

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
            <div className="border-b border-b-[#F1F1F4] flex items-center py-5 px-4 md:py-6 justify-between">
              <p className="text-[#2E3137] font-semibold md:text-lg">
                Adicionar fotos
              </p>
              {!isOwnerAlbum && (
                <div className="flex items-center gap-2 text-sm text-red-600 mt-2">
                  <FaLock />
                  <span>Você só pode enviar fotos na sua própria pasta.</span>
                </div>
              )}

              <button
                onClick={() => isOwnerAlbum && setIsModalOpen(true)}
                className={`font-medium border px-4 py-2.5 rounded-md transition ${
                  isOwnerAlbum
                    ? "text-[#2686EA] border-[#2686EA] hover:bg-[#c9e3ff] cursor-pointer"
                    : "text-gray-400 border-gray-300 cursor-not-allowed"
                }`}
              >
                Criar pasta
              </button>
            </div>

            <div className="px-4 mt-4 pb-4 space-y-6">
              {folders.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {folders.map((folder) => {
                    const isFolderOwner =
                      folder?.photographer_id?.toString() === photographerId;

                    // Dono do álbum: pode acessar qualquer pasta
                    if (isOwnerAlbum) {
                      return (
                        <Link
                          key={folder.id}
                          to={`/editar-album/fotos/adicionar-fotos/${folder.id}/${albumId}`}
                          className="border border-[#ECECED] rounded-md py-4 pl-4 pr-20 flex items-center gap-4 transition duration-300 hover:border-[#2686EA] hover:bg-[#2685ea17]">
                          <GrGallery className="text-[#41454E] text-xl" />
                          <div>
                            <p className="font-medium text-[#3B3F47]">{folder.name ?? "Pasta sem nome"}</p>
                            <p className="text-[#808288] text-sm">{folder.photos_count ?? 0} fotos</p>
                          </div>
                        </Link>
                      );
                    }

                    // Convidado: só acessa a própria pasta; demais ficam bloqueadas
                    if (isFolderOwner) {
                      return (
                        <Link
                          key={folder.id}
                          to={`/editar-album/fotos/adicionar-fotos/${folder.id}/${albumId}`}
                          className="border border-[#ECECED] rounded-md py-4 pl-4 pr-20 flex items-center gap-4 transition duration-300 hover:border-[#2686EA] hover:bg-[#2685ea17]">
                          <GrGallery className="text-[#41454E] text-xl" />
                          <div>
                            <p className="font-medium text-[#3B3F47]">{folder.name ?? "Pasta sem nome"}</p>
                            <p className="text-[#808288] text-sm">{folder.photos_count ?? 0} fotos</p>
                          </div>
                        </Link>
                      );
                    }

                    return (
                      <div
                        key={folder.id}
                        className="border border-[#ECECED] rounded-md py-4 pl-4 pr-20 flex items-center gap-4 text-gray-400 cursor-not-allowed select-none"
                        title="Você não pode acessar esta pasta">
                        <GrGallery className="text-gray-400 text-xl" />
                        <div>
                          <p className="font-medium">{folder.name ?? "Pasta sem nome"}</p>
                          <p className="text-sm">{folder.photos_count ?? 0} fotos</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {isOwnerAlbum && (
                <div className="flex items-center gap-4 flex-wrap">
                  <input
                    type="file"
                    id="upload-root"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      if (!isOwnerAlbum) {
                        toast.error("Você só pode enviar fotos na sua própria pasta");
                        return;
                      }
                      handleFileUpload(e);
                    }}
                    className="hidden"
                  />
                  <label
                    htmlFor="upload-root"
                    className={`inline-block font-medium px-4 py-2.5 rounded-md transition duration-300 ${
                      isOwnerAlbum
                        ? "bg-[#56B55D] text-white hover:bg-[#56b55cd8] cursor-pointer"
                        : "bg-gray-300 text-gray-600 cursor-not-allowed"
                    }`}
                  >
                    Upload de fotos (máx. 10)
                  </label>  
                  {selectedFiles.length > 0 && (
                    <button
                      onClick={handleClearAll}
                      className="font-medium border border-[#D33232] text-[#D33232] px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#d3323212] cursor-pointer"
                    >
                      Limpar todas
                    </button>
                  )}
                </div>
              )}

              {allPhotos.length > 0 && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {allPhotos.map((photo, index) => (
                      <div key={photo.id || index} className="relative flex flex-col items-center">
                        <img
                          src={photo.preview_url || photo.src}
                          alt={`preview-${index}`}
                          className="w-full h-[110px] object-cover rounded-md border border-gray-200"
                        />
                        <button
                           onClick={() => handleRemoveImage(photo, index)}
                          className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white text-sm hover:bg-red-600 transition"
                          title="Remover imagem"
                        >
                          <IoClose />
                        </button>
                      </div>
                    ))}
                  </div>

                  {selectedFiles.length > 0 && isOwnerAlbum && (
                    <div className="flex justify-end">
                      <button
                        onClick={handleAdicionarFotos}
                        disabled={loading || selectedFiles.some((file) => file.isUploading)}
                        className={`mt-4 px-6 py-2.5 rounded-md font-medium transition ${
                          loading || selectedFiles.some((file) => file.isUploading)
                            ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                            : "bg-[#2686EA] text-white hover:bg-[#1671d4] cursor-pointer"
                        }`}
                      >
                        {loading ? "Enviando..." : "Adicionar Fotos"}
                      </button>
                    </div>
                  )}
                </>
              )}

            </div>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setIsModalOpen(false)}
          ></div>

          <div className="fixed top-1/2 left-1/2 z-50 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-xl shadow-lg w-[90%] max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-[#2E3137]">
                Nova pasta
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer"
              >
                <IoClose className="text-2xl text-gray-600 hover:text-gray-800 transition" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-[#2E3137] font-medium">Nome da pasta</span>
                <input
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="Digite o nome da pasta"
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </label>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-gray-300 text-[#2E3137] hover:bg-gray-100 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateFolder}
                  disabled={loadingFolder}
                  className={`px-4 py-2 rounded-md text-white transition ${
                    loadingFolder
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#2686EA] hover:bg-[#1671d4] cursor-pointer"
                  }`}
                >
                  {loadingFolder ? "Criando..." : "Criar"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </>
  );
}

export default EditAddPhotoAlbum;