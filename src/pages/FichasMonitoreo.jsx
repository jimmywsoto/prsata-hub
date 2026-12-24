{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: February, 2026.
    UPDATED AT: December, 2026
    VERSIÓN: 2.2.0
*/}

{/* -------------------------------------------------------- REACT */ }
import { useEffect, useMemo, useState, useRef } from "react";
import {
    Map,
    ChartNoAxesCombined,
    Table2,
} from "lucide-react";

{/* -------------------------------------------------------- DATA */ }
import { FIELD_ALIASES, VISIBLE_FIELDS } from "../data/dataMeta";
import { baseMapsConfig } from "../config/basemaps.config";
import { analiticBasemapsConfig } from "../config/basemaps.config";
import { wmsLayersConfig } from "../config/wmsLayers.config";
import { panesConfig } from "../config/panes.config";
import { provinceLayersConfig, fichasLayersConfig } from "../config/layers.config";
import { latestAlerts } from "../config/latestAlerts.config";


{/* -------------------------------------------------------- COMPONENTS */ }
import GeoJSONVTMap from "../components/GeoJSONVTMap";
import FeaturesList from "../components/FeaturesList";
import ContentFichas from "../components/ContentFichas";

import {
    multiGroupBy,
    applyFilters,
    agruparParaStackedBar,
    filtrarEstadistica,
    reduceField
} from "../components/CommonFunctions";
import Loader from "../components/Loader";

{/* -------------------------------------------------------- MAIN FUNCTION */ }
function DashboardTabs({ tabs, activeTab, onChange }) {

    return (
        <div className="flex items-center gap-1 p-1 bg-gray-100/80 rounded-xl border border-gray-200/80 w-fit">

            {tabs.map((tab) => {

                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChange(tab.id)}
                        aria-pressed={active}
                        className={`
                            relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer
                            ${active
                                ? `
                                    bg-white
                                    text-emerald-800
                                    shadow-sm
                                    ring-1 ring-gray-200/80
                                `
                                : `
                                    text-gray-500
                                    hover:text-emerald-700
                                    hover:bg-white/60
                                `
                            }
                        `}
                        title={tab.description}
                    >
                        <Icon size={17} strokeWidth={active ? 2.4 : 1.8} />

                        <span className="hidden sm:inline">
                            {tab.label}
                        </span>

                        {active && (
                            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-emerald-600 rounded-full"/>
                        )}

                    </button>
                );
            })}

        </div>
    );
}

