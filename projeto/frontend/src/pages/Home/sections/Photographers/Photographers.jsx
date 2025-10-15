import PerfilPhotographers from "./PerfilPhotographers/PerfilPhotographers";

function Photographers() {
  return (
    <section className="container mx-auto px-6 mt-28">
      <div className="flex items-center justify-between mb-10 md:mb-16">
        <h2 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold">
          Fotógrafos
        </h2>
        <a
          href="/fotografos"
          className="text-sm md:text-base relative text-[#2686EA] py-1.5 inline-block after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#2686EA] after:transition-all after:duration-300 hover:after:w-full"
        >
          Explore todos os fotógrafos
        </a>
      </div>

      <PerfilPhotographers/>
    </section>
  );
}

export default Photographers;
