import Button from "../../../../components/Button/Button";
import { FaArrowRightLong } from "react-icons/fa6";

function Cta() {
  return (
    <section className="bg-[#FFD60A] my-28 h-[450px] relative overflow-hidden">
      <div className="relative z-30 container mx-auto flex flex-col items-center justify-center gap-8 h-full">
        <h3 className="text-[#1B1D21] text-2xl md:text-[32px] w-full max-w-[890px] text-center">
          Crie seu portfólio online e comece a vender suas fotos e álbuns de
          forma fácil e profissional. Com nossa plataforma, você tem total
          controle sobre seus preços, pedidos e exposição, sem burocracia.
        </h3>
        <Button
          href="/cadastrar"
          className="group text-base text-[#353535] bg-white rounded-xl px-6 py-4 flex items-center gap-3 transition-all duration-300 hover:bg-[#f0f0f0]"
        >
          <span>SEJA UM FOTÓGRAFO</span>
          <FaArrowRightLong className="transform transition-transform duration-300 group-hover:translate-x-2" />
        </Button>
      </div>

      <div className="w-[365px] h-[365px] lg:w-[565px] lg:h-[565px] absolute bg-[#FFFFFF26] left-[-70px] bottom-[-150px] lg:left-[-140px] leg:bottom-[-250px] rounded-full"></div>
      <div className="w-[365px] h-[365px] lg:w-[565px] lg:h-[565px] absolute bg-[#FFFFFF26] right-[-70px] top-[-150px]  lg:right-48 lg:top-[-250px] rounded-full"></div>
    </section>
  );
}

export default Cta;
