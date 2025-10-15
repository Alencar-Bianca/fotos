/* eslint-disable react/prop-types */
function CartBottomBar({ count, onCancel, onAddToCart }) {
  return (
    <div className="fixed bottom-0 bg-white border-t border-gray-200 w-full z-40">
      <div className="container mx-auto px-6 flex items-center justify-between py-8">
        <div className="flex items-start sm:items-center sm:gap-4 flex-col sm:flex-row">
          <p className="text-lg font-semibold text-[#333]">
            {count} {count === 1 ? "foto selecionada" : "fotos selecionadas"}
          </p>
          <button
            onClick={onCancel}
            className="text-sm md:text-base font-semibold relative text-[#2686EA] py-1.5 inline-block after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#2686EA] after:transition-all after:duration-300 hover:after:w-full cursor-pointer"
          >
            Cancelar seleção
          </button>
        </div>
        <button
          onClick={onAddToCart}
          className="rounded-xl py-3 px-5 text-base font-medium transition duration-300 text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B] cursor-pointer sm:flex sm:gap-1"
        >
          Adicionar <span className="hidden sm:flex">ao carrinho</span>
        </button>
      </div>
    </div>
  );
}

export default CartBottomBar;
