{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: December, 2026.
    UPDATED AT: December, 2026
    VERSIÓN: 2.2.0
*/}

import { Info } from "lucide-react";

{/* -------------------------------------------------------- MAIN FUNCTION */ }
export function FeaturePopupTable({
    properties = {},
    fields = [],
    aliases = {},
    formatValue = (v) => v ?? "N/A",
    title = "Información",
    subtitle = "Sistema Nacional de Monitoreo de Bosques",
}) {
    return (
        <div className="max-h-[300px] overflow-y-auto min-w-[240px] font-sans text-green-700/80">

            {/* -------------------------------------------------------- HEADER */}
            <div className="patterns-alt pl-2 pt-2 pb-2 mb-2 flex items-center gap-2">
                
                <Info size={16}/>
            
                <div>
                    <h1 className="text-base font-bold m-0 leading-tight">
                        {title}
                    </h1>
                    {subtitle && (
                        <span className="text-xs tracking-wider block mt-0.5 truncate">
                            {subtitle}
                        </span>
                    )}
                </div>
                
            </div>

            {/* -------------------------------------------------------- ATRIBUTES TABLE */}
            <table className="w-full text-left border-collapse text-xs">
                <tbody>
                    {fields.map((key) => {
                        const alias = aliases[key] || key;
                        const val = formatValue(properties[key]);
                        //const val = properties[key];

                        return (
                            <tr
                                key={key}
                                className="border-b border-gray-100 last:border-none hover:bg-gray-50 transition-colors"
                            >
                                <td className="font-semibold text-gray-600 p-1.5 align-top">
                                    {alias}:
                                </td>
                                <td className="font-light text-gray-500 p-1.5 break-words">
                                    {val}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
