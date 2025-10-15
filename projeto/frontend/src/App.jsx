import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import Footer from "./layouts/Footer/Footer";
import Header from "./layouts/Header/Header";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import Register from "./pages/Register/Register";
import SearchPhoto from "./pages/SearchPhoto/SearchPhoto";
import ProfileAlbum from "./pages/Profile/ProfileAlbum/ProfileAlbum";
import ProfileEvents from "./pages/Profile/ProfileEvents/ProfileEvents";
import ProfileActivit from "./pages/Profile/ProfileActivit/ProfileActivit";
import ProfileAbout from "./pages/Profile/ProfileAbout/ProfileAbout";
import AlbumPhotographer from "./pages/AlbumPhotographer/AlbumPhotographer";
import MyPurchases from "./pages/MyPurchases/MyPurchases";
import SalesPanel from "./pages/MyPanel/SalesPanel/SalesPanel";
import MakeWithdrawal from "./pages/MyPanel/MakeWithdrawal/MakeWithdrawal";
import MyAlbum from "./pages/MyPanel/MyAlbum/MyAlbum";
import InformationAlbum from "./pages/MyPanel/CreateAlbum/Components/InformationAlbum/InformationAlbum";
import PrivacyAlbum from "./pages/MyPanel/CreateAlbum/Components/PrivacyAlbum/PrivacyAlbum";
import AddPhotoAlbum from "./pages/MyPanel/CreateAlbum/Components/AddPhotoAlbum/AddPhotoAlbum";
import PricesAndDiscountsAlbum from "./pages/MyPanel/CreateAlbum/Components/PricesAndDiscountsAlbum/PricesAndDiscountsAlbum";
import PhotoAlbum from "./pages/MyPanel/CreateAlbum/Components/PhotoAlbum/PhotoAlbum";
import EditAbout from "./pages/MyPanel/EditAbout/EditAbout";
import ActiveCarts from "./pages/MyPanel/ActiveCarts/ActiveCarts";
import { AlbumProvider } from "./pages/MyPanel/CreateAlbum/Components/AlbumContext/AlbumContext";
import ProfileActivitUser from "./pages/ProfileUser/ProfileActivitUser/ProfileActivitUser";
import ProfileFollowUser from "./pages/ProfileUser/ProfileFollowUser/ProfileFollowUser";
import ProfileInformationUser from "./pages/ProfileUser/ProfileInformationUser/ProfileInformationUser";
import Payment from "./pages/Payment/Payment";
import AllEvents from "./pages/Events/AllEvents/AllEvents";
import MyEvents from "./pages/Events/MyEvents/MyEvents";
import InformationEvents from "./pages/Events/InformationEvents/InformationEvents";
import AddPhotoEvents from "./pages/Events/AddPhotoEvents/AddPhotoEvents";
import PhotoEvent from "./pages/Events/PhotoEvent/PhotoEvent";
import Pendente from "./pages/Events/Pendente/Pendente";
import AlbumFolder from "./pages/AlbumFolder/AlbumFolder";
import EventPage from "./pages/Events/EventPage/EventPage";
import Colaboration from "./pages/MyPanel/CreateAlbum/Components/Colaboration/Colaboration";
import PopularPage from "./pages/PopularPage/PopularPage";
import PhotographerPage from "./pages/PhotographerPage/PhotographerPage";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import DetailsPayment from "./pages/DetailsPayment/DetailsPayment";
import About from "./pages/About/About";
import Terms from "./pages/Terms/Terms";
import Policy from "./pages/Policy/Policy";
import PagePost from "./pages/PagePost/PagePost";
import EditAddPhotoAlbum from "./pages/EditAlbum/Components/EditAddPhotoAlbum/EditAddPhotoAlbum";
import EditColaboration from "./pages/EditAlbum/Components/EditColaboration/EditColaboration";
import EditInformationAlbum from "./pages/EditAlbum/Components/EditInformationAlbum/EditInformationAlbum";
import EditPricesAndDiscountsAlbum from "./pages/EditAlbum/Components/EditPricesAndDiscountsAlbum/EditPricesAndDiscountsAlbum";
import EditPrivacyAlbum from "./pages/EditAlbum/Components/EditPrivacyAlbum/EditPrivacyAlbum";
import EditPhotoAlbum from "./pages/EditAlbum/Components/EditPhotoAlbum/EditPhotoAlbum";
import EditInformationEvents from "./pages/Events/EditEvents/EditInformationEvents/EditInformationEvents";
import EditPendente from "./pages/Events/EditEvents/EditPendente/EditPendente";
import EditAddPhotoEvents from "./pages/Events/EditEvents/EditAddPhotoEvents/EditAddPhotoEvents";
import EditPhotoEvent from "./pages/Events/EditEvents/EditPhotoEvent/EditPhotoEvent";
import EventFolder from "./pages/EventFolder/EventFolder";
// import { useEffect } from "react";