export default function FichasDashboard({
    externalLayers = [],
    filters = { },
    onStats = {},
}) {
    const [rawData, setRawData] = useState(null);
    const mapApiRef = useRef(null);

    const [features, setFeatures] = useState([]);
    const [selectedFeature, setSelectedFeature] = useState(null);

    {/* ============================================================ LOAD PRINCIPAL DATA */ }
    useEffect(() => {
        fetch("/data/DB_FICHAS_MONITOREO_P.geojson")
            .then((res) => res.json())
            .then(setRawData)
            .catch(console.error);
    }, []);

    {/* ============================================================ FILTERED DATA */ }
    const filteredData = useMemo(() => {
        if (!rawData?.features) return null;

        const filterConfig = {
            provincia: "DPA_DESPRO",
            delimitacion: "delimitaci",
            mes: "fm_mntr",
            anio: "ano",
            dateFormat: "YYYY-MM-DD"
        }

        const { features } = applyFilters(rawData, filters, filterConfig)

        return { ...rawData, features };
    }, [rawData, filters]);

    useEffect(() => {

        if(!filteredData?.features) return;

        const feats =
            (filteredData.features || []).map(
                (feature, index) => ({
                    ...feature,
                    __originalIndex: index + 1
                })
            );

        setFeatures(feats);

    }, [filteredData])

    {/* ============================================================ PRINCIPAL STATS */ }
    const stats = useMemo(() => {
        if (!filteredData?.features) return null;

        const stackedOptions = {
            campoXEsFecha: true,
            usarMes: true,
            dateFormat: "YYYY-MM-DD",
            ordenarLabels: true,
        }

        return {
            total: filteredData.features.length,
            provincia: multiGroupBy(filteredData, "DPA_DESPRO"),
            canton: multiGroupBy(filteredData, "DPA_DESCAN"),
            parroquia: multiGroupBy(filteredData, "DPA_DESPAR"),
            severidad: multiGroupBy(filteredData, "severidad"),
            delimitacion: multiGroupBy(filteredData, "delimitaci"),
            //anio: multiGroupBy(filteredData, "ano"),
            //mes: multiGroupBy(filteredData, "fin"),

            /*anio: multiGroupBy(filteredData, "ano", {
                ordenarPor: "anio",
                direccion: "asc",
            }),

            mes: multiGroupBy(filteredData, "fm_mntr", {
                ordenarPor: "mes",
                direccion: "asc",
            }),*/

        };
    }, [filteredData]);

    useEffect(() => {
        if (!stats) return;
        onStats(stats);

        const provinciaArray = stats.provincia.map((val) => val[0]);

        setMapFilters((prev) => ({
            ...prev,
            provincia: provinciaArray
        }))
    }, [stats]);

    const [mapFilters, setMapFilters] = useState({
        provincia: [],
    });
    
    const [activeTab, setActiveTab] = useState("mapa");

    const tabs = [
        {
            id: "mapa",
            label: "Mapa",
            icon: Map,
            description: "Visualización geográfica",
        },
        {
            id: "tabla",
            label: "Fichas de Monitoreo",
            icon: Table2,
            description: "Consulta de fichas",
        },
    ];

    useEffect(() => {
        if (!selectedFeature?.geometry?.coordinates) return;

        const [lng, lat] = selectedFeature.geometry.coordinates;

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        const mapApi = mapApiRef.current;
        if (!mapApi) return;
        mapApi.setLocation({
            lat,
            lng,
            zoom: 14,
            popup: `
            <div>
                <b>ID. SATA:</b><br/>
                ${selectedFeature.properties?.fm_cod || ""}
            </div>
        `,
        });
        
    }, [selectedFeature]);

    {/* ============================================================ RENDER */ }
    if (!rawData) {
        return <Loader />;
    }

    return (

        <div className="flex flex-col h-full min-h-0 w-full overflow-hidden bg-gray-100">

            <main className="flex flex-1 min-h-0 min-w-0 gap-3 p-3 md:p-4 overflow-hidden">

                {/* -------------------------------------------------------- CARDS METRIC */ }
                <aside className="hidden lg:flex shrink-0 w-[250px] xl:w-[280px] h-full overflow-hidden">

                    <div className="w-full h-full rounded-lg overflow-hidden">
                        {/*<CardsContainer data={dataCards} />*/}
                        <FeaturesList
                            title="Fichas de Monitoreo"
                            subtitle="Sistema Nacional de Monitoreo de Bosques"
                            featuresData={features}
                            descriptiveField="fm_cod"
                            setSelectedFeature={setSelectedFeature}
                        />
                    </div>

                </aside>

                {/* -------------------------------------------------------- MAIN CONTENT */ }
                <section className="flex flex-col flex-1 min-w-0 min-h-0 bg-white rounded-lg shadow-sm border border-gray-200/70 overflow-hidden">

                    {/* -------------------------------------------------------- HEADER NAVIGATION */ }
                    <header className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-2 border-b border-gray-100 bg-white patterns-alt">

                        {/* TITLE */}
                        <div className="flex flex-col min-w-0">

                            <h2 className="text-lg font-semibold text-green-700/80 flex items-center gap-2">

                                <span className="w-1.5 h-1.5 rounded-full bg-green-700/80"/>
                                Fichas de Monitoreo Satelital

                            </h2>

                            <span className="text-[11px] text-green-700/80 ml-3.5">
                                Sistema Nacional de Monitoreo de Bosques (SNMB)
                            </span>

                        </div>

                        {/* TABS */}
                        <DashboardTabs
                            tabs={tabs}
                            activeTab={activeTab}
                            onChange={setActiveTab}
                        />

                    </header>

                    {/* -------------------------------------------------------- ACTIVE VIEW */ }
                    <div className="flex-1 min-h-0 min-w-0 relative overflow-hidden bg-gray-50/50">

                        {/* -------------------------------------------------------- MAP */ }
                        <div className={`
                            absolute inset-0
                            ${activeTab === "mapa"
                                ? "visible z-10"
                                : "invisible pointer-events-none z-0"
                            }
                        `}>

                            <GeoJSONVTMap
                                mapOptions={{
                                    mapZoom: 7,
                                }}
                                baseMapsConfig={analiticBasemapsConfig}
                                wmsLayersConfig={wmsLayersConfig}
                                panesConfig={panesConfig}
                                data={{
                                    geojson: filteredData,
                                    name: "Clúster Fichas",
                                    cluster: true,
                                    style: {
                                        fill: "rgb(249, 200, 76)",
                                        stroke: "rgb(249, 200, 76)",
                                        width: 1,
                                        radius: 12,
                                    },
                                    popup: {
                                        fields: VISIBLE_FIELDS.extended,
                                        aliases: FIELD_ALIASES,
                                    },
                                    pane: "highestPane",
                                }}
                                defaultLayers={fichasLayersConfig.defaultLayers}
                                externalLayers={externalLayers}
                                filters={filters}
                                onMapReady={(api) => {
                                    mapApiRef.current = api;
                                }}
                            />

                        </div>

                        {/* -------------------------------------------------------- TABLA */ }
                        <div className={`
                            absolute inset-0
                            ${activeTab === "tabla"
                                ? "visible z-10"
                                : "invisible pointer-events-none z-0"
                            }
                        `}>

                            <aside className="col-span-2 h-full overflow-y-scroll">

                                <div className="grid grid-cols-2 grid-rows-2 gap-2 h-full">

                                    {/* Fila 2 - Doughnut */}
                                    <div className="col-span-2 row-span-2 overflow-y-scroll row-span-1 bg-white rounded-lg shadow-md overflow-hidden flex items-center flex-col">
                                        <ContentFichas content={selectedFeature?.properties} />
                                    </div>

                                </div>
                            </aside>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}
