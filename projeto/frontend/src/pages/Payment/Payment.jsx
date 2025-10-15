/* eslint-disable no-unused-vars */
import { MdKeyboardArrowLeft } from "react-icons/md";
import { IoMdCloseCircleOutline } from "react-icons/io";
import Input from "../../components/Inputs/Input/Input";
import { useEffect, useState } from "react";
import { deleteDados, fetchDados, postDados } from "../../utils/service/http";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import { QRCodeSVG } from "qrcode.react";
import { FiCopy } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Cards from "react-credit-cards-2";
import "react-credit-cards-2/dist/es/styles-compiled.css";
import ImageModal from "../../components/ImageModal/ImageModal";
import logo from "../../assets/logo.png";

function Payment() {
  const [paymentMethod, setPaymentMethod] = useState("pix");
  const [clienteNome, setClienteNome] = useState("");
  const [clienteSobrenome, setClienteSobrenome] = useState("");
  const [clienteTelefone, setClienteTelefone] = useState("");
  const [clienteEmail, setClienteEmail] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [cardCpfCnpj, setCardCpfCnpj] = useState("");
  const [totalAmount, setTotalAmount] = useState(0);
  const [showPixModal, setShowPixModal] = useState(false);
  const [pixCode, setPixCode] = useState("");
  const [pixCopyCode, setPixCopyCode] = useState("");
  const [orderPublicId, setOrderPublicId] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [focus, setFocus] = useState("");
  const [mobileStep, setMobileStep] = useState(1);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const userId = localStorage.getItem("userId");
  const [cartItems, setCartItems] = useState([]);
  const baseURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);

  const openImageModal = (index) => {
    setCurrentIndex(index);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function formatCpfCnpj(value) {
    const digits = value.replace(/\D/g, "").slice(0, 14);
    if (digits.length <= 11) {
      return digits
        .replace(/^(\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
    } else {
      return digits
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3/$4")
        .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, "$1.$2.$3/$4-$5");
    }
  }

  useEffect(() => {
    const total = cartItems.reduce((acc, item) => acc + Number(item?.price || 0), 0);
    setTotalAmount(total);
  }, [cartItems]);

  useEffect(() => {
    const getItemCart = async () => {
      try {
        const response = await fetchDados(`/cart/user/${userId}`);
        const carts = response.carts.carts;
        const mappedItems = (carts || []).map((item) => {
          const isPhoto = item.cartable_type === "App\\Models\\Photo";
          const isAlbum = item.cartable_type === "App\\Models\\Album";
          const unitPrice = Number(item?.cartable?.photoable.price ?? 0);
          return {
            id: item.cartable.id,
            title: item.cartable?.description || "Foto do evento",
            photographer_id: item.photographer_id,
            photographer: item.photographer
              ? {
                  ...item.photographer,
                  user: item.photographer.user,
                }
              : null,
            price: unitPrice,
            cartId: item.id,
            image: isPhoto
              ? item.cartable?.file_path || "caminho/para/imagem/default.jpg"
              : isAlbum
              ? `${baseURL}/docs/images/albums/cover/${
                  item.cartable?.photoable?.cover || "fotoRecent1.png"
                }`
              : "caminho/para/imagem/default.jpg",
          };
        });
        setCartItems(mappedItems);
      } catch (error) {
        console.error("Erro ao buscar itens do carrinho:", error);
      }
    };
    getItemCart();
  }, []);

  const checkout = async (e) => {
    e.preventDefault();
    const arrayDePhotoIds = cartItems
      .filter((item) => item.id)
      .map((item) => item.id);
    const photographerId = cartItems.find(
      (item) => item.photographer_id
    )?.photographer_id;

    if (paymentMethod === "pix") {
      const payload = {
        name: clienteNome,
        surname: clienteSobrenome,
        phone: clienteTelefone,
        email: clienteEmail,
        payment_method: paymentMethod,
        photographer_id: photographerId,
        photo_id: arrayDePhotoIds,
        user_id: userId,
        cpf_cnpj: cpfCnpj,
      };
      try {
        const response = await postDados(`/orders/checkout`, payload);
        if (response.success && response.data) {
          const pixData = response.data;
          setPixCode(pixData.qr_code);
          setPixCopyCode(pixData.qr_code);
          setShowPixModal(true);
          setOrderPublicId(response.order.id);
          setTransactionId(pixData.transaction_id);
          setTotalAmount(response.order.total_amount);
        } else {
          toast.error(response.message || "Erro ao gerar pagamento via Pix");
        }
      } catch (error) {
        toast.error("Erro ao finalizar pedido");
      }
      return;
    }

    const payload = {
      name: clienteNome,
      surname: clienteSobrenome,
      phone: clienteTelefone,
      email: clienteEmail,
      payment_method: paymentMethod,
      photographer_id: photographerId,
      photo_id: arrayDePhotoIds,
      user_id: userId,
      cpf_cnpj: cpfCnpj,
      card_holder_name: cardName,
      card_number: cardNumber.replace(/\s/g, ""),
      card_expiry_month: expiry.split("/")[0],
      card_expiry_year: "20" + expiry.split("/")[1],
      card_ccv: cvc,
    };

    try {
      const resp = await postDados(`/orders/checkout`, payload);
      if (resp.success) {
        toast.success("Pedido realizado com sucesso!");
        setTimeout(() => {
          navigate(`/pagamento/detalhes/${resp.order.id}`);
        }, 3000);
      }
      toast.error(resp.error);
    } catch (error) {
      toast.error("Erro ao finalizar pedido");
    }
  };

  useEffect(() => {
    let interval;
    const checkPaymentStatus = async () => {
      try {
        const response = await fetchDados(
          `/orders/verify-payment/${transactionId}`
        );
        if (response?.paid) {
          toast.success("Pagamento confirmado com sucesso!");
          setShowPixModal(false);
          navigate(`/pagamento/detalhes/${orderPublicId}`);
        }
      } catch (error) {
        console.error("Erro ao verificar status do pagamento:", error);
      }
    };
    if (showPixModal && orderPublicId) {
      setIsCheckingPayment(true);
      interval = setInterval(checkPaymentStatus, 7000);
    }
    return () => {
      clearInterval(interval);
      setIsCheckingPayment(false);
    };
  }, [showPixModal, orderPublicId]);

  const handleDeleteItem = async (itemId) => {
    try {
      await deleteDados(`/cart/delete/${itemId}`);
      setCartItems((prevItems) =>
        prevItems.filter((item) => item.cartId !== itemId)
      );
      toast.success("Item removido do carrinho!");
    } catch (error) {
      toast.error("Falha ao remover item do carrinho");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(pixCopyCode)
      .then(() => {
        toast.success("Código Pix copiado!");
      })
      .catch(() => {
        toast.error("Falha ao copiar código");
      });
  };

  function formatCardNumber(value) {
    return value
      .replace(/\D/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim()
      .slice(0, 19);
  }

  function formatExpiry(value) {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d{1,2})/, "$1/$2")
      .slice(0, 5);
  }

  function formatCVV(value) {
    return value.replace(/\D/g, "").slice(0, 4);
  }

  return (
    <div className="flex h-screen bg-[#f8f9fa]">
      {(!isMobile || mobileStep === 1) && (
        <div className="w-full flex flex-col items-start pl-56 pr-8 lg:pr-14 pt-28 bg-[#d1e7f738] overflow-y-auto max-lg:pl-4 max-lg:pt-20 max-lg:w-full">
          <div className="flex items-center gap-0.5 mb-10 max-md:mb-6">
            <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
            <a href="/" className="text-sm text-[#7A838E] font-normal">
              Voltar
            </a>
          </div>

          <div className="mb-10 max-md:mb-6 flex items-center justify-between w-full">
            <h1 className="text-[#2E3137] text-2xl font-semibold ">
              Seu carrinho
            </h1>
            <a href="/">
              <img src={logo} alt="Imagem da logo" className="w-14 lg:w-20" />
            </a>
          </div>

          {cartItems.length > 0 ? (
            cartItems.map((item, index) => (
              <div key={item.id} className="mb-8 md:mb-12 w-full">
                <div>
                  <p className="text-[#2E3137] text-lg mb-2 font-medium">
                    {item.photographer?.user?.name}
                  </p>
                  <p>
                    <span className="text-[#575758]">1 foto</span>
                    <span className="text-[#575758]">
                      {" "}
                      - R$ {(item.price ?? 0).toFixed(2).replace(".", ",")}
                    </span>
                  </p>
                </div>

                <div className="mt-6 max-md:mt-4">
                  <p className="text-[#575758] mb-3">Fotos</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="cursor-pointer"
                        onClick={() => openImageModal(index)}
                      >
                        <img
                          src={item.image}
                          alt={`Imagem de ${item.title}`}
                          className="rounded-md w-14 object-cover h-14"
                        />
                      </div>
                      <p className="text-lg text-[#2E3137] font-medium">
                        R$ {(item.price ?? 0).toFixed(2).replace(".", ",")}
                      </p>
                    </div>
                    <button
                      className="p-2 cursor-pointer group"
                      title="Remover"
                      onClick={() => handleDeleteItem(item.cartId)}
                    >
                      <IoMdCloseCircleOutline className="text-2xl text-[#575758] transition duration-300 group-hover:text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-[#A8A9AE] py-10">
              Seu carrinho está vazio
            </p>
          )}
        </div>
      )}

      {(!isMobile || mobileStep === 2) && (
        <div className="w-full p-8 overflow-y-auto mb-28 lg:mb-8 pr-32 2xl:pr-64 pl-24 pt-28 max-lg:pr-4 max-lg:pl-4 max-lg:pt-20 max-lg:w-full">
          <div className="max-w-2xl mx-auto">
            {isMobile && (
              <div className="flex items-center gap-0.5 mb-6">
                <button onClick={() => setMobileStep(1)}>
                  <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
                </button>
                <span className="text-sm text-[#7A838E] font-normal">
                  Voltar
                </span>
              </div>
            )}

            <h2 className="text-[#2E3137] font-semibold text-2xl mb-8 max-md:mb-6">
              Detalhes do pagamento
            </h2>

            <form>
              <Input
                label="E-mail Válido"
                type="email"
                placeholder="Digite um e-mail válido"
                htmlFor="email"
                id="email"
                value={clienteEmail}
                onChange={(e) => setClienteEmail(e.target.value)}
                required
              />

              <div className="grid lg:grid-cols-2 lg:gap-4 mt-4">
                <Input
                  label="Nome"
                  type="text"
                  placeholder="Digite seu nome"
                  htmlFor="name"
                  id="name"
                  value={clienteNome}
                  onChange={(e) => setClienteNome(e.target.value)}
                  required
                />
                <Input
                  label="Sobrenome"
                  type="text"
                  placeholder="Digite seu sobrenome"
                  htmlFor="secondName"
                  id="secondName"
                  value={clienteSobrenome}
                  onChange={(e) => setClienteSobrenome(e.target.value)}
                  required
                />
              </div>

              <div className="grid lg:grid-cols-2 lg:gap-4 lg:mt-4">
                <Input
                  label="Celular"
                  maskPhone={true}
                  type="text"
                  placeholder="Digite seu celular"
                  htmlFor="cellPhone"
                  id="cellPhone"
                  value={clienteTelefone}
                  onChange={(e) => setClienteTelefone(e.target.value)}
                  required
                />
              </div>

              <div className="mt-8 mb-6">
                <div className="flex border-b border-[#F1F1F4]">
                  <button
                    type="button"
                    className={`relative py-3 px-6 font-medium transition duration-300 cursor-pointer ${
                      paymentMethod === "pix"
                        ? "text-[#2686EA] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-[#2686EA]"
                        : "text-[#41454E] hover:text-[#2686EA]"
                    }`}
                    onClick={() => setPaymentMethod("pix")}
                  >
                    Pix
                  </button>
                  <button
                    type="button"
                    className={`relative py-3 px-6 font-medium transition duration-300 cursor-pointer ${
                      paymentMethod === "credit_card"
                        ? "text-[#2686EA] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-[#2686EA]"
                        : "text-[#41454E] hover:text-[#2686EA]"
                    }`}
                    onClick={() => setPaymentMethod("credit_card")}
                  >
                    Cartão de crédito
                  </button>
                </div>
              </div>

              {paymentMethod === "pix" && (
                <div className="mt-6">
                  <Input
                    label="Digite seu CPF/CNPJ"
                    type="text"
                    placeholder="000.000.000-00 ou 00.000.000/0000-00"
                    htmlFor="cpfCnpj"
                    id="cpfCnpj"
                    required
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                  />
                </div>
              )}

              {paymentMethod === "credit_card" && (
                <div>
                  <div className="mb-8">
                    <Cards
                      number={cardNumber}
                      name={cardName}
                      expiry={expiry}
                      cvc={cvc}
                      focused={focus}
                    />
                  </div>

                  <Input
                    label="Número do cartão"
                    type="tel"
                    id="cardNumber"
                    value={cardNumber}
                    placeholder="0000 0000 0000 0000"
                    onChange={(e) =>
                      setCardNumber(formatCardNumber(e.target.value))
                    }
                    onFocus={() => setFocus("number")}
                    required
                  />

                  <Input
                    label="Nome impresso no cartão"
                    type="text"
                    id="cardName"
                    value={cardName}
                    placeholder="Seu nome"
                    onChange={(e) => setCardName(e.target.value)}
                    onFocus={() => setFocus("name")}
                    required
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Validade"
                      type="text"
                      id="expiry"
                      value={expiry}
                      placeholder="MM/AA"
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      onFocus={() => setFocus("expiry")}
                      required
                    />
                    <Input
                      label="CVV"
                      type="text"
                      id="cvc"
                      value={cvc}
                      placeholder="123"
                      onChange={(e) => setCvc(formatCVV(e.target.value))}
                      onFocus={() => setFocus("cvc")}
                      required
                    />
                  </div>

                  <Input
                    label="Digite seu CPF/CNPJ"
                    type="text"
                    placeholder="000.000.000-00 ou 00.000.000/0000-00"
                    htmlFor="cpfCnpj"
                    id="cpfCnpj"
                    required
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                  />
                </div>
              )}

              {!isMobile && (
                <button
                  className="w-full mt-8 font-medium text-white bg-[#2686EA] px-4 py-3 rounded-md transition duration-300 hover:bg-[#0C60B8] cursor-pointer"
                  onClick={checkout}
                >
                  Avançar
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg z-10">
          <div className="flex justify-between items-center mb-2">
            <div>
              <p className="text-sm text-gray-600">Total:</p>
              <p className="text-lg font-semibold text-[#2E3137]">
                R$ {totalAmount.toFixed(2).replace(".", ",")}
              </p>
            </div>
            <button
              className="bg-[#2686EA] text-white px-6 py-3 rounded-md font-medium"
              onClick={mobileStep === 1 ? () => setMobileStep(2) : checkout}
            >
              {mobileStep === 1 ? "Avançar" : "Finalizar Pagamento"}
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center">
            {cartItems.length} {cartItems.length === 1 ? "item" : "itens"} no
            carrinho
          </p>
        </div>
      )}

      {showPixModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0000002f] bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold mb-4">Pagamento via Pix</h2>

            <div className="flex flex-col items-center mb-6">
              <QRCodeSVG
                value={pixCode}
                size={200}
                level="H"
                includeMargin={true}
                className="mb-4"
              />

              <p className="text-lg font-medium mb-2">
                Valor: R$ {totalAmount.toFixed(2).replace(".", ",")}
              </p>

              <div className="w-full mb-4">
                <p className="text-sm text-gray-500 mb-2">Código Pix:</p>
                <div className="bg-gray-100 p-3 rounded-md relative">
                  <p className="text-sm text-gray-700 break-all">
                    {pixCopyCode}
                  </p>
                </div>
              </div>

              <button
                onClick={copyToClipboard}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <FiCopy size={18} />
                <span>Copiar código Pix</span>
              </button>

              <p className="text-sm text-gray-500 mt-4 text-center">
                Escaneie o QR Code ou copie o código para pagar via Pix. O
                pagamento é processado instantaneamente.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowPixModal(false);
                  navigate(`/pagamento/detalhes/${orderPublicId}`);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
              >
                Fechar
              </button>
              <button
                onClick={() => {
                  setShowPixModal(false);
                  toast.success("Pagamento confirmado com sucesso!");
                  navigate(`/pagamento/detalhes/${orderPublicId}`);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
              >
                Já paguei
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageModal
        isOpen={isImageModalOpen}
        onClose={closeImageModal}
        images={cartItems.map((item) => ({
          id: item.id,
          file_path: item.image,
          alt: item.title,
          photographer_id: item.photographer_id,
        }))}
        initialIndex={currentIndex}
      />

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default Payment;
