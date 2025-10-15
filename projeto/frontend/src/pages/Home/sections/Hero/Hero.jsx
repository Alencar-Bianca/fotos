import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import heroImg from "../../../../assets/bgHero.avif";
import { fetchDados } from "../../../../utils/service/http";

function Hero() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const img = new Image();
    img.src = heroImg;
    img.onload = () => setImageLoaded(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchResults([]);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSearchResults = async (term) => {
    try {
      const res = await fetchDados(
        `/user/search-home?term=${encodeURIComponent(term)}`
      );
      const resp = res?.results ?? [];
      setSearchResults(resp);
    } catch (error) {
      console.error("Erro na busca:", error);
    }
  };

  useEffect(() => {
    if (typingTimeout) clearTimeout(typingTimeout);

    if (searchTerm.trim().length > 0) {
      const timeout = setTimeout(() => {
        fetchSearchResults(searchTerm);
      }, 500);
      setTypingTimeout(timeout);
    } else {
      setSearchResults([]);
    }
  }, [searchTerm]);

  return (
    <main className="relative h-screen min-h-[800px] w-full overflow-hidden">
      <div className="absolute inset-0 bg-gray-900">
        {imageLoaded ? (
          <img
            src={heroImg}
            alt="Pessoas praticando atividades ao ar livre"
            className="w-full h-full object-cover"
            loading="eager"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 animate-pulse"></div>
        )}
      </div>

      <div className="absolute inset-0 bg-black/30"></div>

      <div className="relative z-10 container mx-auto px-6 flex flex-col items-center justify-center gap-6 sm:gap-12 h-full">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] w-full max-w-[741px] text-center font-semibold text-white leading-tight">
          Encontre e compre suas fotos praticando suas atividades favoritas.
        </h1>

        <div ref={searchRef} className="w-full max-w-[600px]">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="w-5 h-5 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              className="w-full bg-white text-base px-4 py-4 sm:py-[18px] pl-10 rounded-2xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
              placeholder="Pesquise por fotógrafo, evento ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults.length > 0) {
                  const first = searchResults[0];
                  if (first.navigate_to) navigate(first.navigate_to);
                }
              }}
            />
          </div>

          {searchResults.length > 0 && (
            <ul className="mt-1 bg-white rounded-2xl shadow w-full max-w-[600px] overflow-hidden">
              {searchResults.map((result, index) => (
                <li
                  key={index}
                  className="p-4 hover:bg-gray-100 cursor-pointer"
                  onClick={() => {
                    if (result.navigate_to) {
                      navigate(result.navigate_to);
                    }
                  }}
                >
                  <div className="text-sm font-medium text-gray-900">
                    {result.label}
                  </div>
                  {result.sublabel && (
                    <div className="text-xs text-gray-500">
                      {result.sublabel}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}

export default Hero;
