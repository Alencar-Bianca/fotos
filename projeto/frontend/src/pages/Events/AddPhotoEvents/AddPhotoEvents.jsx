/* eslint-disable no-unused-vars */
"use client";
import { useState, useEffect } from "react";
import { GrGallery } from "react-icons/gr";
import { IoClose } from "react-icons/io5";
import MenuNavigationEvents from "../MenuNavigationEvents/MenuNavigationEvents";
import { fetchDados, postDados, postDadosComArquivo } from "../../../utils/service/http";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaLock } from "react-icons/fa6";

function AddPhotoEvents() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectCategory, setSelectCategory] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [folderName, setFolderName] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingFolder, setLoadingFolder] = useState(false);

  const navigate = useNavigate();
  const eventId = localStorage.getItem("eventId") ?? 1;
  const photographerId = localStorage.getItem("photographerId") ?? 1;
  const eventOwnerId = localStorage.getItem("eventOwnerId");
  
  const isOwner = photographerId === eventOwnerId;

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
          folderable_id: eventId,  
          folderable_type: "App\\Models\\Event",
          photographer_id: photographerId,
        };

        const res = await postDados("folder/create", payload, true);

      if (res?.name) {
        toast.success("Pasta criada com sucesso!");
        setIsModalOpen(false);
        setFolderName("");

        const updatedFolders = await fetchDados(`folder/all/event-by-photographer/${eventId}`
        );
        if (updatedFolders?.success) {
          setFolders(updatedFolders.folders);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro ao criar pasta");
    } finally {
      setLoadingFolder(false);
    }
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("eventRootPhotos"));
    if (saved && Array.isArray(saved)) {
      setSelectedFiles(saved);
    }
  }, []);

  const updateStorage = (files) => {
    setSelectedFiles(files);
    localStorage.setItem("eventRootPhotos", JSON.stringify(files));
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e) => {
      const files = Array.from(e.target.files).slice(0, 10);
      let currentFiles = [...selectedFiles];
  
      for (const file of files) {
        const tempPreview = URL.createObjectURL(file);
  
        const tempImage = {
          name: file.name,
          src: tempPreview,
          id: null, 
          isUploading: true,
        };
  
        currentFiles.push(tempImage);
        setSelectedFiles([...currentFiles]);
        localStorage.setItem("eventRootPhotos", JSON.stringify(currentFiles));
  
        const formData = new FormData();
        formData.append("img", file);
        formData.append("photographer_id", photographerId);
        formData.append("photoable_id", eventId);
        formData.append("photoable_type", "App\\Models\\Event");
        formData.append("titles", "");
        formData.append("descriptions", "");
        formData.append("prices", "");
        formData.append("folder_id", "");
  
        try {
          const response = await postDadosComArquivo("photos/upload-photo", formData);
  
          if (response?.success && response?.photo?.file_path) {
          const uploadedPreview = response.photo.preview_url;
          currentFiles = currentFiles.map((f) =>
            f.src === tempPreview
              ? {
                  ...f,
                  id: response.photo.id,
                  file_path: response.photo.file_path,  
                  imgId: uploadedPreview, 
                  isUploading: false,
                }
              : f
          );
  
          setSelectedFiles(currentFiles);
          localStorage.setItem("eventRootPhotos", JSON.stringify(currentFiles));
          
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

  useEffect(() => {
    const loadFolders = async () => {
      try {
        const res = await fetchDados(
          `folder/all/event-by-photographer/${eventId}`
        );
        if (res?.success) {
          setFolders(res.folders);
          const todasAsPastas = res.folders;
          
        if (isOwner) {
          setFolders(todasAsPastas);
        } else {
          const minhasPastas = res.folders.filter(folder => folder.photographer_id == photographerId);
          setFolders(minhasPastas);
        }
        }
      } catch (err) {
        console.error("Erro ao buscar pastas:", err);
      }
    };

    if (eventId) {
      loadFolders();
    }
  }, [eventId]);

  const handleRemoveImage = (indexToRemove) => {
    const updated = selectedFiles.filter((_, i) => i !== indexToRemove);
    updateStorage(updated);
  };

  const handleClearAll = () => {
    updateStorage([]);
  };

   const handleAdicionarFotos = async () => {
      setLoading(true); 
      const fotos = JSON.parse(localStorage.getItem("eventRootPhotos")) || [];

      const payload = {
        srcs: fotos.map((f) => f.imgId || f.src),  
        photographer_id: photographerId,
        photoable_id: eventId,  
        photoable_type: "App\\Models\\Event",
        titles: fotos.map(() => null),
        descriptions: fotos.map(() => null),
        prices: fotos.map(() => null),
        folder_ids: fotos.map(() => null),
      };


      try {
        const res = await postDados("photos/add", payload, true);
        
        if(res.success) {
          toast.success("Fotos adicionadas com sucesso!");
          setTimeout(() => {
            localStorage.setItem("eventProgress", "3");
            navigate("/eventos-pendentes");
          }, 2000); 
        }
        
      } catch (err) {
        console.error(err);
        toast.error("Erro ao adicionar fotos.");
      } finally {
        setLoading(false); 
      }
    };

  return (
    <>
      <main className="container mx-auto px-6 mt-[138px] mb-16 md:mb-32">
        <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Adicionar/Detalhes do evento
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <MenuNavigationEvents />
          <div className="border rounded-md border-[#F1F1F4] shadow-md">
            <div className="border-b border-b-[#F1F1F4] flex items-center py-5 px-4 md:py-6 justify-between">
              <p className="text-[#2E3137] font-semibold md:text-lg">
                Adicionar fotos
              </p>
              {!isOwner && (
                <div className="flex items-center gap-2 text-sm text-red-600 mt-2">
                  <FaLock />
                  <span>Você só pode enviar fotos na sua própria pasta.</span>
                </div>
              )}
              <button
                onClick={() => isOwner && setIsModalOpen(true)}
                className={`font-medium border px-4 py-2.5 rounded-md transition ${
                  isOwner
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
                    const isFolderOwner = folder.photographer_id.toString() === eventOwnerId?.toString();
                    
                    if (isOwner && !isFolderOwner) {
                      return (
                        <div
                          key={folder.id}
                          className="border border-[#ECECED] rounded-md py-4 pl-4 pr-20 flex items-center gap-4 text-gray-400 cursor-not-allowed select-none"
                          title="Você não pode acessar esta pasta"
                        >
                          <GrGallery className="text-gray-400 text-xl" />
                          <div>
                            <p className="font-medium">{folder.name ?? "Pasta sem nome"}</p>
                            <p className="text-sm">{folder.photos_count ?? 0} fotos</p>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={folder.id}
                        to={`/criar-evento/fotos/adicionar-fotos/${folder.id}`}
                        className="border border-[#ECECED] rounded-md py-4 pl-4 pr-20 flex items-center gap-4 transition duration-300 hover:border-[#2686EA] hover:bg-[#2685ea17]"
                      >
                        <GrGallery className="text-[#41454E] text-xl" />
                        <div>
                          <p className="font-medium text-[#3B3F47]">{folder.name ?? "Pasta sem nome"}</p>
                          <p className="text-[#808288] text-sm">{folder.photos_count ?? 0} fotos</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}


                {isOwner && (
                  <div className="flex items-center gap-4 flex-wrap">
                    <input
                      type="file"
                      id="upload-root"
                      multiple
                      accept="image/*"
                      onChange={(e) => {
                        if (!isOwner) {
                          toast.error("Você só pode enviar fotos na sua própria pasta");
                          return;
                        } else {
                          handleFileUpload(e);
                        }
                      }}
                      className={`hidden`}
                    />
                    <label
                      htmlFor="upload-root"
                      className={`inline-block font-medium px-4 py-2.5 rounded-md transition duration-300 ${
                        isOwner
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

                {selectedFiles.length > 0 && (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                      {selectedFiles.map((file, index) => (
                        <div key={index} className="relative">
                          <img
                            src={file.src}
                            alt={`preview-${index}`}
                            className="w-full h-[110px] object-cover rounded-md"
                          />
                          {isOwner && (
                            <button
                              onClick={() => handleRemoveImage(index)}
                              className="flex items-center justify-center cursor-pointer absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 text-sm hover:bg-red-600 transition"
                            >
                              <IoClose />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {isOwner && (
                      <div className="flex justify-end">
                        <button
                          onClick={handleAdicionarFotos}
                          disabled={loading}
                          className={`mt-4 px-6 py-2.5 rounded-md font-medium transition ${
                            loading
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
                <span className="text-[#2E3137] font-medium">
                  Nome da pasta
                </span>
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

export default AddPhotoEvents;
