import { useState } from "react";
import { FaRegCommentDots } from "react-icons/fa6";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import Search from "../../components/Inputs/Search/Search";
import foto from "../../assets/fotoRecent1.png";

function PopularPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [likes, setLikes] = useState({});
  const postsPerPage = 12;

  const allPhotos = Array.from({ length: 17 }).map((_, i) => ({
    id: i + 1,
    img: foto,
    likes_count: Math.floor(Math.random() * 100),
    comments_count: Math.floor(Math.random() * 50),
    description: `Foto incrível número ${i + 1}`,
    city: i % 2 === 0 ? "São Paulo" : "Rio de Janeiro",
    date: i % 2 === 0 ? "06/2024" : "07/2024",
    photographer: {
      user: {
        name: `Fotógrafo ${i + 1}`,
      },
    },
  }));

  const handleLike = (photoId) => {
    setLikes((prev) => ({
      ...prev,
      [photoId]: !prev[photoId],
    }));
  };

  const filteredPhotos = allPhotos.filter((photo) =>
    photo.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPhotos.length / postsPerPage);
  const currentPhotos = filteredPhotos.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );

  return (
    <main className="container mx-auto px-6 mt-[120px] md:mt-[170px] mb-20">
      <h1 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold mb-4 md:mb-8">
        Imagens Populares
      </h1>

      <div className="mb-10 md:mb-20 w-full max-w-xl">
        <Search
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Buscar por descrição ou fotógrafo..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-2 space-y-2">
        {currentPhotos.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 text-lg py-10">
            Nenhuma imagem encontrada.
          </div>
        ) : (
          currentPhotos.map((photo) => (
            <div
              key={photo.id}
              className="relative group cursor-pointer h-full max-h-[480px]"
            >
              <img
                src={photo.img}
                alt={`Foto de ${photo.photographer.user.name}`}
                className="w-full h-full object-cover rounded-md transition duration-300"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-md" />

              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center gap-4">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className="p-2 rounded-full hover:bg-black/40 transition-all duration-300 cursor-pointer"
                    onClick={() => handleLike(photo.id)}
                  >
                    {likes[photo.id] ? (
                      <FaHeart className="text-red-500 text-xl" />
                    ) : (
                      <FaRegHeart className="text-white text-xl" />
                    )}
                  </div>
                  <p className="text-white text-sm">
                    {photo.likes_count + (likes[photo.id] ? 1 : 0)}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 rounded-full hover:bg-black/40 transition-all duration-300 cursor-pointer">
                    <FaRegCommentDots className="text-white text-xl" />
                  </div>
                  <p className="text-white text-sm">{photo.comments_count}</p>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 text-white">
                <p className="text-lg font-semibold mb-1">
                  {photo.photographer.user.name}
                </p>
                <p className="text-sm">{photo.description}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {filteredPhotos.length > 0 && (
        <div className="mt-8 md:mt-16 flex items-center justify-between">
          <p className="text-sm text-[#69696b]">
            Página {currentPage} de {totalPages} • {filteredPhotos.length} imagens no total
          </p>
          <div className="flex gap-1.5">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default PopularPage;
