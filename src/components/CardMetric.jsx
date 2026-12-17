{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: February, 2026.
    UPDATED AT: December, 2026.
    VERSIÓN: 2.1.0
*/}

import { useMemo } from "react";
import { ChevronRight, ListFilter, Check } from "lucide-react";
import { motion } from "framer-motion";

/* -------------------------------------------------------- MAIN FUNCTION */
const CardMetric = ({
    icon,
    title,
    subtitle,
    value,
    onClick,
    onFilterChange,
    filterKey,
    active = false,
    accent = "emerald",
}) => {

    const isList = Array.isArray(value);

    const accentColors = {
        default: {
            dot: "bg-emerald-500",
            text: "text-emerald-600",
            soft: "bg-emerald-50",
            border: "hover:border-green-700/20",
            activeBorder: "border-emerald-400",
            activeBg: "bg-emerald-50/50",
        },

        emerald: {
            dot: "bg-emerald-500",
            text: "text-emerald-600",
            soft: "bg-emerald-50",
            border: "hover:border-emerald-300",
            activeBorder: "border-emerald-400",
            activeBg: "bg-emerald-50/50",
        },

        blue: {
            dot: "bg-blue-500",
            text: "text-blue-600",
            soft: "bg-blue-50",
            border: "hover:border-blue-300",
            activeBorder: "border-blue-400",
            activeBg: "bg-blue-50/50",
        },

        cyan: {
            dot: "bg-cyan-500",
            text: "text-cyan-600",
            soft: "bg-cyan-50",
            border: "hover:border-cyan-300",
            activeBorder: "border-cyan-400",
            activeBg: "bg-cyan-50/50",
        },

        teal: {
            dot: "bg-teal-500",
            text: "text-teal-600",
            soft: "bg-teal-50",
            border: "hover:border-teal-300",
            activeBorder: "border-teal-400",
            activeBg: "bg-teal-50/50",
        },

        violet: {
            dot: "bg-violet-500",
            text: "text-violet-600",
            soft: "bg-violet-50",
            border: "hover:border-violet-300",
            activeBorder: "border-violet-400",
            activeBg: "bg-violet-50/50",
        },

    };

    const colors = accentColors[accent] || accentColors.emerald;

    const selectedValues = useMemo(() => {

        if (!Array.isArray(value)) {
            return value;
        }

        if (
            value.length > 0 &&
            Array.isArray(value[0])
        ) {
            return value.map(([label]) => label);
        }

        return value;

    }, [value]);

    {/* -------------------------------------------------------- FILTER */ }
    const handleFilter = (selectedValue) => {

        if (!filterKey) return;

        const payload = {
            key: filterKey,
            value: selectedValue,
        };

        onFilterChange?.(payload);
        onClick?.(payload);
    };

    {/* -------------------------------------------------------- RENDER */ }
    return (
        <article
            data-filtro={filterKey}
            className={`
                group relative flex flex-col h-full min-h-0 w-full overflow-hidden rounded-lg border

                ${active
                    ? `${colors.activeBorder}`
                    : `border-gray-200 bg-white`
                }

                shadow-sm hover:shadow-md
                ${colors.border}
                transition-all duration-300
            `}
        >

            {/* -------------------------------------------------------- INDICADOR LATERAL */}
            {/*<div
                className={`
                    absolute left-0 top-0 bottom-0 w-1

                    ${colors.dot}

                    transition-all duration-300

                    ${
                        active
                            ? "opacity-100"
                            : "opacity-70"
                    }
                `}
            />*/}

            {/* -------------------------------------------------------- HEADER */}
            <header className="flex patterns-alt items-center justify-between gap-3 px-3 py-2 flex-shrink-0 border-b border-gray-100">

                {/* -------------------------------------------------------- IDENTITY */}
                <div className="flex items-center gap-2 min-w-0">

                    <div
                        className={`
                            flex items-center justify-center w-9 h-9 rounded-lg
                            ${colors.soft}
                            flex-shrink-0
                        `}
                    >

                        <img
                            src={icon}
                            alt=""
                            className="w-6 h-6 object-contain"
                        />

                    </div>


                    <div className="min-w-0">

                        <div className="flex items-center gap-1.5">

                            <span className="font-semibold text-gray-800 text-sm truncate">
                                {title}
                            </span>

                            {/*<span
                                className={`
                                    w-1.5 h-1.5 rounded-full
                                    ${colors.dot}
                                    flex-shrink-0
                                `}
                            />*/}

                        </div>


                        {subtitle && (
                            <p className="text-[10px] text-gray-400 truncate">
                                {subtitle}
                            </p>
                        )}

                    </div>

                </div>

                {/* -------------------------------------------------------- STATUS / ACTION */}
                <div className="flex items-center gap-1">

                    {/*active && (
                        <div
                            className={`
                                flex items-center gap-1 px-1.5 py-0.5 rounded-md

                                ${colors.soft}
                                ${colors.text}

                                text-[9px] font-semibold
                            `}
                        >
                            <Check size={10} />
                            ACTIVO
                        </div>
                    )*/}

                    <ChevronRight
                        size={16}
                        className="text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all flex-shrink-0"
                    />

                </div>

            </header>

            {/* -------------------------------------------------------- CONTENT */}
            <div className=" flex-1 min-h-0 overflow-hidden">

                {/* -------------------------------------------------------- SIMPLE VALUE */}
                {!isList && (

                    <div className="h-full flex flex-col items-center justify-center px-4">

                        <motion.span
                            key={String(value)}
                            initial={{
                                opacity: 0,
                                y: 8,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            transition={{
                                duration: 0.25,
                                ease: "easeOut",
                            }}
                            className="text-3xl md:text-4xl font-bold tracking-tight text-green-700/80"
                        >
                            {/*value ?? 0*/}

                            {value !== "Todos" ? (
                                value
                            ) : (

                                <div className="h-full flex flex-col items-center justify-center text-gray-400">

                                    <ListFilter
                                        size={22}
                                        className="mb-2 opacity-40"
                                    />

                                    <span className="text-xs">
                                        Sin datos
                                    </span>

                                </div>

                            )}

                        </motion.span>

                        {<span className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                            registros
                        </span>}

                    </div>

                )}

                {/* -------------------------------------------------------- LIST */}
                {isList && (

                    <div className="h-full min-h-0 overflow-y-auto overflow-x-hidden px-2 py-2">

                        {value.length > 0 ? (

                            <div className="space-y-0.5">

                                {value.map(
                                    ([label, count], idx) => {

                                        {/* -------------------------------------------------------- ITEM STATUS */ }
                                        const isSelected = Array.isArray(selectedValues) && selectedValues.includes(label);

                                        return (

                                            <button
                                                key={`${label}-${idx}`}
                                                type="button"
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    //handleFilter(label);
                                                }}

                                                className={`
                                                    w-full flex items-center justify-between gap-3 px-2 py-1.5 rounded-lg text-left transition-all duration-200
                                                    ${isSelected
                                                        ? `${colors.text}`
                                                        : "hover:bg-gray-50 text-gray-600"
                                                    }
                                                `}
                                            >

                                                {/* LABEL */}
                                                <div className="flex items-center gap-2 min-w-0">

                                                    <span
                                                        className={`
                                                            w-1.5 h-1.5 rounded-full

                                                            ${isSelected
                                                                ? colors.dot
                                                                : "bg-gray-300"
                                                            }

                                                            flex-shrink-0
                                                        `}
                                                    />

                                                    <span
                                                        className="text-xs truncate"
                                                        title={label}
                                                    >
                                                        {label}
                                                    </span>

                                                </div>

                                                {/* COUNT */}
                                                <span
                                                    className={`
                                                        px-2 py-0.5 rounded-md text-xs font-semibold flex-shrink-0

                                                        ${isSelected
                                                            ? `${colors.soft} ${colors.text}`
                                                            : "bg-gray-100 text-gray-700"
                                                        }
                                                    `}
                                                >
                                                    {count}
                                                </span>

                                            </button>

                                        );
                                    }
                                )}

                            </div>

                        ) : (

                            <div className="h-full flex flex-col items-center justify-center text-gray-400">

                                <ListFilter
                                    size={22}
                                    className="mb-2 opacity-40"
                                />

                                <span className="text-xs">
                                    Sin datos
                                </span>

                            </div>

                        )}

                    </div>

                )}

            </div>

        </article>
    );
};

export default CardMetric;
