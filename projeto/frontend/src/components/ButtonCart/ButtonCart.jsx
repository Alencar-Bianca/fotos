/* eslint-disable react/prop-types */
import { FiShoppingCart } from "react-icons/fi";
import { Link } from "react-router-dom";
import { LuShoppingCart } from "react-icons/lu";

function ButtonCart({ count }) {
  const isDisabled = count === 0;

  return (
    <div className="fixed right-8 bottom-8 z-40">
      <Link
        to={isDisabled ? "#" : "/pagamento"}
        className={`text-lg rounded-xl py-5 px-7 font-medium transition duration-300 flex items-center gap-4 ${
          isDisabled
            ? "bg-[#ECECED] text-[#A8A9AE] cursor-not-allowed"
            : "text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B]"
        }`}
      >
        {isDisabled ? (
          <FiShoppingCart className="text-2xl" />
        ) : (
          <LuShoppingCart className="text-2xl" />
        )}
        <span>Ver carrinho ({count})</span>
      </Link>
    </div>
  );
}

export default ButtonCart;
