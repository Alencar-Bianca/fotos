/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { IoMdCloudUpload } from "react-icons/io";

function UploadCapa({ onChange, initialImage }) {
  const [file, setFile] = useState(null);

  const previewSrc = useMemo(() => {
    if (file?.preview) return file.preview;
    if (initialImage) return initialImage;
    return null;
  }, [file, initialImage]);

  const onDrop = useCallback(
    (acceptedFiles) => {
      const uploadedFile = acceptedFiles[0];
      if (!uploadedFile) return;

      const fileWithPreview = Object.assign(uploadedFile, {
        preview: URL.createObjectURL(uploadedFile),
      });

      setFile(fileWithPreview);
      onChange(fileWithPreview); 
    },
    [onChange]
  );

  const removeImage = (e) => {
    if (e) e.stopPropagation();

    if (file?.preview) URL.revokeObjectURL(file.preview);
    setFile(null);
    onChange(null); 
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });


  useEffect(() => {
    return () => {
      if (file?.preview) URL.revokeObjectURL(file.preview);
    };
  }, [file]);

  return (
    <div className="p-6">
      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-300 rounded-md min-h-56 h-auto flex flex-col justify-center items-center gap-3 bg-[#FAFAFC] cursor-pointer transition hover:border-[#2686EA] p-4"
      >
        <input {...getInputProps()} />

        {previewSrc ? (
          <div className="flex flex-col items-center gap-2 w-full">
            <img
              src={previewSrc}
              alt="Capa do álbum"
              className="max-h-60 object-contain rounded-md"
            />

            {file && (
              <button
                onClick={removeImage}
                className="text-sm text-red-500 underline hover:text-red-700 transition"
              >
                Remover imagem selecionada
              </button>
            )}
            <p className="text-xs text-[#7A838E]">
              Clique/solte outra imagem para substituir.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-2 w-16 h-16 flex justify-center items-center rounded-full border border-gray-300">
              <IoMdCloudUpload className="text-4xl text-[#333]" />
            </div>
            <p className="text-[#7A838E] text-base md:text-2xl text-center">
              Arraste e solte uma imagem aqui ou clique para fazer upload
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default UploadCapa;
