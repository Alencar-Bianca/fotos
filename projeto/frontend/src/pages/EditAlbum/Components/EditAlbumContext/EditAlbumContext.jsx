// AlbumContext.js
import { createContext, useContext, useState } from "react";

const AlbumContext = createContext();

export function useAlbum() {
  return useContext(AlbumContext);
}

export function AlbumProvider({ children }) {
  const [albumData, setAlbumData] = useState({
    status: "public",
  });

  const updateAlbumData = (newData) => {
    setAlbumData((prev) => ({ ...prev, ...newData }));
  };

  return (
    <AlbumContext.Provider value={{ albumData, updateAlbumData }}>
      {children}
    </AlbumContext.Provider>
  );
}
