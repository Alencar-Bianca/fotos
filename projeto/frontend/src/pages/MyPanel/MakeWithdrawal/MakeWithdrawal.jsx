import { IoIosInformationCircleOutline } from "react-icons/io";
import pix from "../../../assets/pix.png";
import HeaderPainelPhotographer from "../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { useEffect, useState } from "react";
import { fetchDados, postDados } from "../../../utils/service/http";
import { formatarMoedaBR } from "../../../utils/func/formatters";
import Select from "../../../components/Inputs/Select/Select"; // seu select

function MakeWithdrawal() {
  const [pixType, setPixType] = useState(""); // tipo de chave PIX selecionada
  const [pixValue, setPixValue] = useState(""); // valor da chave PIX
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [balance, setBalance] = useState([]);
  const photographerId = localStorage.getItem("photographerId");

  const pixOptions = [
    { value: "cpf", label: "CPF" },
    { value: "cnpj", label: "CNPJ" },
    { value: "email", label: "Email" },
    { value: "telefone", label: "Telefone" },
  ];

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await fetchDados(`/photographer/${photographerId}`);
        setBalance(response.balance);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    fetchProfileData();
  }, [photographerId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pixValue || !amount || !name) {
      alert("Por favor, preencha todos os campos antes de solicitar o saque.");
      return;
    }

    if (Number(amount) < 50) {
      alert("O valor mínimo para saque é R$ 50,00.");
      return;
    }

    if (Number(amount) > Number(balance?.valor_liberado || 0)) {
      return alert("Valor solicitado maior que o disponível para saque.");
    }
    if (!pixType) {
      return alert("Selecione o tipo de chave PIX.");
    }


    try {
      await postDados(
        "/photographer/request-withdrawal",
        {
          pix_key_type: pixType,  
          pix_key: pixValue, 
          amount,
          name,
          photographer_id: photographerId,
        },
        true
      );

      setMessage(
        "Solicitação de saque recebida, você receberá uma confirmação em até 24h"
      );
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Erro ao enviar a solicitação");
    }
  };

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="container mx-auto px-6 mt-[138px] mb-16">
        <div>
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium mb-5">
            Solicitação de Saque
          </p>
          {message && (
            <p className="mt-4 text-center font-medium text-[#177D26]">
              {message}
            </p>
          )}
        </div>

        <div className="grid lg:grid-cols-[2fr_1fr] gap-[30px] mt-10">
          <div className="rounded-md border border-[#F1F1F4] shadow-md order-2 lg:order-none">
            <div className="border-b border-b-[#F1F1F4] mb-6 md:mb-8">
              <p className="text-[#2E3137] font-semibold md:text-lg px-4 py-5 md:px-7 md:py-6">
                Detalhes da retirada
              </p>
            </div>

            <form className="px-6 pb-6" onSubmit={handleSubmit}>
              <div className="mb-6">
                <label className="block text-[#676A71] mb-1.5">
                  Tipo de chave PIX
                </label>
                <Select
                  options={pixOptions}
                  value={pixType}
                  placeholder="Selecione o tipo"
                  onChange={setPixType}
                  required
                />
              </div>

              {pixType && (
                <div className="mb-6">
                  <label className="block text-[#676A71] mb-1.5">
                    {pixType === "cpf" && "Digite seu CPF"}
                    {pixType === "cnpj" && "Digite seu CNPJ"}
                    {pixType === "email" && "Digite seu Email"}
                    {pixType === "telefone" && "Digite seu Telefone"}
                  </label>
                  <input
                    type={pixType === "email" ? "email" : "text"}
                    placeholder={
                      pixType === "cpf"
                        ? "000.000.000-00"
                        : pixType === "cnpj"
                        ? "00.000.000/0000-00"
                        : pixType === "email"
                        ? "exemplo@email.com"
                        : "(00) 90000-0000"
                    }
                    className="placeholder:text-[#C4C5C8] rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                    value={pixValue}
                    onChange={(e) => setPixValue(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="mb-6">
                <label htmlFor="retirada" className="block text-[#676A71] mb-0.5">
                  Valor de retirada (R$)
                </label>
                <span className="text-[#A8A9AE] mb-1.5 block">
                  (Min: R$ 50,00 Max: R$ 5.000,00)
                </span>
                <input
                  type="number"
                  value={amount}
                  placeholder="Ex: 100,00"
                  id="retirada"
                  className="placeholder:text-[#C4C5C8] rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="mb-6">
                <label htmlFor="name" className="block text-[#676A71] mb-0.5">
                  Nome Completo
                </label>
                <input
                  type="text"
                  placeholder="Digite o nome completo"
                  id="name"
                  className="placeholder:text-[#C4C5C8] rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center justify-between mb-6">
                <span className="text-[#333]">Disponível para retirar</span>
                <span className="text-lg font-medium text-[#333]">
                  {formatarMoedaBR(balance?.valor_liberado)}
                </span>
              </div>

              <div className="bg-[#ECECED4D] p-6 rounded-md flex items-center gap-2 mb-6">
                <IoIosInformationCircleOutline className="text-[#2686EA] text-xl md:text-2xl" />
                <span className="text-[#41454E] text-sm md:text-base">
                  Sua chave PIX deve estar vinculada ao seu CPF
                </span>
              </div>

              <button className="bg-[#2686EA] rounded-md font-semibold uppercase w-full py-3 text-white transition duration-300 hover:bg-[#0C60B8] cursor-pointer">
                Solicitar saque
              </button>
            </form>
          </div>

          <div className="rounded-md border border-[#F1F1F4] shadow-md h-max order-1 lg:order-none">
            <div className="border-b border-b-[#F1F1F4]">
              <p className="text-[#2E3137] font-semibold md:text-lg px-4 py-5 md:px-7 md:py-6">
                Forma de retirada
              </p>
            </div>
            <div className="flex items-center justify-center p-6 md:p-8">
              <img
                src={pix}
                alt="Imagem de pix"
                className="w-full max-w-[200px] md:max-w-[300px]"
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default MakeWithdrawal;
