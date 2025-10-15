/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { FaRegCircleCheck } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HeaderPainelPhotographer from "../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import EditMenuNavigationAlbum from "../EditMenuNavigationAlbum/EditMenuNavigationAlbum";
import { fetchDados, postDados, postDadosComArquivo } from "../../../../utils/service/http";
import useAlbumAccessGuard from "../../../../utils/useAlbumAccessGuard";

const options = [
  { label: "Sim", value: "sim" },
  { label: "Não", value: "nao" },
];

function EditPricesAndDiscountsAlbum() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState("sim");
  const [price, setPrice] = useState("");
  const albumId = localStorage.getItem("albumId");
  const [discounts, setDiscounts] = useState([
    { min_quantity: "", discount_percent: "" },
    { min_quantity: "", discount_percent: "" },
    { min_quantity: "", discount_percent: "" },
  ]);

  const { id } = useParams(); 
  const { isOwner, isGuest, loading } = useAlbumAccessGuard(id);

  const calculateDiscountedPrice = (price, discountPercent) => {
    if (!price || !discountPercent) return "0,00";

    const priceValue = parseFloat(price);
    const discountValue = parseFloat(discountPercent);

    if (isNaN(priceValue)) return "0,00";
    if (isNaN(discountValue)) return "0,00";

    const discountedPrice = priceValue * (1 - discountValue / 100);
    return discountedPrice.toFixed(2).replace(".", ",");
  };

  const handleSelect = (value) => {
    setSelected(value);
  };

  const handleDiscountChange = (index, field, value) => {
    const updated = [...discounts];
    updated[index][field] = value;
    setDiscounts(updated);
  };

  useEffect(() => {
    async function fetchAlbumData() {
      try {
        const response = await fetchDados(`/album/get/one-album-photographer/${albumId}`, true);
        console.log(response.album)
        const album = response.album;

        setPrice(album.price || "");
        setSelected(album.multiple_discounts === "1" ? "sim" : "nao");

        const loadedDiscounts = album.photo_quantity_discounts || [];

        const formattedDiscounts = Array.from({ length: 3 }, (_, i) => {
          const d = loadedDiscounts[i];
          return {
            min_quantity: d?.min_quantity?.toString() || "",
            discount_percent: d?.discount_percent?.toString() || "",
          };
        });

        setDiscounts(formattedDiscounts);
      } catch (error) {
        toast.error(error.response.data.message);
      
      }
    }

    fetchAlbumData();
  }, [albumId]);

 const salvarAlbumCompleto = async () => {
    try {
      const albumInfo = JSON.parse(localStorage.getItem("albumInfoForm"));
      const albumPrivacy = JSON.parse(localStorage.getItem("albumPrivacy"));
      const albumPrices = JSON.parse(localStorage.getItem("albumPrices"));

      if (!albumInfo || !albumPrivacy || !albumPrices) {
        toast.error("Informações incompletas. Verifique todas as etapas.");
        return false;
      }

      const resInfo = await postDadosComArquivo( "album/create", albumInfo, true );
      const albumId = resInfo?.album?.id;
      
      const albumOwnerId = resInfo?.album?.owner_photographer_id;

      if (!albumId) {
        toast.error("Erro ao criar o álbum.");
        return false;
      }

      const statusPayload = {
        ...albumPrivacy,
        id: albumId,
      };

      await postDados("album/create/status", statusPayload, true);

      const pricePayload = {
        ...albumPrices,
        album_id: albumId,
      };

      await postDados("album/photo-price", pricePayload, true);

      localStorage.setItem("albumId", albumId);
      localStorage.setItem("albumOwnerId", albumOwnerId);
      return true;
    } catch (err) {
      console.error("Erro ao salvar o álbum:", err);
      toast.error("Erro ao salvar o álbum. Tente novamente.");
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Validação básica
    if (!price) {
      toast.error("Por favor, informe o preço por foto");
      setIsLoading(false);
      return;
    }

    if (selected === "sim") {
      const hasInvalidDiscount = discounts.some(
        (d) =>
          (d.min_quantity && !d.discount_percent) ||
          (!d.min_quantity && d.discount_percent)
      );

      if (hasInvalidDiscount) {
        toast.error(
          "Por favor, preencha ambos os campos para cada desconto ou deixe ambos vazios"
        );
        setIsLoading(false);
        return;
      }
    }

    const priceData = {
      album_id: id,
      price: price,
      multiple_discounts: selected === "sim" ? "1" : "0",
      discounts: selected === "sim" ? discounts.filter(d => d.min_quantity && d.discount_percent) : []
    };

    try {
      await postDados("album/photo-price", priceData, true);
      toast.success("Configurações de preço atualizadas com sucesso!");
      
      setTimeout(() => {
        navigate(`/editar-album/fotos/${id}`);
        setIsLoading(false);
      }, 2000);
    } catch (error) {
      toast.error("Erro ao atualizar preços do álbum.");
      setIsLoading(false);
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
            <div className="border-b border-b-[#F1F1F4] py-5 px-4 md:py-6">
              <p className="text-[#2E3137] font-semibold md:text-lg">
                Preços e descontos
              </p>
            </div>

            <form className="px-4 py-6" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-6">
                <div className="w-full max-w-[570px]">
                  <label
                    htmlFor="photoSold"
                    className="block text-[#2E3137] font-medium mb-2"
                  >
                    Quanto você deseja receber por cada foto vendida?
                  </label>
                  <input
                    type="number"
                    id="photoSold"
                    placeholder="R$ 10,00"
                    required
                    min="8.00"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-3 border border-[#F1F1F4] rounded-md focus:outline-none focus:ring-2 focus:ring-[#2686EA]"
                  />
                </div>
              </div>

              <div className="mt-6">
                <p className="text-[#676A71] mb-4">
                  Habilitar desconto para venda de múltiplas fotos?
                </p>
                <div className="w-full max-w-[570px] grid grid-cols-3 gap-4">
                  {options.map((option) => {
                    const isSelected = selected === option.value;
                    return (
                      <button
                        type="button"
                        key={option.value}
                        onClick={() => handleSelect(option.value)}
                        className={`font-medium px-4 py-3.5 border border-[#F1F1F4] rounded-md text-start flex items-center justify-between transition duration-300 cursor-pointer ${
                          isSelected
                            ? "bg-[#2686EA] text-white"
                            : "bg-[#00000005] text-[#2E3137] hover:bg-[#00000023]"
                        }`}
                      >
                        <span>{option.label}</span>
                        {isSelected && (
                          <FaRegCircleCheck className="text-2xl" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selected === "sim" && (
                <div className="mt-8">
                  <div className="grid grid-cols-1 gap-4">
                    {discounts.map((discount, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-[1fr_1fr_auto] w-full max-w-[600px] gap-4 items-end"
                      >
                        <div>
                          <label
                            htmlFor={`amount-${index}`}
                            className="block text-[#2E3137] font-medium mb-2"
                          >
                            Quantidade (fotos)
                          </label>
                          <input
                            type="number"
                            id={`amount-${index}`}
                            placeholder="Ex: 2"
                            value={discount.min_quantity}
                            onChange={(e) =>
                              handleDiscountChange(
                                index,
                                "min_quantity",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-3 border border-[#F1F1F4] rounded-md focus:outline-none focus:ring-2 focus:ring-[#2686EA]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`discount-${index}`}
                            className="block text-[#2E3137] font-medium mb-2"
                          >
                            Desconto (%)
                          </label>
                          <input
                            type="number"
                            id={`discount-${index}`}
                            placeholder="Ex: 10"
                            value={discount.discount_percent}
                            onChange={(e) =>
                              handleDiscountChange(
                                index,
                                "discount_percent",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-3 border border-[#F1F1F4] rounded-md focus:outline-none focus:ring-2 focus:ring-[#2686EA]"
                          />
                        </div>
                        <div className="flex items-center h-full pt-6">
                          <span className="text-red-500 font-semibold text-lg">
                            = R${" "}
                            {calculateDiscountedPrice(
                              price,
                              discount.discount_percent
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end mt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`font-medium text-white px-4 py-2.5 rounded-md transition duration-300 cursor-pointer ${
                    isLoading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#2686EA] hover:bg-[#0C60B8]"
                  }`}
                >
                  {isLoading ? "Salvando..." : "Criar Álbum"}
                </button>
              </div>
            </form>
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      </main>
    </>
  );
}

export default EditPricesAndDiscountsAlbum;
