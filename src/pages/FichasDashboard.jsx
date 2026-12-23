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
    Sigma
} from "lucide-react";

{/* -------------------------------------------------------- DATA */ }
import { FIELD_ALIASES, VISIBLE_FIELDS } from "../data/dataMeta";
import { baseMapsConfig } from "../config/basemaps.config";
import { wmsLayersConfig } from "../config/wmsLayers.config";
import { panesConfig } from "../config/panes.config";
import { provinceLayersConfig, fichasLayersConfig } from "../config/layers.config";
import { latestAlerts } from "../config/latestAlerts.config";
import { jsonChartRD1 } from "../config/registerDashboard.config";
import { jsonChartFD1, jsonChartFD2, jsonChartFD3 } from "../config/fichasDashboard.config";

{/* -------------------------------------------------------- COMPONENTS */ }
import GeoJSONVTMap from "../components/GeoJSONVTMap";
import CardsContainer from "../components/CardContainer";
import ChartContainer from "../components/ChartContainer";

import {
    multiGroupBy,
    applyFilters,
    agruparParaStackedBar,
    filtrarEstadistica,
    reduceField
} from "../components/CommonFunctions";
import Loader from "../components/Loader";
import AttributesTable from "../components/AttributesTable";
import { StatCard } from "../components/StatCard";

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
            delimitacion: multiGroupBy(filteredData, "delimitaci"),
            severidad: multiGroupBy(filteredData, "severidad"),
            //anio: multiGroupBy(filteredData, "ano"),
            //mes: multiGroupBy(filteredData, "fin"),

            anio: multiGroupBy(filteredData, "ano", {
                ordenarPor: "anio",
                direccion: "asc",
            }),

            mes: multiGroupBy(filteredData, "fm_mntr", {
                ordenarPor: "mes",
                direccion: "asc",
            }),

            anioline: agruparParaStackedBar(filteredData?.features, 'fm_mntr', 'ano', stackedOptions),
            area: reduceField(filteredData, "area", {rounding: 2,}),
        };
    }, [filteredData]);

    const [mapFilters, setMapFilters] = useState({
        provincia: [],
    });

    useEffect(() => {
        if (!stats) return;
        onStats(stats);

        const provinciaArray = stats.provincia.map((val) => val[0]);

        setMapFilters((prev) => ({
            ...prev,
            provincia: provinciaArray
        }))
    }, [stats]);

    const ordenDataCards = {
        anio: {
            por: "anio",
            direccion: "desc",
        },
        mes: {
            por: "mes",
            direccion: "desc",
        },
        provincia: {
            por: "recuento",
            direccion: "desc",
        },
        delimitacion: {
            por: "recuento",
            direccion: "desc",
        },
    };

    const dataCards = {
        title : 'Fichas de Monitoreo Satelital',
        subtitle: 'Sistema Nacional de Monitoreo de Bosques (SNMB)',
        icon: 'https://img.icons8.com/?size=100&id=eFgNLKw3s7EQ&format=png&color=000000',

        alertas: stats?.total || 0,

        anio: filtrarEstadistica(
            stats?.anio || [],
            filters.anio,
            "anio",
            ordenDataCards.anio
        ),

        mes: filtrarEstadistica(
            stats?.mes || [],
            filters.mes,
            "mes",
            ordenDataCards.mes
        ),

        provincia: filtrarEstadistica(
            stats?.provincia || [],
            filters.provincia,
            "provincia",
            ordenDataCards.provincia
        ),

        delimitacion: filtrarEstadistica(
            stats?.delimitacion || [],
            filters.delimitacion,
            "delimitacion",
            ordenDataCards.delimitacion
        ),
    };

    const latestDate = latestAlerts.date;

    const [activeTab, setActiveTab] = useState("mapa");

    const tabs = [
        {
            id: "mapa",
            label: "Mapa",
            icon: Map,
            description: "Visualización geográfica",
        },
        {
            id: "estadisticas",
            label: "Estadísticas",
            icon: ChartNoAxesCombined,
            description: "Análisis estadístico",
        },
        {
            id: "tabla",
            label: "Tabla de atributos",
            icon: Table2,
            description: "Consulta de registros",
        },
    ];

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
                        <CardsContainer data={dataCards} />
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
                                baseMapsConfig={baseMapsConfig}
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

                        {/* -------------------------------------------------------- STATISTICS */ }
                        <div className={`
                            absolute inset-0
                            ${activeTab === "estadisticas"
                                ? "visible z-10"
                                : "invisible pointer-events-none z-0"
                            }
                        `}>

                            <div className="w-full h-full p-3 md:p-4">

                                <div className="grid grid-cols-2 md:grid-cols-4 grid-rows-4 md:grid-rows-2 gap-2 h-full">
                                    
                                    {/* Fila 1-1 - BarChart */}
                                    <div className="col-span-2 row-span-1 bg-white rounded-lg shadow-md overflow-hidden flex items-center flex-col">

                                        <ChartContainer
                                            data={stats?.provincia}
                                            json={jsonChartFD1}
                                            date={latestDate}
                                            chart="SimpleBarChart" // Options: SimpleBarChart, StackedBarChart, DoughnutChart, LineChart, RadarChart, PolarChart
                                        />

                                    </div>

                                    {/* Fila 1-2 - Indicator */}
                                    <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">

                                        <StatCard
                                            title="Superficie deforestada (ha)"
                                            value={stats?.area}
                                            unit="Hectáreas"
                                            icon={Sigma}
                                            accentColor="green"
                                            note="Nota: La superficie deforestada (ha) se calcula a partir del área identificada mediante monitoreo satelital de perturbaciones y/o alteraciones en la cobertura vegetal del Patrimonio Forestal Nacional, empleando datos de radar (Sentinel-1) y ajustados visualmente mediante datos ópticos (Sentinel-2 y Planet)."
                                            lastUpdated={latestDate}
                                        />
                                        
                                    </div>

                                    {/* Fila 1-3 - Doughnut */}
                                    <div className="bg-white rounded-lg shadow-md overflow-hidden flex items-center flex-col">
                                        
                                        <ChartContainer
                                            data={ stats?.delimitacion }
                                            json={ jsonChartFD2 }
                                            date={ latestDate }
                                            chart="DoughnutChart" // Options: SimpleBarChart, StackedBarChart, DoughnutChart, LineChart, RadarChart, PolarChart
                                        />

                                    </div>

                                    {/* Fila 2-1 - Map */}
                                    <div className="bg-white rounded-lg shadow-md overflow-hidden flex items-center flex-col border border-gray-700/10">

                                        {/* HEADER */}
                                        <div className="relative patterns-alt shrink-0 bg-green-700/80 w-full px-2 py-1 text-center font-semibold text-sm md:text-lg text-green-700/80 flex items-center justify-between ">

                                            <div className="flex gap-2 items-center truncate">

                                                <span className="w-1.5 h-1.5 rounded-full bg-green-700/80" />
                                                <span className="truncate"> Provincias en Alerta </span>

                                            </div>

                                        </div>

                                        <GeoJSONVTMap
                                            baseMapsConfig={baseMapsConfig}
                                            panesConfig={panesConfig}
                                            data={{
                                                geojson: filteredData,
                                                name: "Clúster Alertas",
                                                cluster: true,
                                                style: {
                                                    fill: "rgb(249, 200, 76)",
                                                    stroke: "rgb(249, 200, 76)",
                                                    width: 1,
                                                    radius: 12,
                                                },
                                                popup: {
                                                    fields: VISIBLE_FIELDS.basic,
                                                    aliases: FIELD_ALIASES,
                                                },
                                                pane: "highestPane",
                                            }}
                                            defaultLayers={provinceLayersConfig.defaultLayers}
                                            externalLayers={externalLayers}
                                            filters={mapFilters}
                                        />

                                    </div>

                                    {/* Fila 2-2 - Radar */}
                                    <div className="bg-white rounded-lg shadow-md overflow-hidden flex items-center flex-col">
                                        
                                        <ChartContainer
                                            data={ stats?.mes }
                                            json={ jsonChartFD3 }
                                            date={ latestDate }
                                            chart="RadarChart" // Options: SimpleBarChart, StackedBarChart, DoughnutChart, LineChart, RadarChart, PolarChart
                                        />

                                    </div>

                                    {/* Fila 2-3 - Line */}
                                    <div className="col-span-2 row-span-1 bg-white rounded-lg shadow-mds overflow-hidden flex items-center flex-col">

                                        <ChartContainer
                                            data={stats?.anioline}
                                            json={jsonChartRD1}
                                            date={latestDate}
                                            chart="LineChart"
                                        />

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* -------------------------------------------------------- TABLA */ }
                        <div className={`
                            absolute inset-0
                            ${activeTab === "tabla"
                                ? "visible z-10"
                                : "invisible pointer-events-none z-0"
                            }
                        `}>

                            <AttributesTable
                                features={filteredData?.features || []}
                                schema={'extended'}
                                mapApiRef={mapApiRef}
                                onClicked={setActiveTab}
                            />

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}
