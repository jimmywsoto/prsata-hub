{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: February, 2026.
    UPDATED AT: December, 2026.
    VERSIÓN: 2.1.0
*/}

{/* -------------------------------------------------------- REACT */ }
import { useState, useRef } from "react";
import { useLocation } from 'react-router-dom';
import {
  ListRestart, 
  Funnel,
  Map
} from 'lucide-react';
import shp from "shpjs";

{/* -------------------------------------------------------- DATA */ }
import { META } from "../data/dataMeta";

{/* -------------------------------------------------------- CONTEXT */ }
import { accessPanelsRoutes } from "../config/accesibleroutes.config";

{/* -------------------------------------------------------- COMPONENTS */ }
import MultiSelect from "./MultiSelect";

{/* -------------------------------------------------------- MAIN FUNCTION */ }
export default function LeftSidebar({
  onAddLayer,
  filters,
  setFilters,
}) {

  const location = useLocation();
  const config = accessPanelsRoutes[location.pathname]?.left ?? false;

  const resetFilters = () => {
    setFilters({
      anio: [],
      mes: [],
      provincia: [],
      delimitacion: [],
      trimestre: []
    });
  };

  const [filename, setFilename] = useState('');

  const handleFile = async (file) => {
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();

    let geojson;

    try {
      if (ext === "geojson" || ext === "json") {
        const text = await file.text();
        geojson = JSON.parse(text);
      }

      else if (ext === "zip") {
        const buffer = await file.arrayBuffer();
        geojson = await shp(buffer);

        if (
          !geojson ||
          !geojson.features ||
          geojson.features.length === 0
        ) {
          throw new Error(
            "El shapefile no contiene entidades válidas."
          );
        }

        // Si el zip tiene varias capas
        if (Array.isArray(geojson)) {
          geojson.forEach((layer, i) => {
            onAddLayer({
              id: `${Date.now()}-${i}`,
              name: `${file.name} (${i + 1})`,
              data: layer,
              style: generateLayerStyle()
            });
          });

          return;
        }

        // Si retorna un objeto con varias capas
        if (
          geojson &&
          geojson.type !== "FeatureCollection"
        ) {
          Object.entries(geojson).forEach(([name, layer]) => {
            onAddLayer({
              id: `${Date.now()}-${name}`,
              name,
              data: layer,
              style: generateLayerStyle()
            });
          });

          return;
        }
      }

      else {
        alert("Formato no soportado");
        return;
      }

      // estilo automático
      const style = generateLayerStyle();

      onAddLayer({
        id: Date.now().toString(),
        name: file.name,
        data: geojson,
        style
      });

      // Finally
      setFilename(file.name || 'JWS File');

    } catch (err) {
      console.error("Error cargando archivo", err);
    }
  };

  const colors = [
    "#3b82f6", // azul
    "#ef4444", // rojo
    "#10b981", // verde
    "#f59e0b", // naranja
    "#8b5cf6", // violeta
  ];

  const colorIndex = useRef(0);

  function generateLayerStyle() {
    const color =
      colors[colorIndex.current % colors.length];

    colorIndex.current++;

    return {
      stroke: color,
      fill: hexToRgba(color, 0.25),
      radius: 5,
      width: 1.5,
    };
  }

  function hexToRgba(hex, alpha) {
    const bigint = parseInt(hex.replace("#", ""), 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return `rgba(${r},${g},${b},${alpha})`;
  }

  const [isDragging, setIsDragging] = useState(false);

  return (
    config &&
    <aside className="h-full w-64 bg-emerald-700/20 shadow-xl z-30 transform transition-all duration-300 ease-in-out overflow-y-auto">
      
      <div className="p-4 space-y-2">

        {/* Logo */}
        <img src={META.logo} alt="Logo" className="w-full" />

        {/* Título */}
        <div className="">
          <h1 className="font-bold text-left text-xl leading-none">
            {META.authority}
          </h1>
        </div>

        {/* Subtítulo */}
        <div className="pb-2">
          <h1 className="font-normal text-left text-md leading-none">
            {META.projectAliase} | {META.projectDesc}
          </h1>
        </div>

        {/* Filtros */}
        <section className="border-t border-green-700/20 border-dashed pt-2">
          <h2 className="font-semibold text-lg mb-3 flex items-center gap-1">
            <Funnel size={16}/> Filtros de Información
          </h2>

          <MultiSelect
            filter="anio"
            label="Selecciona (Año)"
            style="rounded-t-lg"
            value={filters.anio}
            onChange={(value) => {
              setFilters(prev => ({ ...prev, anio: value }));
            }}
          />

          <MultiSelect
            filter="mes"
            label="Selecciona (Mes)"
            style="bg-gray-200"
            value={filters.mes}
            onChange={(value) => {
              setFilters(prev => ({ ...prev, mes: value }));
            }}
          />

          <MultiSelect
            filter="delimitacion"
            label="Selecciona (Delimitación)"
            style=""
            value={filters.delimitacion}
            onChange={(value) => {
              setFilters(prev => ({ ...prev, delimitacion: value }));
            }}
          />

          <MultiSelect
            filter="provincia"
            label="Selecciona (Provincia)"
            style="rounded-b-lg shadow-lg bg-gray-200"
            value={filters.provincia}
            onChange={(value) => {
              setFilters(prev => ({ ...prev, provincia: value }));
            }}
          />
        </section>

        {/* Botones */}
        <div className="flex gap-2 mt-4 mb-3">
          <IconButton
            title="Restablecer filtros"
            icon={<ListRestart size={20} className="text-red-600/70"/>}
            hover="hover:bg-pink-200 hover:cursor-pointer"
            onClick={resetFilters}
          />
        </div>

        {/* Funcionalidades */}
        <section className="border-t border-green-700/20 border-dashed pt-2">
          <h2 className="font-semibold text-lg mb-3 flex items-center gap-1">
            <Map size={16}/> Mapa
          </h2>

          {/* Dropzone */}
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1">
              Adición de capas para superposición:
            </p>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => {
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              className={`
                flex flex-col items-center justify-center
                h-36 border-2 border-dashed rounded-lg
                cursor-pointer transition-all duration-200

                ${isDragging
                  ? "border-green-700/50 bg-green-700/10 scale-105 shadow-lg"
                  : "border-green-700/20 hover:bg-gray-100"
                }
              `}
            >
              <svg className="w-10 h-10 mb-3 text-gray-400" xmlns="http://www.w3.org/2000/svg" height="24px"
                viewBox="0 -960 960 960" width="24px" fill="#B7B7B7">
                <path
                  d="M480-400 40-640l440-240 440 240-440 240Zm0 160L63-467l84-46 333 182 333-182 84 46-417 227Zm0 160L63-307l84-46 333 182 333-182 84 46L480-80Zm0-411 273-149-273-149-273 149 273 149Zm0-149Z" />
              </svg>
              <span className="text-gray-400 text-xs text-center">
                Haz clic o arrastra un archivo aquí
              </span>
              <p className="text-xs italic text-gray-300 text-center">Shapefile comprimido (.zip), geojson.</p>
              <p className="text-xs text-center truncate max-w-48">{filename}</p>
              <input
                type="file"
                accept=".geojson,.json,.zip,application/zip"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </label>
          </div>
        </section>

      </div>

    </aside>
  );
}

/* ================= COMPONENTES ================= */
function IconButton({ icon, title, hover, onClick }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 transition ${hover} shadow-lg`}
    >
      {icon}
    </button>
  );
}
