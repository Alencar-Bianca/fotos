/* eslint-disable no-unused-vars */
import { MdKeyboardArrowLeft } from "react-icons/md";
import maratona from "../../assets/maratona.png";
import { use, useEffect, useState } from "react";
import { fetchDados } from "../../utils/service/http";
import { useParams } from "react-router-dom";
import { formatarDataHoraBR, formatarMoedaBR, formatarStatusPagamento } from "../../utils/func/formatters";

function DetailsPayment() {
  const [order, setOrder] = useState(null);
  const [erro, setErro] = useState(null);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  const {id} = useParams();

  useEffect(() => {
    const getOrder = async () => {
      try {
        const response = await fetchDados(`orders/get/my-order/${id}`);

        if (response.success === false) {
          setErro("Não foi possível localizar essa compra. Verifique seu acesso ou entre novamente na sua conta.");
          return;
        }

        setOrder(response.order);
      } catch (error) {
        console.error("There was a problem with the fetch operation:", error);
        setErro("Erro ao buscar pedido. Tente novamente mais tarde.");
      }
    };

    getOrder();
  }, [id]);

  useEffect(() => {
    let interval;

    const checkPaymentStatus = async () => {
      try {
        const response = await fetchDados(`/orders/verify-payment/${order.transaction_id}`);
        
        
        // if (response?.order?.status !== order?.status) {
        //   setOrder(response.order);
        // }

        // Se o pagamento for confirmado, para de checar
        // if (response?.order?.status === "paid" || response?.order?.status === "approved") {
        //   clearInterval(interval);
        //   setIsCheckingPayment(false);
        // }
      } catch (error) {
        console.error("Erro ao verificar status do pagamento:", error);
      }
    };

    if (order?.status === "pending") {
      setIsCheckingPayment(true);
      interval = setInterval(checkPaymentStatus, 7000);
    }

    return () => {
      clearInterval(interval);
      setIsCheckingPayment(false);
    };
  }, [order?.status, id]);

  
  if (erro) {
    return (
      <main className="container mx-auto px-4 sm:px-6 mt-[120px] md:mt-[170px] mb-[78px]">
        <div className="flex items-center gap-0.5 mb-4">
          <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
          <a href="/" className="text-sm text-[#7A838E] font-normal">Voltar</a>
        </div>

        <div className="text-center text-[#6B7280] max-w-xl mx-auto mt-8">
          <h2 className="text-xl font-semibold mb-2">Ops! Algo deu errado</h2>
          <p className="text-base">{erro}</p>
        </div>

      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 sm:px-6 mt-[120px] md:mt-[170px] mb-[78px]">
      <div className="flex items-center gap-0.5">
        <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
        <a href="/" className="text-sm text-[#7A838E] font-normal">
          Voltar
        </a>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold">
          Compra <span>#{order?.id}</span>
        </h1>
        {/* <a
          href="/pagamento"
          className="bg-[#2686EA] text-white px-4 py-2.5 rounded-sm transition duration-300 hover:bg-[#0C60B8] cursor-pointer text-sm sm:text-base"
        >
          Escolher outra forma de pagamento
        </a> */}
      </div>
      {order?.status == 'pending' && (
        <div className="mt-6 p-4 bg-[#ffd60a42] rounded-md overflow-hidden">
          <p className="mb-4">
            Para ter suas imagens, copie o código pix abaixo:
          </p>
          <div className="rounded overflow-x-auto">
            <pre className="whitespace-pre-wrap break-all lg:text-lg font-semibold text-[#333]">
              {order?.pix_payload}
            </pre>
          </div>
          <button className="mt-3 w-full sm:w-max flex items-center justify-center gap-2 bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors cursor-pointer">
            <span>Copiar código Pix</span>
          </button>
        </div>
      )}

      <div className="mt-6 text-sm text-[#676A71] space-y-2">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <div className="w-24">Valor:</div>
          <div className="font-medium text-[#2E3137]">{formatarMoedaBR(order?.total_amount)}</div>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <div className="w-24">Qtd:</div>
          <div className="font-medium text-[#2E3137]">{order?.items_count} fotos</div>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <div className="w-24">Pagamento:</div>
          <div className="font-medium text-[#2E3137]">{order?.payment_method}</div>
        </div>
        {order?.status && (
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            <div className="w-24">Status:</div>
            <div
              className={`font-medium px-2 py-1 rounded text-sm w-fit ${
                formatarStatusPagamento(order.status).color
              }`}
            >
              {formatarStatusPagamento(order.status).label}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <div className="w-24">Data e hora:</div>
          <div className="font-medium text-[#2E3137]">{formatarDataHoraBR(order?.created_at)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px] mt-8">
        {order?.items?.map((item) => (
          <div key={item.id} className="rounded-xl h-[330px] w-full relative overflow-hidden">
            <img 
              src={item.photo?.file_path || maratona} 
              alt="Foto da maratona" 
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

    </main>
  );
}

export default DetailsPayment;