/* eslint-disable no-unused-vars */
// eslint-disable-next-line no-unused-vars
import Input from "../../../../../components/Inputs/Input/Input";
import HeaderPainelPhotographer from "../../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import MenuNavigationAlbum from "../MenuNavigationAlbum/MenuNavigationAlbum";
import { useState, useEffect } from "react";
import { FaRegCircleCheck } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { useAlbum } from "../AlbumContext/AlbumContext";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  postDados,
  postDadosComArquivo,
} from "../../../../../utils/service/http";

const options = [
  { label: "Sim", value: "sim" },
  { label: "Não", value: "nao" },
];

function PricesAndDiscountsAlbum() {
  const navigate = useNavigate();

  const { albumData, updateAlbumData } = useAlbum();
  const [isLoading, setIsLoading] = useState(false);
  const albumId = localStorage.getItem("albumId") ?? null;
  const [selected, setSelected] = useState("sim");
  const [price, setPrice] = useState("");
  const [discounts, setDiscounts] = useState([
    { min_quantity: "", discount_percent: "" },
    { min_quantity: "", discount_percent: "" },
    { min_quantity: "", discount_percent: "" },
  ]);

  const calculateDiscountedPrice = (price, discountPercent) => {
    if (!price || !discountPercent) return "0,00";

    const priceValue = parseFloat(price);
    const discountValue = parseFloat(discountPercent);
    

    if (isNaN(priceValue)) return "0,00";
    if (isNaN(discountValue)) return "0,00";

    const discountedPrice = priceValue * (1 - discountValue / 100);
    return discountedPrice.toFixed(2).replace(".", ",");
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("albumPrices"));
    if (saved) {
      setSelected(saved.multiple_discounts ? "sim" : "nao");
      setPrice(saved.price?.toString() || "");

      if (saved.multiple_discounts && saved.discounts?.length > 0) {
        setDiscounts(saved.discounts);
      } else {
        setDiscounts([
          { min_quantity: "", discount_percent: "" },
          { min_quantity: "", discount_percent: "" },
          { min_quantity: "", discount_percent: "" },
        ]);
      }
    }
  }, []);

  const handleSelect = (value) => {
    setSelected(value);
  };

  const handleDiscountChange = (index, field, value) => {
    const updated = [...discounts];
    updated[index][field] = value;
    setDiscounts(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const preparedDiscounts =
      selected === "sim"
        ? discounts
            .filter((d) => d.min_quantity !== "" && d.discount_percent !== "")
            .map((d) => ({
              min_quantity: parseInt(d.min_quantity),
              discount_percent: parseFloat(d.discount_percent),
            }))
        : [];

    const formData = {
      album_id: albumId,
      price: parseFloat(price),
      multiple_discounts: selected === "sim",
      discounts: preparedDiscounts,
    };

    updateAlbumData(formData);
    try {
      const resp = await postDados("album/photo-price", formData, true);

      if (resp?.success)  {
        toast.success("Álbum criado com sucesso!");
        localStorage.setItem("albumProgress", "4");
        setTimeout(() => {
          navigate("/criar-album/fotos");
        }, 1000);
      }

      setIsLoading(false);
      
    } catch (err) {
      console.error("Erro ao salvar o álbum:", err);
      toast.error("Erro ao salvar o álbum. Tente novamente.");
      return false;
    } finally {
      setIsLoading(false);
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
            <div className="border-b border-b-[#F1F1F4] py-5 px-4 md:py-6">
              <p className="text-[#2E3137] font-semibold md:text-lg">
                Preços e descontos
              </p>
            </div>

            <form className="px-4 py-6" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-6">
                <Input
                  label="Quanto você deseja receber por cada foto vendida? (Mínimo de 10 reais)"
                  type="number"
                  placeholder="R$ 10,00"
                  htmlFor="photoSold"
                  id="photoSold"
                  required
                  min="10.00"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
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
                        <Input
                          label="Quantidade (fotos)"
                          type="number"
                          placeholder="Ex: 2"
                          htmlFor={`amount-${index}`}
                          id={`amount-${index}`}
                          required
                          value={discount.min_quantity}
                          onChange={(e) =>
                            handleDiscountChange(
                              index,
                              "min_quantity",
                              e.target.value
                            )
                          }
                        />
                        <Input
                          label="Desconto (%)"
                          type="number"
                          placeholder="Ex: 10"
                          htmlFor={`discount-${index}`}
                          id={`discount-${index}`}
                          required
                          value={discount.discount_percent}
                          onChange={(e) =>
                            handleDiscountChange(
                              index,
                              "discount_percent",
                              e.target.value
                            )
                          }
                        />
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

export default PricesAndDiscountsAlbum;
