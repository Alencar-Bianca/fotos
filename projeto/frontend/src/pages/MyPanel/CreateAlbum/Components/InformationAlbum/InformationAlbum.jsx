/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Input from "../../../../../components/Inputs/Input/Input";
import Select from "../../../../../components/Inputs/Select/Select";
import MenuNavigationAlbum from "../MenuNavigationAlbum/MenuNavigationAlbum";
import HeaderPainelPhotographer from "../../../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { fetchDados, postDados, postDadosComArquivo } from "../../../../../utils/service/http";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UploadCapa from "../../../../Events/UploadCapa/UploadCapa";
import { useNavigate } from "react-router-dom";

function InformationAlbum() {
  const navigate = useNavigate();
  const [selectCategory, setSelectCategory] = useState("");
  const [title, setTitle] = useState("");
  const [dateLocal, setDateLocal] = useState("");
  const [initialTime, setInitialTime] = useState("");
  const [finalTime, setFinalTime] = useState("");
  const [localAddress, setLocalAddress] = useState("");
  const [address, setAddress] = useState("");
  const [number, setNumber] = useState("");
  const [neighbor, setNeighbor] = useState("");
  const [city, setCity] = useState("");
  const [uf, setUf] = useState("");
  const [imgFile, setImgFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const id = localStorage.getItem("albumId") ?? null;
  const photographerId = localStorage.getItem("photographerId");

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const form = new FormData();
      if (id) {
        form.append("id", id);
      }
      form.append("title", title);
      form.append("category", selectCategory);
      form.append("date_local", dateLocal);
      form.append("initial_time", initialTime);
      form.append("final_time", finalTime);
      form.append("local_address", localAddress);
      form.append("address", address);
      form.append("number", number);
      form.append("neighbor", neighbor);
      form.append("city", city);
      form.append("uf", uf);
      form.append("description", "Descrição");
      form.append("owner_photographer_id", photographerId ?? "");

      if (imgFile) form.append("cover", imgFile); 

     const resp =  await postDadosComArquivo("album/create", form, true);
     
      if (resp?.success) { 
        localStorage.setItem("albumId", resp.album.id);
        localStorage.setItem("albumProgress", "2");
        const albumOwnerId = resp?.album?.owner_photographer_id;
        localStorage.setItem("albumOwnerId", albumOwnerId);
        toast.success("Informações salvas com sucesso!");
        setTimeout(() =>  navigate("/criar-album/privacidade"), 2000);
        setIsSaving(false);
      }
      
      
    } catch (error) {
      toast.error(error?.response?.data?.message || "Erro ao salvar");
    } finally {
      setIsSaving(false);
    }
  };

  // useEffect(() => {
  //   if (!id) return;
  //     async function fetchAlbumData() {
  //       try {
  //         const response = await fetchDados(`/album/get/one-album-photographer/${id}`, true);
  //         const album = response.album;
  
  //         setTitle(album.title || "");
  //         setSelectCategory(album.category?.toString() || "");
  //         setDateLocal(album.date_local?.split(" ")[0] || "");
  //         setInitialTime(album.initial_time || "");
  //         setFinalTime(album.final_time || "");
  //         setLocalAddress(album.local_address || "");
  //         setAddress(album.address || "");
  //         setNumber(album.number || "");
  //         setNeighbor(album.neighbor || "");
  //         setCity(album.city || "");
  //         setUf(album.uf || "");
  
  //       } catch (error) {
  //         toast.error(error.response.data.message);
         
  //       }
  //     }
  
  //     fetchAlbumData();
  //   }, [id]);

  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("albumInfoForm"));

    if (savedData) {
      setTitle(savedData.title || "");
      setSelectCategory(savedData.selectCategory || "");
      setDateLocal(savedData.dateLocal || "");
      setInitialTime(savedData.initialTime || "");
      setFinalTime(savedData.finalTime || "");
      setLocalAddress(savedData.localAddress || "");
      setAddress(savedData.address || "");
      setNumber(savedData.number || "");
      setNeighbor(savedData.neighbor || "");
      setCity(savedData.city || "");
      setUf(savedData.uf || "");
    }
  }, []);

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

          <div>
            <div className="border rounded-md border-[#F1F1F4] shadow-md mb-6">
              <div className="border-b border-b-[#F1F1F4] ">
                <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                  Capa
                </p>
              </div>
              <UploadCapa onChange={setImgFile}/>
            </div>
            <div className="border rounded-md border-[#F1F1F4] shadow-md">
              <div className="border-b border-b-[#F1F1F4]">
                <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
                  Informações
                </p>
              </div>

              <form className="px-4 py-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 lg:gap-[30px]">
                  <Input
                    label="Título do álbum"
                    type="text"
                    placeholder="Ex: Maratona"
                    htmlFor="title"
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
                    required
                  />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-[30px] mt-6 lg:mt-[30px]">
                  <Input
                    label="Data da realização das fotos"
                    type="date"
                    htmlFor="datePhoto"
                    id="datePhoto"
                    required
                    value={dateLocal}
                    onChange={(e) => setDateLocal(e.target.value)}
                  />
                  <Input
                    label="Início"
                    type="time"
                    htmlFor="startTime"
                    id="startTime"
                    required
                    value={initialTime}
                    onChange={(e) => setInitialTime(e.target.value)}
                  />
                  <Input
                    label="Fim"
                    type="time"
                    htmlFor="endTime"
                    id="endTime"
                    required
                    value={finalTime}
                    onChange={(e) => setFinalTime(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-[3fr_3fr_1fr] gap-6 lg:gap-[30px]  mt-6 lg:mt-[30px]">
                  <Input
                    label="Local das fotos"
                    type="text"
                    placeholder="Digite o local"
                    htmlFor="localPhoto"
                    id="localPhoto"
                    required
                    value={localAddress}
                    onChange={(e) => setLocalAddress(e.target.value)}
                  />
                  <Input
                    label="Endereço"
                    type="text"
                    placeholder="Digite o endereço"
                    htmlFor="addressPhoto"
                    id="addressPhoto"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                  <Input
                    label="Número"
                    type="number"
                    placeholder="00"
                    htmlFor="numberPhoto"
                    id="numberPhoto"
                    required
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[3fr_3fr_1fr] gap-6 lg:gap-[30px]  mt-6 lg:mt-[30px]">
                  <Input
                    label="Bairro"
                    type="text"
                    placeholder="Digite o bairro"
                    htmlFor="bairroPhoto"
                    id="bairroPhoto"
                    required
                    value={neighbor}
                    onChange={(e) => setNeighbor(e.target.value)}
                  />
                  <Input
                    label="Cidade"
                    type="text"
                    placeholder="Digite a cidade"
                    htmlFor="cityPhoto"
                    id="cityPhoto"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <Select
                    label="UF"
                    options={estadosBrasileiros}
                    value={uf}
                    placeholder="Selecione o estado"
                    onChange={setUf}
                  />
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="font-medium text-white bg-[#2686EA] px-4 py-2.5 rounded-md transition duration-300 hover:bg-[#0C60B8] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSaving ? "Salvando..." : "Próxima Etapa"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      </main>
    </>
  );
}

export default InformationAlbum;
