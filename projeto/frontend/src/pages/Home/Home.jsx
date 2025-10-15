/* eslint-disable no-unused-vars */
import ModalGallery from "../../layouts/Modal/ModalGallery/ModalGallery";
import Cta from "./sections/Cta/Cta";
import Feedback from "./sections/Feedback/Feedback";
import Hero from "./sections/Hero/Hero";
import Photographers from "./sections/Photographers/Photographers";
import Popular from "./sections/Popular/Popular";
import Recent from "./sections/Recent/Recent";

function Home() {
  return (
    <>
      <Hero />
      <Recent />
      <Popular />
      <Photographers />
      <Cta />
      <Feedback />
      {/* <ModalGallery /> */}
    </>
  );
}

export default Home;
