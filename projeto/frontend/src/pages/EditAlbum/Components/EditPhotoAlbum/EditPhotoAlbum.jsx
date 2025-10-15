/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { FaArrowLeft, FaCircleCheck } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import EditMenuNavigationAlbum from "../EditMenuNavigationAlbum/EditMenuNavigationAlbum";
import HeaderPainelPhotographer from "../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { deleteDados, fetchDados, postDados, postDadosComArquivo } from "../../../../utils/service/http";
import useFolderAlbumAccessGuard from "../../../../utils/useFolderAlbumAccessGuard";

function EditPhotoAlbum() {
  const [loading, setLoading] = useState(false);
  const [deletandoPasta, setDeletandoPasta] = useState(false);

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [backendPhotos, setBackendPhotos] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const photographerId = localStorage.getItem('photographerId') ?? 2;
  const { id, albumId } = useParams();
  const navigate = useNavigate();

  const { isOwner, loading: accessLoading, isOwnerAlbum } = useFolderAlbumAccessGuard(id);

  
  useEffect(() => {
    async function fetchFolderData() {
      try {
        const response = await fetchDados(`/folder/get-one/${id}/${photographerId}`, true);
        
         if (response.success) {
          // setUploadedFiles(response.folder.photos);
          // setSelectedFiles(response.folder.photos);
        }

      } catch (error) {
        toast.error(error.response.data.message);
        
    
      }
    }

    fetchFolderData();
  }, [id]);

  

  const updateStorage = (files) => {
    setUploadedFiles(files);
    localStorage.setItem("albumFolderPhotos", JSON.stringify(files));
  };

   useEffect(() => {
      const loadAlbumPhotos = async () => {
        try {
          const response = await fetchDados(`/album/get/one-album-photographer/${albumId}`, true);
          if (response?.success && response.album?.photos) {
            setBackendPhotos(response.album.folders);
          }
        } catch (error) {
          console.error("Erro ao carregar fotos do álbum:", error);
        }
      };
  
      if (albumId) {
        loadAlbumPhotos();
      }
    }, [albumId]);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files).slice(0, 10);
    let currentFiles = [...uploadedFiles];

    for (const file of files) {
      const tempPreview = URL.createObjectURL(file);

      const tempImage = {
        name: file.name,
        src: tempPreview, 
        previewId: tempPreview,
        id: null,
        isUploading: true,
        status: "Enviando..."
      };

      currentFiles.push(tempImage);
      setUploadedFiles([...currentFiles]);
      localStorage.setItem("albumFolderPhotos", JSON.stringify(currentFiles));

      const formData = new FormData();
      formData.append("img", file);
      formData.append("photographer_id", photographerId);
      formData.append("photoable_id", albumId);
      formData.append("photoable_type", "App\\Models\\Album");
      formData.append("titles", "");
      formData.append("descriptions", "");
      formData.append("prices", "");
      formData.append("folder_id", id);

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
                  src: tempPreview, 
                  serverUrl: uploadedPreview, 
                  folder_id: id,
                  isUploading: false,
                  status: "Enviado"
                }
              : f
          );

          setUploadedFiles([...currentFiles]);
          localStorage.setItem("albumFolderPhotos", JSON.stringify(currentFiles));
        } else {
          toast.error(`Erro ao enviar ${file.name}`);
        }
      } catch (error) {
        toast.error(`Erro técnico ao enviar ${file.name}`);
        console.error(error);
      }
    }
  };

  const handleAdicionarFotos = async () => {
    setLoading(true); 
    const fotos = JSON.parse(localStorage.getItem("albumFolderPhotos")) || [];

    const payload = {
      srcs: fotos.map((f) => f.imgId), 
      photographer_id: photographerId,
      photoable_id: albumId,  
      photoable_type: "App\\Models\\Album",
      titles: fotos.map(() => null),
      descriptions: fotos.map(() => null),
      prices: fotos.map(() => null),
      folder_ids: fotos.map(() => id),
    };


    try {
      const res = await postDados("photos/add", payload, true);
      
      if(res.success) {
        toast.success("Fotos adicionadas com sucesso!");
        setTimeout(() => {
          localStorage.setItem("albumProgress", "5");
          navigate(`/editar-album/fotos/${albumId}`);
        }, 2000); 
      }
      
    } catch (err) {
      console.error(err);
      toast.error("Erro ao adicionar fotos.");
    } finally {
      setLoading(false); 
    }
  };

  const handleDelete = (index) => {
    const updated = uploadedFiles.filter((_, i) => i !== index);
    updateStorage(updated);
  };

  const handleDeleteFolder = async () => {
    setDeletandoPasta(true);
    try {
      const res = await deleteDados(`/folder/delete/${id}`);
      if (res?.message?.includes("Pasta deletada")) {
        toast.success("Pasta excluída com sucesso!");
        localStorage.removeItem("albumFolderPhotos");

        setTimeout(() => {
          navigate("/criar-album/fotos"); 
        }, 2000);
      } else {
        toast.error("Erro ao excluir a pasta.");
      }
    } catch (error) {
      console.error("Erro ao excluir pasta:", error);
      toast.error("Erro técnico ao excluir pasta.");
    } finally {
      setDeletandoPasta(false);
    }
  };

  const handleClearAll = () => {
    updateStorage([]);
  };
  


  if (accessLoading) return null;

  if (!isOwner && !isOwnerAlbum) {
    return (
      <main className="container mx-auto px-6 mt-[138px] mb-16">
         <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Editar detalhes do álbum
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <EditMenuNavigationAlbum />
          <div className="border-b border-b-[#F1F1F4] flex items-center py-5 px-4 md:py-6 justify-between flex-col">
            <Link
              to={`/editar-album/fotos/${albumId}`}
              className="text-sm md:text-base relative text-[#2686EA] py-1.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#2686EA] after:transition-all after:duration-300 hover:after:w-full flex items-center gap-1.5"
            >
              <FaArrowLeft />
              <span>Voltar para a pasta raiz</span>
            </Link>
            <p className="text-center mt-10 text-red-600">
              Você não tem permissão para acessar esta página.
            </p>
          </div>
          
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
            <div className="border rounded-md border-[#F1F1F4] shadow-md">
              <div className="border-b border-b-[#F1F1F4] flex items-center py-5 px-4 md:py-6 justify-between">
                <Link
                  to={`/editar-album/fotos/${albumId}`}
                  className="text-sm md:text-base relative text-[#2686EA] py-1.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#2686EA] after:transition-all after:duration-300 hover:after:w-full flex items-center gap-1.5"
                >
                  <FaArrowLeft />
                  <span>Voltar para a pasta raiz</span>
                </Link>
                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="font-medium border bg-[#D33232] text-[#fff] px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#d33232c7] cursor-pointer"
                >
                  Excluir pasta
                </button>
              </div>

              <div className="border-b border-b-[#F1F1F4] flex flex-wrap gap-4 items-center py-5 px-4 md:py-6 justify-between">
                <div className="flex gap-4">
                  <input
                    type="file"
                    id="upload"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="upload"
                    className="font-medium border bg-[#56B55D] text-white px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#56b55cd8] cursor-pointer inline-block"
                  >
                    Upload de fotos
                  </label>

                  {uploadedFiles.length > 0 && (
                    <button
                      onClick={handleClearAll}
                      className="font-medium border border-[#D33232] text-[#D33232] px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#d3323212]"
                    >
                      Limpar todas
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-8 md:gap-5 mb-10 md:mb-20 py-5 px-4 md:py-6">
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="relative flex flex-col items-center"
                  >
                    <img
                      src={file.src}
                      alt={`Preview de ${file.name}`}
                      className="w-full h-[110px] object-cover rounded-md"
                    />
                    <button
                      onClick={() => handleDelete(index)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white text-sm hover:bg-red-600 transition"
                      title="Remover imagem"
                    >
                      <IoClose />
                    </button>
                  </div>
                ))}
              </div>
            </div>
              <div className="flex justify-end">
                <button  onClick={handleAdicionarFotos} disabled={loading}
                  className={`mt-4 text-white px-6 py-2.5 rounded-md font-medium transition  ${
                    loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#2686EA] hover:bg-[#1671d4] cursor-pointer"
                  }`}
                >
                  {loading ? "Enviando..." : "Adicionar Fotos"}
                </button>
              </div>
            {uploadedFiles.length > 0 && (
              <div className="flex items-start gap-4 mt-8 bg-[#F9F9FA] p-4 rounded-md shadow-sm">
                <FaCircleCheck className="text-2xl text-[#56B55D] mt-1" />
                <div className="flex-1">
                  <p className="text-xl font-medium text-[#2E3137]">
                    Seus arquivos estão a caminho
                  </p>
                  <p className="text-[#2E3137] mb-2">
                    Pode levar alguns minutos para que eles apareçam na sua
                    biblioteca
                  </p>

                  <ul className="space-y-1">
                    {uploadedFiles.map((file, index) => (
                      <li
                        key={index}
                        className="flex justify-between items-center text-sm text-[#2E3137] border-b border-[#E4E4E7] py-1"
                      >
                        <span className="truncate max-w-[220px]">
                          {file.name}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            file.status === "Enviado"
                              ? "text-green-600"
                              : "text-yellow-600"
                          }`}
                        >
                          {file.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      </main>

      {isDeleteModalOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setIsDeleteModalOpen(false)}
          ></div>

          <div className="fixed top-1/2 left-1/2 z-50 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-xl shadow-lg w-[90%] max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-[#2E3137]">
                Excluir pasta
              </h2>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="cursor-pointer"
              >
                <IoClose className="text-2xl text-gray-600 hover:text-gray-800 transition" />
              </button>
            </div>

            <p className="text-[#2E3137] mb-6">
              Tem certeza de que deseja excluir esta pasta? Esta ação não poderá
              ser desfeita.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded-md border border-gray-300 text-[#2E3137] hover:bg-gray-100 transition"
              >
                Cancelar
              </button>
              <button
                onClick={() => { handleDeleteFolder(); }}
                disabled={deletandoPasta}
                className={`px-4 py-2 rounded-md transition text-white ${
                  deletandoPasta
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#D33232] hover:bg-[#b52828] cursor-pointer"
                }`}
              >
                {deletandoPasta ? "Excluindo..." : "Excluir"}
              </button>

            </div>
          </div>
        </>
      )}
    </>
  );
}

export default EditPhotoAlbum;
