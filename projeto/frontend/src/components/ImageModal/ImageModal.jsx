import { useEffect, useState, useRef } from "react";
import { IoMdClose } from "react-icons/io";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { FiShoppingCart } from "react-icons/fi";

function ImageModal({
  isOpen,
  onClose,
  images = [],
  initialIndex = 0,
  onToggleCart,
  cartItems = [],
  albumPrice = 0
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [startX, setStartX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const imageRef = useRef(null);
  
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setCurrentIndex(initialIndex);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, initialIndex]);

  const handleTouchStart = (e) => {
    setStartX(e.touches ? e.touches[0].clientX : e.clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;

    const currentX = e.touches ? e.touches[0].clientX : e.clientX;
    const diff = startX - currentX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        handleNext(e);
      } else {
        handlePrev(e);
      }
      setIsDragging(false);
    }
  };
  console.log('images', images);
  
  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  if (!isOpen || !images || images.length === 0) return null;

  const currentImage = images[currentIndex];
  console.log("IMAGEM ATUAL NO MODAL:", currentImage);

  if (!currentImage) return null;

  const isInCart = cartItems.includes(currentImage.id);

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleToggleCart = (e) => {
    e.stopPropagation();
    if (onToggleCart) {
      onToggleCart(currentImage.id, currentImage.photographer_id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000e3] p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full h-full flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white rounded-full p-2 hover:bg-opacity-70 transition-colors cursor-pointer z-30 bg-[#696969] hover:bg-[#3f3f3f]"
        >
          <IoMdClose size={26} />
        </button>

        <div className="relative flex items-center justify-center lg:w-full">
          {images.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 text-white p-3 bg-[#696969] rounded-full hover:bg-[#3f3f3f] z-20 cursor-pointer transition duration-300"
              >
                <FaArrowLeft size={22} />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 md:right-4 top-1/2 transform -translate-y-1/2 text-white p-3 bg-[#696969] rounded-full hover:bg-[#3f3f3f] z-20 cursor-pointer transition duration-300"
              >
                <FaArrowRight size={22} />
              </button>
            </>
          )}

          <div
            className="flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleTouchStart}
            onMouseMove={handleTouchMove}
            onMouseUp={handleTouchEnd}
            onMouseLeave={handleTouchEnd}
          >
            <img
              ref={imageRef}
              src={currentImage.file_path}
              alt={currentImage.alt || "Imagem ampliada"}
              className="max-w-[90%] max-h-[80vh] object-contain rounded-lg transition-all duration-300 select-none"
              draggable="false"
            />
          </div>
        </div>

        <button
          onClick={handleToggleCart}
          className={`mt-6 px-6 py-3 rounded-lg flex items-center gap-2 font-medium transition-colors duration-200 cursor-pointer ${
            isInCart
              ? "bg-[#FFD60A] text-[#333]"
              : "bg-[#ffffff2a] text-white hover:bg-[#ffffff3f]"
          }`}
        >
          <FiShoppingCart size={20} />
          {isInCart
            ? "Remover do carrinho"
            : `Adicionar ao carrinho — R$ ${albumPrice }`}
        </button>
      </div>
    </div>
  );
}

export default ImageModal;
