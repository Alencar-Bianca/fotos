/* eslint-disable no-unused-vars */
import { IoLocationOutline } from "react-icons/io5";
import { CiCalendar } from "react-icons/ci";
import { FiShoppingCart } from "react-icons/fi";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { FaCheck } from "react-icons/fa";

import ButtonCart from "../../components/ButtonCart/ButtonCart";
import CartBottomBar from "../../components/CartBottomBar/CartBottomBar";
import { useEffect, useState } from "react";
import { fetchDados, postDados } from "../../utils/service/http";
import { Link, useNavigate, useParams } from "react-router-dom";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function EventFolder() {
  const { folderId } = useParams();
  const baseURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  const [isLoading, setIsLoading] = useState(true);
  const [folder, setFolder] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [event, setEvent] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    const fetchFolderData = async () => {
      try {
        const response = await fetchDados(`/event/folder/${folderId}`);
        
         if(response.success) {
          setFolder(response.folder);
          setPhotos(response.photos);
          setEvent(response.event);
        }
      
      } catch (error) {
        console.error("Erro ao carregar dados da pasta", error);
         toast.error("Erro ao carregar dados da pasta");
      } finally {
        setIsLoading(false);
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
      const promises = selectedItems.map(async ({ photo_id, photographer_id }) => {
        const payload = {
          user_id: userId,
          photo_id,
          photographer_id,
        };
        return await postDados("/cart/add", payload);
      });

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
        
        toast.success(`${successfulItems.length} ${successfulItems.length === 1 ? 'foto adicionada' : 'fotos adicionadas'} ao carrinho!`);
      }

      if (failedItems.length > 0) {
        toast.warn(`${failedItems.length} ${failedItems.length === 1 ? 'foto já estava' : 'fotos já estavam'} no carrinho.`);
      }

      // Limpa a seleção após adicionar ao carrinho
      setSelectedItems([]);
    } catch (error) {
      console.error("Erro ao adicionar ao carrinho:", error);
      toast.error("Erro ao adicionar ao carrinho.");
    }
  };

  const handleToggleCartItem = async (photoId, photographerId) => {
    const alreadyInCart = cartItems.includes(photoId);

    if (alreadyInCart) {
      const updated = cartItems.filter(id => id !== photoId);
      setCartItems(updated);
      setCartCount(updated.length);
      setShowCart(updated.length > 0);
      toast.info("Foto removida do carrinho!");
    } else {
      try {
        const payload = { user_id: userId, photo_id: photoId, photographer_id: photographerId };
        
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
    const alreadySelected = selectedItems.some(item => item.photo_id === photoId);

    if (alreadySelected) {
      setSelectedItems(prev => prev.filter(item => item.photo_id !== photoId));
    } else {
      setSelectedItems(prev => [...prev, { photo_id: photoId, photographer_id: photographerId }]);
    }
  };

  if (isLoading) {
    return (
      <main className="container mx-auto px-6 mt-[140px] mb-20">
        <div className="mb-8">
         <p className="mt-20 text-center">Carregando dados da pasta...</p>;
          </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="container mx-auto px-6 mt-[140px] mb-20">
        <div className="mb-8">
          <p className="mt-20 text-center text-red-600">
            Pasta não encontrado ou pasta inválida.
          </p>
          </div>
      </main>
    );
  }


  return (
    <>
      <main className="container mx-auto px-6 mt-[140px] mb-20">
        <div
          className="w-full h-[300px] md:h-[360px] rounded-md object-cover bg-center relative mb-12"
          style={{
            backgroundImage: `url(${baseURL}/docs/images/events/cover/${event.cover})`,
          }}
        >
          <div className="w-full bg-[#000000c2] absolute inset-0 rounded-md">
            <div className="flex items-center justify-center flex-col h-full">
              <div className="flex items-center gap-3 mb-11">
                <img
                  src={`${baseURL}/docs/images/user/perfil/${event.photographer.user.perfile_picture}`}
                  alt="Imagem de perfil"
                  className="w-12 h-12 md:w-[60px] md:h-[60px] rounded-full border border-white"
                />
                <div>
                  <p className="text-lg md:text-2xl font-medium text-white mb-1">
                    {event.photographer.user.name}{" "}
                    {event.photographer.user.surname}
                  </p>
                  <p className="text-white">
                    {event.photographer.city}, {event.photographer.state}
                  </p>
                </div>
              </div>

              <h1 className="text-2xl md:text-4xl font-semibold text-white mb-8">
                {event.title}
              </h1>

              <div className="flex items-center justify-center flex-col gap-2.5">
                <p className="text-white flex items-center gap-1.5">
                  <IoLocationOutline className="text-xl" />
                  <span>
                    {event.city} - {event.uf}
                  </span>
                </p>
                <p className="text-white flex items-center gap-1.5">
                  <CiCalendar className="text-xl" />
                  <span>
                    {new Date(event.date_local).toLocaleDateString("pt-BR")} -{" "}
                    {event.initial_time} às {event.final_time}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <Link
            to={`/evento/${event.id}`}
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
              const isSelected = selectedItems.includes(photo.id);

              return (
                <div
                  key={photo.id}
                  className={`rounded-xl h-[330px] w-full bg-cover bg-center relative overflow-hidden`}
                  style={{
                    backgroundImage: `url(${photo.file_path})`,
                  }}
                >
                  {(isInCart || isSelected) && (
                    <div className="absolute inset-0 bg-[#ffd60a50] rounded-xl z-10" />
                  )}

                  <div className="absolute bottom-0 rounded-xl p-6 flex items-center justify-between w-full z-20">
                    <label className="w-8 h-8 bg-[#00000057] rounded-md flex items-center justify-center cursor-pointer relative">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(photo.id, photo.photographer_id)}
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
                      onClick={() => handleToggleCartItem(photo.id, photo.photographer_id)}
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
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
        {showCart && <ButtonCart count={cartCount} />}
      </main>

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

export default EventFolder;