function AppContent() {
  const location = useLocation();

  // useEffect(() => {
  //   const onKeyDown = (e) => {
  //     if (e.key === "F12") e.preventDefault();
  //     if (e.ctrlKey && e.shiftKey && ["i", "j"].includes(e.key.toLowerCase()))
  //       e.preventDefault();
  //     if (e.ctrlKey && ["u", "s"].includes(e.key.toLowerCase()))
  //       e.preventDefault();
  //     if (e.key === "PrintScreen") e.preventDefault();
  //   };

  //   const onContextMenu = (e) => {
  //     e.preventDefault();
  //   };

  //   const intervalId = setInterval(() => {
  //     const threshold = 160;
  //     if (
  //       window.outerWidth - window.innerWidth > threshold ||
  //       window.outerHeight - window.innerHeight > threshold
  //     ) {
  //       alert("Por favor, não abra o inspetor!");
  //     }
  //   }, 1000);

  //   document.addEventListener("keydown", onKeyDown);
  //   document.addEventListener("contextmenu", onContextMenu);

  //   return () => {
  //     document.removeEventListener("keydown", onKeyDown);
  //     document.removeEventListener("contextmenu", onContextMenu);
  //     clearInterval(intervalId);
  //   };
  // }, []);

  const isLoginPage =
    location.pathname === "/entrar" ||
    location.pathname === "/redefinir-senha" ||
    location.pathname === "/cadastrar" ||
    location.pathname === "/painel-de-vendas" ||
    location.pathname === "/efetuar-saque" ||
    location.pathname === "/meus-albuns" ||
    location.pathname === "/criar-album" ||
    location.pathname === "/criar-album/informacoes" ||
    location.pathname === "/criar-album/privacidade" ||
    location.pathname === "/criar-album/fotos" ||
    location.pathname === "/criar-album/precos-descontos" ||
    location.pathname === "/criar-album/fotos/adicionar-fotos" ||
    location.pathname === "/editar-perfil" ||
    location.pathname === "/carrinhos-ativos" ||
    location.pathname.startsWith("/resetar-senha/") ||
    location.pathname === "/pagamento";

  return (
    <div className="App">
      {!isLoginPage && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sobre-nos" element={<About />} />
        <Route path="/termos" element={<Terms />} />
        <Route path="/politica-de-privacidade" element={<Policy />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/redefinir-senha" element={<ForgotPassword />} />
        <Route path="/resetar-senha/:token" element={<ResetPassword />} />
        <Route path="/cadastrar" element={<Register />} />
        <Route path="/buscar-foto" element={<SearchPhoto />} />
        <Route path="/albuns/:id" element={<ProfileAlbum />} />
        <Route path="/albuns/pasta/:folderId" element={<AlbumFolder />} />
        <Route path="/eventos/:id" element={<ProfileEvents />} />
        <Route path="/atividades/:id" element={<ProfileActivit />} />
        <Route path="/atividades/:id/postagem" element={<PagePost />} />
        <Route path="/sobre/:id" element={<ProfileAbout />} />
        <Route
          path="/album/:photographerName"
          element={<AlbumPhotographer />}
        />
        <Route path="/evento/:photographerName" element={<EventPage />} />
        <Route path="/evento/pasta/:folderId" element={<EventFolder />} />
        <Route path="/suas-fotos" element={<MyPurchases />} />
        <Route path="/painel-de-vendas" element={<SalesPanel />} />
        <Route path="/editar-perfil" element={<EditAbout />} />
        <Route path="/efetuar-saque" element={<MakeWithdrawal />} />
        <Route path="/meus-albuns" element={<MyAlbum />} />
        <Route
          path="/meu-perfil/usuario/atividades"
          element={<ProfileActivitUser />}
        />
        <Route
          path="/meu-perfil/usuario/seguindo"
          element={<ProfileFollowUser />}
        />
        <Route
          path="/meu-perfil/usuario/informacoes"
          element={<ProfileInformationUser />}
        />
        <Route path="/pagamento" element={<Payment />} />
        <Route path="/pagamento/detalhes/:id" element={<DetailsPayment />} />
        <Route path="/todos-eventos" element={<AllEvents />} />
        <Route path="/meus-eventos" element={<MyEvents />} />
        
        <Route
          path="/criar-album/informacoes"
          element={
            <AlbumProvider>
              <InformationAlbum />
            </AlbumProvider>
          }
        />
        <Route
          path="/criar-album/privacidade"
          element={
            <AlbumProvider>
              <PrivacyAlbum />
            </AlbumProvider>
          }
        />
        <Route
          path="/criar-album/fotos"
          element={
            <AlbumProvider>
              <AddPhotoAlbum />
            </AlbumProvider>
          }
        />
        <Route
          path="/criar-album/precos-descontos"
          element={
            <AlbumProvider>
              <PricesAndDiscountsAlbum />
            </AlbumProvider>
          }
        />

        {/* criar evento */}
        <Route path="/meus-eventos/informacoes" element={<InformationEvents />} />
        <Route path="/criar-evento/fotos" element={<AddPhotoEvents />} />
        <Route path="/eventos-pendentes" element={<Pendente />} />
        <Route path="/criar-evento/fotos/adicionar-fotos/:id" element={<PhotoEvent />} />

        {/* edit evento */}
        <Route path="/meus-eventos/informacoes/:id" element={<EditInformationEvents />} />
        <Route path="/editar-evento/fotos/:id" element={<EditAddPhotoEvents />} />
        <Route path="/eventos-pendentes/:id" element={<EditPendente />} />
        <Route path="/editar-evento/fotos/adicionar-fotos/:id/:eventId" element={<EditPhotoEvent />} />

        <Route path="/criar-album/colaboracao" element={<Colaboration />} />
        <Route path="/criar-album/fotos/adicionar-fotos/:id"
          element={
            <AlbumProvider>
              <PhotoAlbum />
            </AlbumProvider>
          }
        />

        <Route path="/carrinhos-ativos" element={<ActiveCarts />} />
        <Route path="/populares" element={<PopularPage />} />
        <Route path="/fotografos" element={<PhotographerPage />} />

        {/* Editar album */}
        <Route
          path="/editar-album/fotos/:id"
          element={
            <AlbumProvider>
              <EditAddPhotoAlbum />
            </AlbumProvider>
          }
        />
        <Route
          path="/editar-album/colaboracao/:id"
          element={<EditColaboration />}
        />
        <Route
          path="/editar-album/informacoes/:id"
          element={<EditInformationAlbum />}
        />
        <Route
          path="/editar-album/precos-descontos/:id"
          element={<EditPricesAndDiscountsAlbum />}
        />
        <Route
          path="/editar-album/privacidade/:id"
          element={<EditPrivacyAlbum />}
        />
        <Route
          path="/editar-album/fotos/adicionar-fotos/:id/:albumId"
          element={
            <AlbumProvider>
              <EditPhotoAlbum />
            </AlbumProvider>
          }
        />
      </Routes>
      {!isLoginPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
