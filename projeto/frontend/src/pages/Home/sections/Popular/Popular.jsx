import PopularPosts from "./PopularPosts/PopularPosts";

function Popular() {
  return (
    <section className="mt-28">
      <div className="container mx-auto px-6 flex items-center justify-between mb-10 md:mb-14">
        <h2 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold">
          Populares
        </h2>
        <a href="/populares" className="text-sm md:text-base relative text-[#2686EA] py-1.5 inline-block after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#2686EA] after:transition-all after:duration-300 hover:after:w-full">
            Explore todas as fotos populares
        </a>
      </div>

      <PopularPosts />
    </section>
  );
}

export default Popular;
