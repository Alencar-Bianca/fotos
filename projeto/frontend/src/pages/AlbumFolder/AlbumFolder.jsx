/* eslint-disable no-unused-vars */
import { IoLocationOutline } from "react-icons/io5";
import { CiCalendar } from "react-icons/ci";
import { FiShoppingCart, FiX } from "react-icons/fi";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { FaCheck } from "react-icons/fa";
import ButtonCart from "../../components/ButtonCart/ButtonCart";
import CartBottomBar from "../../components/CartBottomBar/CartBottomBar";
import { useEffect, useState } from "react";
import { fetchDados, postDados } from "../../utils/service/http";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ImageModal from "../../components/ImageModal/ImageModal";

function AlbumFolder() {
  const { folderId } = useParams();
  const baseURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [folder, setFolder] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [album, setAlbum] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [showCart, setShowCart] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(true);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const openImageModal = (index) => {
    setSelectedImage(index);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setSelectedImage(null);
  };

  useEffect(() => {
    const fetchFolderData = async () => {
      try {
        setLoading(true);
        const response = await fetchDados(`/album/folder/${folderId}`);
        setFolder(response.folder);
        setPhotos(response.photos);
        setAlbum(response.album);
        console.log("response", response);

        if (response?.album?.status == 2) {
          setShowPasswordModal(true);
        } else {
          setShowPasswordModal(false);
        }
      } catch (error) {
        console.error("Erro ao carregar dados da pasta", error);
        toast.error("Erro ao carregar dados da pasta");
      } finally {
        setLoading(false);
      }
    };

    fetchFolderData();
  }, [folderId]);

  const handleAddToCart = async () => {
    if (selectedItems.length === 0) {
      toast.warn("Selecione pelo menos uma foto para adicionar ao carrinho.");
      return;
    }

    try {
      const promises = selectedItems.map(
        async ({ photo_id, photographer_id }) => {
          const payload = {
            user_id: userId,
            photo_id,
            photographer_id,
          };
          return await postDados("/cart/add", payload);
        }
      );

      const responses = await Promise.all(promises);

      const successfulItems = [];
      const failedItems = [];

      responses.forEach((response, index) => {
        if (response.success) {
          successfulItems.push(selectedItems[index]);
        } else {
          failedItems.push(selectedItems[index]);
        }
      });

      if (successfulItems.length > 0) {
        const updatedCartItems = [...cartItems, ...successfulItems];
        setCartItems(updatedCartItems);
        setCartCount(updatedCartItems.length);
        setShowCart(true);
        toast.success(
          `${successfulItems.length} ${
            successfulItems.length === 1
              ? "foto adicionada"
              : "fotos adicionadas"
          } ao carrinho!`
        );
      }

      if (failedItems.length > 0) {
        toast.warn(
          `${failedItems.length} ${
            failedItems.length === 1 ? "foto já estava" : "fotos já estavam"
          } no carrinho.`
        );
      }

      setSelectedItems([]);
    } catch (error) {
      console.error("Erro ao adicionar ao carrinho:", error);
      toast.error("Erro ao adicionar ao carrinho.");
    }
  };

  const handleToggleCartItem = async (photoId, photographerId) => {
    const alreadyInCart = cartItems.includes(photoId);

    if (alreadyInCart) {
      const updated = cartItems.filter((id) => id !== photoId);
      setCartItems(updated);
      setCartCount(updated.length);
      setShowCart(updated.length > 0);
      toast.info("Foto removida do carrinho!");
    } else {
      try {
        const payload = {
          user_id: userId,
          photo_id: photoId,
          photographer_id: photographerId,
        };
        const response = await postDados("/cart/add", payload);

        if (response.success) {
          const updated = [...cartItems, photoId];
          setCartItems(updated);
          setCartCount(updated.length);
          setShowCart(true);
          toast.success("Foto adicionada ao carrinho!");
        } else {
          toast.warn("Essa foto já está no carrinho.");
        }
      } catch (error) {
        console.error("Erro ao adicionar ao carrinho:", error);
        toast.error("Erro ao adicionar ao carrinho.");
      }
    }
  };

  const handleToggleSelect = (photoId, photographerId) => {
    const alreadySelected = selectedItems.some(
      (item) => item.photo_id === photoId
    );

    if (alreadySelected) {
      setSelectedItems((prev) =>
        prev.filter((item) => item.photo_id !== photoId)
      );
    } else {
      setSelectedItems((prev) => [
        ...prev,
        { photo_id: photoId, photographer_id: photographerId },
      ]);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await postDados("/album/validate-password", {
        album_id: album.id,
        password,
      });

      if (response.valid) {
        toast.success("Senha correta! Álbum desbloqueado.");
        setShowPasswordModal(false);
      } else {
        toast.error("Senha incorreta. Tente novamente.");
      }
    } catch (error) {
      toast.error("Erro ao validar a senha. Tente novamente.");
      console.error(error);
    }

    setPassword("");
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 mt-[140px] mb-20">
        <div className="w-full h-[300px] md:h-[360px] rounded-md bg-gray-200 animate-pulse mb-12"></div>
        <div className="mb-8">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6"></div>
          <div className="h-6 w-64 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px]">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-[330px] bg-gray-200 rounded-xl animate-pulse"
            ></div>
          ))}
        </div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="my-32 flex flex-col items-center justify-center text-center">
        <div className="mb-6 text-6xl">😕</div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Álbum não encontrado
        </h2>
        <p className="text-gray-600 mb-6 max-w-md">
          O álbum que você está procurando não está disponível ou pode ter sido
          removido.
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-[#FFD60A] text-[#353535] font-medium rounded-lg hover:bg-[#CCAB0B] transition-colors duration-200"
        >
          Voltar para a página inicial
        </Link>
      </div>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      <ImageModal
        isOpen={isImageModalOpen}
        onClose={closeImageModal}
        images={photos || []}
        initialIndex={selectedImage}
        onToggleCart={handleToggleCartItem}
        cartItems={cartItems}
      />

      {album?.status == 2 && showPasswordModal === true ? (
        <div className="container mx-auto px-6 mt-[140px] mb-20 text-center">
          <h1 className="text-2xl font-semibold text-gray-800 mb-4">
            Este álbum é protegido por senha
          </h1>
          <p className="text-gray-600">
            Digite a senha para visualizar as fotos disponíveis.
          </p>
        </div>
      ) : (
        <main className="container mx-auto px-6 mt-[140px] mb-20">
          <div
            className="w-full h-[300px] md:h-[360px] rounded-md object-cover bg-center relative mb-12"
            style={{
              backgroundImage: `url(${baseURL}/docs/images/albums/cover/${album?.cover})`,
            }}
          >
            <div className="w-full bg-[#000000c2] absolute inset-0 rounded-md">
              <div className="flex items-center justify-center flex-col h-full">
                <div className="flex items-center gap-3 mb-11">
                  <img
                    src={`${baseURL}/docs/images/user/perfil/${album?.photographer?.user?.perfile_picture}`}
                    alt="Imagem de perfil"
                    className="w-12 h-12 md:w-[60px] md:h-[60px] rounded-full border border-white"
                  />
                  <div>
                    <p className="text-lg md:text-2xl font-medium text-white mb-1">
                      {album?.photographer?.user?.name}{" "}
                      {album?.photographer?.user?.surname}
                    </p>
                    <p className="text-white">
                      {album?.photographer?.city}, {album.photographer?.state}
                    </p>
                  </div>
                </div>

                <h1 className="text-2xl md:text-4xl font-semibold text-white mb-8">
                  {album?.title}
                </h1>

                <div className="flex items-center justify-center flex-col gap-2.5">
                  <p className="text-white flex items-center gap-1.5">
                    <IoLocationOutline className="text-xl" />
                    <span>
                      {album?.city} - {album?.uf}
                    </span>
                  </p>
                  <p className="text-white flex items-center gap-1.5">
                    <CiCalendar className="text-xl" />
                    <span>
                      {new Date(album?.date_local).toLocaleDateString("pt-BR")}{" "}
                      - {album?.initial_time} às {album?.final_time}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <Link
              to={`/album/${album.id}`}
              className="text-[#7A838E] font-normal mb-4 flex items-center gap-0.5"
            >
              <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
              <span>Voltar</span>
            </Link>
            <p>
              <span className="text-xl font-semibold text-[#333]">Pasta: </span>
              <span className="text-xl font-semibold text-[#333]">
                {folder.name}{" "}
              </span>
              <span className="text-[#333]">
                ({folder.photoCount ?? photos.length} fotos)
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px]">
            {photos.length === 0 ? (
              <p>Essa pasta ainda não tem fotos.</p>
            ) : (
              photos.map((photo) => {
                const isInCart = cartItems.includes(photo.id);
                const isSelected = selectedItems.some(
                  (item) => item.photo_id === photo.id
                );

                return (
                  <div
                    key={photo.id}
                    className={`rounded-xl h-[330px] w-full bg-cover bg-center relative overflow-hidden cursor-pointer`}
                    style={{
                      backgroundImage: `url(${photo.file_path})`,
                    }}
                    onClick={() => openImageModal(photos.indexOf(photo))}
                  >
                    {(isInCart || isSelected) && (
                      <div className="absolute inset-0 bg-[#ffd60a50] rounded-xl z-10" />
                    )}

                    <div
                      className="absolute bottom-0 rounded-xl p-6 flex items-center justify-between w-full z-20"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <label className="w-8 h-8 bg-[#00000057] rounded-md flex items-center justify-center cursor-pointer relative">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            handleToggleSelect(photo.id, photo.photographer_id)
                          }
                          className="opacity-0 absolute w-full h-full cursor-pointer z-10"
                        />
                        <span
                          className={`w-4 h-4 rounded-sm flex items-center justify-center transition duration-200 
                            ${
                              isSelected
                                ? "bg-[#FFD60A]"
                                : "bg-transparent border-2 border-white"
                            }
                          `}
                        >
                          {isSelected && (
                            <FaCheck className="text-xs text-white" />
                          )}
                        </span>
                      </label>
                      <button
                        onClick={() =>
                          handleToggleCartItem(photo.id, photo.photographer_id)
                        }
                        className={`rounded-md p-1.5 flex items-center justify-center cursor-pointer z-30 transition-colors duration-200 ${
                          isInCart ? "bg-[#FFD60A]" : "bg-[#00000057]"
                        }`}
                      >
                        <FiShoppingCart className="text-xl text-white" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          {showCart && <ButtonCart count={cartCount} />}
        </main>
      )}

      {showPasswordModal && (
        <>
          <div
            className="fixed inset-0 bg-[#0000004b] bg-opacity-50 backdrop-blur-md z-50"
            onClick={() => setShowPasswordModal(false)}
          ></div>

          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div
              className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">
                  Digite a senha
                </h3>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  <FiX className="text-xl" />
                </button>
              </div>

              <form onSubmit={handlePasswordSubmit}>
                <div className="mb-4">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFD60A]"
                    placeholder="Digite sua senha"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#FFD60A] text-[#353535] font-medium rounded-md hover:bg-[#CCAB0B] cursor-pointer"
                  >
                    Confirmar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {selectedItems.length > 0 && (
        <CartBottomBar
          count={selectedItems.length}
          onCancel={() => setSelectedItems([])}
          onAddToCart={handleAddToCart}
        />
      )}
    </>
  );
}

export default AlbumFolder;
