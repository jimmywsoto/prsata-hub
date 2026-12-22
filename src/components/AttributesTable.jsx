{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: February, 2026.
    UPDATED AT: December, 2026
    VERSIÓN: 2.2.0
*/}

{/* -------------------------------------------------------- REACT */ }
import { useMemo, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import {
    ModuleRegistry,
    AllCommunityModule,
} from "ag-grid-community";

import { Database } from 'lucide-react'
ModuleRegistry.registerModules([AllCommunityModule]);

import { themeQuartz, iconSetQuartzLight } from "ag-grid-community";

{/* -------------------------------------------------------- DATA */ }
import {
    FIELD_ALIASES,
    VISIBLE_FIELDS,
} from "../data/dataMeta";

export const myTheme = themeQuartz
    .withPart(iconSetQuartzLight)
    .withParams({
        accentColor: "#15803dcc",
        backgroundColor: "#FDFDFD",
        browserColorScheme: "dark",
        chromeBackgroundColor: {
            ref: "foregroundColor",
            mix: 0.07,
            onto: "backgroundColor"
        },
        fontFamily: 'monospace',
        headerFontFamily: 'monospace',
        cellFontFamily: 'monospace',
        foregroundColor: "#15803dcc", /* #38A840 */
        spacing: 8,

        wrapperBorder: true,
        headerRowBorder: true,
    });


// to style integrated charts to match, add these to your grid options
export const myChartThemeOptions = {
    customChartThemes: {
        myChartTheme: {
            baseTheme: "ag-default",
            palette: {
                fills: [
                    "#5090dc",
                    "#ffa03a",
                    "#459d55",
                    "#34bfe1",
                    "#e1cc00",
                    "#9669cb",
                    "#b5b5b5",
                    "#bd5aa7",
                    "#8a6224",
                    "#ef5452"
                ],
                strokes: [
                    "#74a8e6",
                    "#ffbe70",
                    "#6cb176",
                    "#75d4ef",
                    "#f6e559",
                    "#aa86d8",
                    "#a1a1a1",
                    "#ce7ab9",
                    "#997b52",
                    "#ff7872"
                ]
            },
            params: {
                backgroundColor: "#FDFDFD",
                foregroundColor: "#38A840",
                accentColor: "#189627",
                fontFamily: {
                    googleFont: "IBM Plex Sans"
                }
            }
        }
    },
    chartThemes: [
        "myChartTheme"
    ]
};

{/* -------------------------------------------------------- MAIN FUNCTION */ }
export default function AttributesTable({
    features = [],
    schema = 'basic',
    mapApiRef,
    onClicked,
}) {

    const gridRef = useRef();

    {/* -------------------------------------------------------- BUILD ROW DATA */ }
    const rowData = useMemo(() => {

        return features.map((feature, index) => {

            const row = {
                __index: index,
                __lat: feature.geometry.coordinates[1],
                __lng: feature.geometry.coordinates[0],
                __feature: feature,
            };

            {/* -------------------------------------------------------- DYNAMIC FIELDS */ }
            VISIBLE_FIELDS[schema].forEach((field) => {
                row[field] = feature.properties[field];
            });

            return row;
        });

    }, [features]);

    {/* -------------------------------------------------------- SEVERITY CELL RENDERER */ }
    const SeverityRenderer = (params) => {

        const value = String(params.value ?? "")
            .trim()
            .toUpperCase();

        const severityStyles = {
            ALTA: {
                bg: "bg-red-100",
                text: "text-red-800",
                dot: "bg-red-600",
                border: "border-red-200",
            },
            MEDIA: {
                bg: "bg-amber-100",
                text: "text-amber-800",
                dot: "bg-amber-600",
                border: "border-amber-200",
            },
            BAJA: {
                bg: "bg-emerald-100",
                text: "text-emerald-800",
                dot: "bg-emerald-600",
                border: "border-emerald-200",
            },
        };

        const style = severityStyles[value];

        if (!style) {
            return (
                <span className="text-gray-400 text-xs">
                    {params.value || "Sin clasificar"}
                </span>
            );
        }

        return (
            <div className="h-full flex items-center">
                <span className={`
                    inline-flex items-center gap-2
                    px-2
                    border
                    text-[11px]
                    font-semibold
                    tracking-wide
                    ${style.bg}
                    ${style.text}
                    ${style.border}
                `}>
                        <span className={`
                            w-2 h-2 rounded-full
                            ${style.dot}
                        `} />

                    {value}
                </span>
            </div>
        );
    };

    {/* -------------------------------------------------------- COLUMN DEFINITIONS */ }
    const columnDefs = useMemo(() => {

        const dynamicColumns = VISIBLE_FIELDS[schema].map((field) => {

            const isSeverity = field === "severidad";

            return {
                headerName: FIELD_ALIASES[field] || field,
                field,

                sortable: true,
                //filter: true,
                //floatingFilter: true,
                resizable: true,

                minWidth: isSeverity ? 130 : 150,
                flex: 1,

                ...(isSeverity && {
                    cellRenderer: SeverityRenderer,

                    cellStyle: {
                        display: "flex",
                        alignItems: "center",
                    },

                    filter: 'agTextColumnFilter', // O 'agNumberColumnFilter' / 'agDateColumnFilter' "agSetColumnFilter",
                }),
            };

        });

        return [
            /*{
                headerName: "Acción",
                field: "__accion",
                width: 75,
                sortable: false,
                filter: false,
                pinned: "left",

                cellRenderer: (params) => {
                    const handleZoom = () => {
                        const row = params.data;

                        if (!mapApiRef?.current) return;
                        mapApiRef.current.setLocation({
                            lat: row.__lat,
                            lng: row.__lng,
                            zoom: 15,
                            popup: `
                                <b>${row.cod || "Registro"}</b>
                            `
                        });
                    };

                    return (
                        <button
                            onClick={handleZoom}
                            className="bg-gray-100 hover:bg-white hover:text-green-500 text-gray-400 p-2 rounded-full text-sm transition-all cursor-pointer flex w-full items-center align-items text-center align-content justify-center mt-1"
                            title="Ir a ubicación"
                        >
                            <Navigation size={16}/>
                        </button>
                    );
                }
            },*/
            ...dynamicColumns
        ];
    }, [mapApiRef]);

    {/* -------------------------------------------------------- DEFAULT COLUMN CONFIG */ }

    const defaultColDef = useMemo(() => ({
        sortable: true,
        filter: 'agTextColumnFilter', // O 'agNumberColumnFilter' / 'agDateColumnFilter', //true
        floatingFilter: true,
        resizable: true,
    }), []);

    {/* -------------------------------------------------------- QUICK FILTER */ }
    const onQuickFilterChange = (e) => {
        gridRef.current.api.setGridOption(
            "quickFilterText",
            e.target.value
        );
    };

    {/* -------------------------------------------------------- ROW CLICK */ }
    const onRowClicked = (event) => {

        const row = event.data;
        if (!mapApiRef?.current) return;

        mapApiRef.current.setLocation({
            lat: row.__lat,
            lng: row.__lng,
            zoom: 16,
            popup: `
                <div >
                    <b> ID. SATA: </b><br/>
                    ${row.cod || "Registro"}
                </div>
            `
        });

        onClicked("mapa");
    };

    const rowSelection = {
        mode: "multiRow",
        headerCheckbox: true,
    };

    {/* -------------------------------------------------------- RENDER */ }
    return (

        <div className="w-full h-full flex flex-col bg-white shadow-xl p-4 overflow-hidden patterns-alta">

            {/* -------------------------------------------------------- HEADER */}
            <div className="flex justify-between items-center mb-4 text-green-700/80">

                <h2 className="text-lg font-semibold flex gap-2 items-center">
                    <Database /> Tabla de atributos
                </h2>

                <input
                    type="text"
                    placeholder="Buscar coincidencia..."
                    onChange={onQuickFilterChange}
                    className="bg-gray-100/80 rounded-lg px-4 py-1 w-72 border border-gray-200/80 focus:outline-none focus:ring-2 focus:ring-green-700/50 hover:bg-white"
                />

            </div>

            {/* -------------------------------------------------------- GRID */}
            <div className="ag-theme-alpine flex-1 min-h-0 w-full">

                <AgGridReact
                    ref={gridRef}
                    rowData={rowData}
                    columnDefs={columnDefs}
                    defaultColDef={defaultColDef}
                    pagination={true}
                    paginationPageSize={50}
                    animateRows={true}
                    rowSelection={rowSelection}
                    enableCellTextSelection={true}
                    onRowClicked={onRowClicked}
                    theme={myTheme}
                />

            </div>

        </div>

    );
}
