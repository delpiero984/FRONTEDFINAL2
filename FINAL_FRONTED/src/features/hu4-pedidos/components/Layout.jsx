import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

export default function Layout({ children, activa = "pedidos", badgePedidos }) {
  return (
    <div className="bg-[#FFFBF8] min-h-screen flex flex-col justify-between font-sans">
      <div>
        <Navbar />
        {children}
      </div>
      <Footer />
    </div>
  );
}
