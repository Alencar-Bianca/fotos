import { useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import photographer1 from "../../assets/photographer1.png";
import foto from "../../assets/fotoRecent1.png";

function PagePost() {
  const { id } = useParams();

  const post = {
    id,
    description:
      "Este é um post de exemplo com várias imagens. Veja como ele se comporta no layout individual.",
    images: [
      foto,
      foto,
      foto,
    ],
    photographer: {
      user: {
        name: "Lucas Moretti",
        profile_photo_url: photographer1,
      },
      city: "São Paulo",
      state: "SP",
    },
    created_at: new Date().toISOString(),
  };

  return (
    <main className="container mx-auto px-6 mt-[120px] md:mt-[170px] mb-[78px] w-full lg:max-w-[680px]">
      <div className="rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={post.photographer?.user?.profile_photo_url ?? photographer1}
              alt="Imagem do fotógrafo"
              className="rounded-full w-12 h-12 border border-[#F1F1F4]"
            />
            <div>
              <p className="text-[#2E3137] font-medium mb-1">
                {post.photographer?.user?.name ?? "Fotógrafo"}
              </p>
              <p className="text-[#A8A9AE] text-sm">
                {post.photographer?.city ?? "Cidade"},{" "}
                {post.photographer?.state ?? "UF"}
              </p>
            </div>
          </div>
          <p className="text-[#A8A9AE] text-sm">
            {new Date(post.created_at).toLocaleDateString()}
          </p>
        </div>

        <p className="mt-6 text-[#41454E] whitespace-pre-wrap">
          {post.description}
        </p>

        {post.images?.length > 0 && (
          <div className="mt-4">
            {post.images.length > 1 ? (
              <Swiper spaceBetween={10} slidesPerView={1}>
                {post.images.map((img, idx) => (
                  <SwiperSlide key={idx}>
                    <img
                      src={img}
                      alt={`slide-${idx}`}
                      className="rounded w-full h-auto lg:h-full lg:max-h-[600px] object-cover"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <img
                src={post.images[0]}
                alt="Imagem única"
                className="rounded w-full h-auto"
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default PagePost;
