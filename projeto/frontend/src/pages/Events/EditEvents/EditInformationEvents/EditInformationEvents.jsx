/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaRegCircleCheck } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { fetchDados, postDadosComArquivo } from "../../../../utils/service/http";
import UploadCapa from "../../UploadCapa/UploadCapa";
import MenuNavigationEvents from "../../MenuNavigationEvents/MenuNavigationEvents";
import Input from "../../../../components/Inputs/Input/Input";
import Select from "../../../../components/Inputs/Select/Select";
import EditMenuNavigationEvents from "../EditMenuNavigationEvents/EditMenuNavigationEvents";
import useEventAccessGuard from "../../../../utils/useEventAccessGuard";


function EditInformationEvents() {
  const [selectCategory, setSelectCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateLocal, setDateLocal] = useState("");
  const [initialTime, setInitialTime] = useState("");
  const [finalTime, setFinalTime] = useState("");
  const [city, setCity] = useState("");
  const [uf, setUf] = useState("");
  const [numberOfVacancies, setNumberOfVacancies] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [coverFile, setCoverFile] = useState(null);
  const [commission, setCommission] = useState("15");
  const [selected, setSelected] = useState("sim");
  const [price, setPrice] = useState("");

  const { id } = useParams(); 
  const navigate = useNavigate();
  const photographerId = localStorage.getItem("photographerId");
  const { isOwner, isGuest, loading } = useEventAccessGuard(id);

  const [discounts, setDiscounts] = useState([
    { min_quantity: "", discount_percent: "" },
    { min_quantity: "", discount_percent: "" },
    { min_quantity: "", discount_percent: "" },
  ]);

  const mockCategories = [
    { value: 1, label: "Futebol" },
    { value: 2, label: "Futsal" },
    { value: 3, label: "Society (7×7)" },
    { value: 4, label: "Vôlei (Quadra)" },
    { value: 5, label: "Vôlei de Praia" },
    { value: 6, label: "Basquete" },
    { value: 7, label: "Basquete 3×3" },
    { value: 8, label: "Handebol" },
    { value: 9, label: "Rugby" },

    // Raquete
    { value: 10, label: "Beach Tennis" },
    { value: 11, label: "Futevôlei" },
    { value: 12, label: "Pádel" },
    { value: 13, label: "Tênis" },
    { value: 14, label: "Tênis de Mesa" },
    { value: 15, label: "Badminton" },
    { value: 16, label: "Golfe" },

    // Corrida / bike
    { value: 20, label: "Corrida de Rua" },
    { value: 21, label: "Trail Run" },
    { value: 22, label: "Meia/Maratona" },
    { value: 23, label: "Ciclismo de Estrada" },
    { value: 24, label: "Mountain Bike" },
    { value: 25, label: "BMX" },
    { value: 26, label: "Downhill MTB" },

    // Aquáticos
    { value: 30, label: "Natação (Piscina)" },
    { value: 31, label: "Águas Abertas" },
    { value: 32, label: "Triathlon / Duathlon" },
    { value: 33, label: "Surf" },
    { value: 34, label: "Bodyboard" },
    { value: 35, label: "Longboard" },
    { value: 36, label: "Kitesurf" },
    { value: 37, label: "Windsurf" },
    { value: 38, label: "SUP / Canoa Havaiana" },

    // Lutas
    { value: 40, label: "Artes Marciais (geral)" },
    { value: 41, label: "Jiu-jítsu" },
    { value: 42, label: "Judô" },
    { value: 43, label: "Muay Thai" },
    { value: 44, label: "Boxe" },
    { value: 45, label: "Karatê" },
    { value: 46, label: "Taekwondo" },

    // Fitness & especiais
    { value: 50, label: "CrossFit" },
    { value: 51, label: "Treinos" },
    { value: 52, label: "Ginástica Artística" },
    { value: 53, label: "Ginástica Rítmica" },
    { value: 54, label: "Hipismo" },
    { value: 55, label: "Altinha" },

    // Moto & auto
    { value: 60, label: "Motociclismo" },
    { value: 61, label: "Motocross" },
    { value: 62, label: "Enduro" },
    { value: 63, label: "Rally" },
    { value: 64, label: "Track Day" },
    { value: 65, label: "Drift" },
    { value: 66, label: "Grau (Motos)" },
    { value: 67, label: "Automobilismo" },

    // Eventos & cultura
    { value: 70, label: "Eventos (Geral)" },
    { value: 71, label: "Festas" },
    { value: 72, label: "Festas Infantis" },
    { value: 73, label: "Casamentos" },
    { value: 74, label: "Pré/Pós Wedding" },
    { value: 75, label: "Formaturas" },
    { value: 76, label: "Debutante (15 anos)" },
    { value: 77, label: "Corporativo" },
    { value: 78, label: "Shows & Festivais" },
    { value: 79, label: "Teatro e Musicais" },
    { value: 80, label: "Feiras & Congressos" },

    // Ensaios
    { value: 90, label: "Retrato / Headshot" },
    { value: 91, label: "Ensaio Feminino" },
    { value: 92, label: "Ensaio Masculino" },
    { value: 93, label: "Família" },
    { value: 94, label: "Gestante" },
    { value: 95, label: "Newborn" },
    { value: 96, label: "Infantil" },
    { value: 97, label: "Casal" },
    { value: 98, label: "Editorial / Moda" },
  ];

  const options = [
    { label: "Sim", value: "sim" },
    { label: "Não", value: "nao" },
  ];

  const estadosBrasileiros = [
    { value: "AC", label: "AC" },
    { value: "AL", label: "AL" },
    { value: "AP", label: "AP" },
    { value: "AM", label: "AM" },
    { value: "BA", label: "BA" },
    { value: "CE", label: "CE" },
    { value: "DF", label: "DF" },
    { value: "ES", label: "ES" },
    { value: "GO", label: "GO" },
    { value: "MA", label: "MA" },
    { value: "MT", label: "MT" },
    { value: "MS", label: "MS" },
    { value: "MG", label: "MG" },
    { value: "PA", label: "PA" },
    { value: "PB", label: "PB" },
    { value: "PR", label: "PR" },
    { value: "PE", label: "PE" },
    { value: "PI", label: "PI" },
    { value: "RJ", label: "RJ" },
    { value: "RN", label: "RN" },
    { value: "RS", label: "RS" },
    { value: "RO", label: "RO" },
    { value: "RR", label: "RR" },
    { value: "SC", label: "SC" },
    { value: "SP", label: "SP" },
    { value: "SE", label: "SE" },
    { value: "TO", label: "TO" },
  ];

  const handleCoverChange = (file) => {
    setCoverFile(file);
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    let coverBase64 = "";
    if (coverFile) {
      try {
        coverBase64 = await convertToBase64(coverFile);
      } catch (error) {
        console.error("Erro ao converter imagem para base64:", error);
        toast.error("Erro ao processar imagem. Tente novamente.");
        setIsSaving(false);
        return;
      }
    }

    const payload = {
      title,
      id: id, 
      description,
      category: selectCategory,
      city,
      state: uf,
      date: dateLocal,
      initial_time: initialTime,
      final_time: finalTime,
      number_vacancies: parseInt(numberOfVacancies),
      photographer_id: photographerId,
      my_commission: parseFloat(commission),
      price: parseFloat(price),
      multiple_discounts: selected === "sim" ? "1" : "0",
      discounts: selected === "sim" ? discounts.map((d) => ({
          min_quantity: parseInt(d.min_quantity),
          discount_percent: parseFloat(d.discount_percent),
        }))
      : [],
      cover: coverFile ? coverBase64 : null,


    };

    try {
      const response = await postDadosComArquivo("/event/event-create", payload );

      if (!response.success) throw new Error("Erro ao criar evento");

      toast.success("Informações adicionadas com sucesso!");
      navigate(`/editar-evento/fotos/${id}`);
      
    } catch (error) {
      console.error("Erro ao criar evento:", error);
      toast.error("Erro ao selecionar privacidade. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelect = (value) => {
    setSelected(value);
  };

  const handleDiscountChange = (index, field, value) => {
    const updated = [...discounts];
    updated[index][field] = value;
    setDiscounts(updated);
  };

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
      async function fetchEventData() {
        try {
          const response = await fetchDados(`/event/get/one-event/${id}`, true);
          const event = response.event;
  
          setTitle(event.title || "");
          setSelectCategory(event.category?.toString() || "");
          setDescription(event.description?.toString() || "");
          setDateLocal(event.date?.split(" ")[0] || "");
          setInitialTime(event.initial_time || "");
          setFinalTime(event.final_time || "");
          setNumberOfVacancies(event.number_vacancies || "");
          setPrice(event.price || 0);
          setCommission(event.my_commission || 0);
          setCity(event.city || "");
          setUf(event.state || "");
          setSelected(event.multiple_discounts === 1 ? "sim" : "nao");
          if (event.event_photo_quantity_discount && event.event_photo_quantity_discount.length > 0) {
            const mappedDiscounts = event.event_photo_quantity_discount.map((d) => ({
              min_quantity: d.min_quantity.toString(),
              discount_percent: d.discount_percent.toString(),
            }));

            setDiscounts(mappedDiscounts);
          }

  
        } catch (error) {
          toast.error(error.response.data.message);
         
        }
      }
  
      fetchEventData();
    }, [id]);

  if (loading) return null;

  if (!isOwner) {
    return (
      <main className="container mx-auto px-6 mt-[138px] mb-16">
         <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Detalhes do evento
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <EditMenuNavigationEvents />
          <p className="text-center mt-10 text-red-600">
            Você não tem permissão para acessar esta página.
          </p>
        </div>
      </main>
    
    );
  }

  return (
    <main className="container mx-auto px-6 mt-[138px] mb-16">
      <div className="mb-8">
        <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
          Detalhes do evento
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
        <EditMenuNavigationEvents />

        <div>
          <div className="border rounded-md border-[#F1F1F4] shadow-md mb-6">
            <div className="border-b border-b-[#F1F1F4] ">
              <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                Capa
              </p>
            </div>

            <UploadCapa onChange={handleCoverChange} />
          </div>

          <div className="border rounded-md border-[#F1F1F4] shadow-md mb-6">
            <div className="border-b border-b-[#F1F1F4]">
              <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                Informações
              </p>
            </div>

            <form className="px-4 py-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 lg:gap-[30px]">
                <Input
                  label="Título do evento"
                  type="text"
                  placeholder="Ex: Maratona"
                  id="title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Select
                  label="Categoria"
                  options={mockCategories}
                  value={selectCategory}
                  placeholder="Categoria"
                  onChange={setSelectCategory}
                />
              </div>

              {/* <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2686EA]"
                  value={selectCategory}
                  onChange={(e) => setSelectCategory(e.target.value)}
                  required
                >
                  <option value="">Selecione uma categoria</option>
                  {mockCategories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div> */}

              <Input
                label="Descrição"
                type="text"
                placeholder="Digite a descrição do evento"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Input
                label="Número de vagas"
                type="number"
                placeholder="Digite o número de vagas"
                value={numberOfVacancies}
                onChange={(e) => setNumberOfVacancies(e.target.value)}
              />

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-[30px]">
                <Input
                  label="Data"
                  type="date"
                  id="datePhoto"
                  required
                  value={dateLocal}
                  onChange={(e) => setDateLocal(e.target.value)}
                />
                <Input
                  label="Início"
                  type="time"
                  id="startTime"
                  required
                  value={initialTime}
                  onChange={(e) => setInitialTime(e.target.value)}
                />
                <Input
                  label="Fim"
                  type="time"
                  id="endTime"
                  required
                  value={finalTime}
                  onChange={(e) => setFinalTime(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[4fr_1fr] gap-6 lg:gap-[30px]">
                <Input
                  label="Cidade"
                  type="text"
                  placeholder="Digite a cidade"
                  id="cityPhoto"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Select
                  label="UF"
                  options={estadosBrasileiros}
                  value={uf}
                  placeholder="UF"
                  onChange={setUf}
                />
              </div>
            </form>
          </div>

          <div className="border rounded-md border-[#F1F1F4] shadow-md mb-6">
            <div className="border-b border-b-[#F1F1F4] py-5 px-4 md:py-6">
              <p className="text-[#2E3137] font-semibold md:text-lg">
                Colaboradores
              </p>
            </div>

            <form className="px-4 py-6" onSubmit={handleSubmit}>
              <div className="mb-6">
                <p className="text-[#2E3137] font-medium mb-2">
                  Adicione os fotógrafos que irão colaborar com o álbum.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[#2E3137] font-medium">Minha comissão</p>
                </div>
                <p className="text-[#676A71] text-sm mb-4">
                  É a porcentagem que você irá receber por todas as fotos
                  vendidas que sua equipe adicionar.
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    label="Minha comissão"
                    type="number"
                    placeholder="15"
                    className="w-20"
                    value={commission}
                    onChange={(e) => setCommission(e.target.value)}
                  />
                  <span className="text-[#2E3137]">%</span>
                </div>
              </div>
            </form>
          </div>

          <div className="border rounded-md border-[#F1F1F4] shadow-md">
            <div className="border-b border-b-[#F1F1F4] py-5 px-4 md:py-6">
              <p className="text-[#2E3137] font-semibold md:text-lg">
                Preços e descontos
              </p>
            </div>

            <form className="px-4 py-6" onSubmit={handleSubmit}>

              <div className="flex flex-col gap-6">
                <Input
                  label="Quanto você deseja receber por cada foto vendida?"
                  type="number"
                  placeholder="R$ 10,00"
                  htmlFor="photoSold"
                  id="photoSold"
                  required
                  min="8.00"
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
                  disabled={isSaving}
                  className="font-medium text-white bg-[#2686EA] px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#0C60B8] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSaving ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </main>
  );
}

export default EditInformationEvents;
