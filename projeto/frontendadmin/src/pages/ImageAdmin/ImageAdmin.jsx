/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Menu from "../../layouts/Menu/Menu";
import { fetchDados } from "../../../../frontend/src/utils/service/http";

function ImageAdmin() {
  const [images, setImages] = useState([]);

  useEffect(() => {
    const getLatestSales = async () => {
      try {
        const response = await fetchDados("/photos/all");
        console.log("response", response);
        setImages(response);
      } catch (error) {
        console.error(
          "Erro ao buscar dados:",
          error.response?.data?.message || error.message
        );
      }
    };

    getLatestSales();
  }, []);

  // converter bytes -> MB
  const toMB = (bytes) =>
    bytes ? (bytes / (1024 * 1024)).toFixed(2) + " MB" : "-";

  return (
    <section className="flex items-start gap-10 flex-col lg:flex-row min-h-screen bg-gray-50">
      <Menu />
      <div className="flex flex-col gap-8 w-full p-6 max-w-[1535px] mt-[3rem] lg:mt-0 lg:ml-[20rem]">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Gerenciamento de Imagens
          </h1>
          <p className="text-gray-600">
            Visualize todas as imagens cadastradas na plataforma.
          </p>
        </div>

        {/* Cards resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Total</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {images.length}
            </p>
            <span className="text-sm text-gray-500">Imagens cadastradas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">
              Tamanho Total
            </h2>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {toMB(images.reduce((acc, img) => acc + (img.size || 0), 0))}
            </p>
            <span className="text-sm text-gray-500">Armazenamento</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">
              Todas as Imagens
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Título
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Preview
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Tamanho
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Dimensões
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Data de Upload
                  </th>
                </tr>
              </thead>
              <tbody>
                {images.map((image) => (
                  <tr
                    key={image.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium">
                      {image.title || image.public_id}
                    </td>
                    <td className="px-4 py-3 text-blue-600">
                      <a
                        href={image.original_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Ver imagem
                      </a>
                    </td>
                    <td className="px-4 py-3">{toMB(image.size)}</td>
                    <td className="px-4 py-3">
                      {image.width && image.height
                        ? `${image.width}x${image.height}`
                        : "-"}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(image.created_at).toLocaleDateString("pt-BR")}
                    </td>
                  </tr>
                ))}
                {images.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="text-center text-gray-500 py-6"
                    >
                      Nenhuma imagem encontrada
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ImageAdmin;
