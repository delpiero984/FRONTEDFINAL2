import { useParams } from "react-router";
import PanelLocal from "./components/PanelLocal.jsx";
import "./hu5.css";

function DetalleHU5() {
  const { codigo } = useParams();
  return <PanelLocal vistaInicial="bandeja" detalleInicial={codigo} />;
}

export const rutasHU5 = [
  { path: "/local/bandeja", element: <PanelLocal vistaInicial="bandeja" /> },
  { path: "/local/bandeja/:codigo", element: <DetalleHU5 /> },
  { path: "/local/entrega", element: <PanelLocal vistaInicial="codigo" /> },
  { path: "/local/resumen", element: <PanelLocal vistaInicial="resumen" /> },
];
