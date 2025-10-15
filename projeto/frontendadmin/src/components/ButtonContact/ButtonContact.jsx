"use client";
import { LuPawPrint } from "react-icons/lu";

function ButtonContact() {
  return (
    <a
      href="/contato"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 md:bottom-8 right-4 md:right-8 bg-[#206EF6] text-[#fff] px-4 py-3 rounded-full md:text-lg shadow-lg hover:bg-[#0041b1] transition duration-300 z-40 flex items-center gap-2"
    >
      <LuPawPrint className="text-2xl"/>
      <span>Contato</span>
    </a>
  );
}

export default ButtonContact;
