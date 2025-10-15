/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import popular14 from "../../assets/popular/popular14.jpg";
import { fetchDados, postDados } from "../../utils/service/http";
import { formatarMoedaBR } from "../../utils/func/formatters";

function MyPurchases() {
  const [orders, setOrders] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetchDados('/orders/my-orders'); 
        setOrders(response.orders || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      }
    };

    fetchOrders();
  }, []);

  const downloadImage = async (orderId) => {
    const storageKey = `download_link_${orderId}`;
    const cached = localStorage.getItem(storageKey);

    if (cached) {
      const parsed = JSON.parse(cached);
      const now = Date.now();

      if (now < parsed.expiresAt) {
        triggerDownload(parsed.link);
        return;
      } else {
        localStorage.removeItem(storageKey);
      }
    }

    try {
      setLoadingId(orderId);

      const response = await postDados('/orders/download-photos-link', { orderId });

      if (response.success && response.link) {
        const expiresAt = Date.now() + 60 * 60 * 1000; 
        localStorage.setItem(storageKey, JSON.stringify({
          link: response.link,
          expiresAt
        }));
        triggerDownload(response.link);
      } else {
        alert('Erro ao gerar link de download');
      }
    } catch (err) {
      console.error('Erro ao baixar imagem:', err);
      alert('Erro ao gerar link de download');
    } finally {
      setLoadingId(null);
    }
  };

  const triggerDownload = (url) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fotos.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  console.log(orders);
  
  return (
    <main className="container mx-auto px-6 mt-[120px] md:mt-[170px] mb-[78px]">
      <div className="border-b border-b-[#F1F1F4] mb-12">
        <p className="text-[#1B1D21] font-medium pb-4 block w-max">
          Minhas compras
        </p>
      </div>

      <div>
        {orders.length === 0 && (
          <p className="text-gray-500">Você ainda não possui compras.</p> 
        )}
        {orders.map((order) => (  
          <div key={order.id} className="flex items-center gap-4 justify-between mb-6">
            <div className="flex items-center gap-4">
              <div>
                <img
                  src={order?.items[0]?.photo?.preview_url || popular14}
                  alt="Imagem do produto"
                  className="w-20 h-20 rounded-md object-cover object-center"
                />
              </div>
              <div className="flex flex-col">
                <p className="text-[#333] font-semibold"> {order.created_at
                    ? new Date(order.created_at).toLocaleDateString()
                    : ""}</p>
                <p className="text-gray-600">{formatarMoedaBR(order.total_amount) }</p>
              </div>
            </div>
            <button 
              onClick={() => downloadImage(order.id)}
              className="border rounded-md w-max p-2 font-semibold cursor-pointer transition duration-300 text-[#2686EA] border-[#2686EA] hover:bg-[#2685ea3b]"
            >
              Baixar imagens
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default MyPurchases;