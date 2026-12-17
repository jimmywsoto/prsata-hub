{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: February, 2026.
    UPDATED AT: December, 2026.
    VERSIÓN: 2.1.0
*/}

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CardMetric from "./CardMetric";

{/* -------------------------------------------------------- ANIMATION */ }
const containerVariants = {
    hidden: {},

    visible: {
        transition: {
            staggerChildren: 0.06,
        },
    },
};

const cardVariants = {
    hidden: {
        opacity: 0,
        y: 12,
    },

    visible: {
        opacity: 1,
        y: 0,

        transition: {
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

{/* -------------------------------------------------------- MAIN FUNCTION */ }
const CardsContainer = ({ data, onFiltersChange }) => {

    const [filters, setFilters] = useState({
        alertas: [],
        anio: [],
        periodo: [],
        provincia: [],
        delimitacion: [],
    });

    {/* -------------------------------------------------------- FILTER */}
    const handleFilterChange = ({ key, value }) => {

        setFilters((prev) => {

            const current = prev[key] || [];

            const next = current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value];

            const updated = {
                ...prev,
                [key]: next,
            };

            onFiltersChange?.(updated);

            //console.log(updated)
            return updated;
        });
    };

    return (

        <AnimatePresence mode="wait">

            <motion.section
                key="cards"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col h-full w-full min-h-0 gap-1 overflow-hidden"
            >

                {/* -------------------------------------------------------- ALERTS CARD */}
                <motion.div
                    variants={cardVariants}
                    className="flex-1 min-h-0"
                >

                    <CardMetric
                        icon={data.icon || "/bg-alert.png"}
                        title={data.title || "Alertas SATA"}
                        subtitle={data.subtitle || "Sistema de Alertas Tempranas Ambientales (SATA)"}
                        value={data.alertas}
                        filterKey="alertas"
                        active={filters.alertas.length > 0}
                        accent="default"
                        onFilterChange={handleFilterChange}
                    />

                </motion.div>

                {/* -------------------------------------------------------- YEAR CARD */}
                <motion.div
                    variants={cardVariants}
                    className="flex-1 min-h-0"
                >

                    <CardMetric
                        icon="/bg-anio.png"
                        title="Recuento Anualizado"
                        subtitle={"Registros por año"}
                        value={data.anio.length === 0 ? "Todos" : data.anio}
                        filterKey="anio"
                        active={filters.anio.length > 0}
                        accent="default"
                        onFilterChange={handleFilterChange}
                    />

                </motion.div>

                {/* -------------------------------------------------------- MONTH CARD */}
                <motion.div
                    variants={cardVariants}
                    className="flex-1 min-h-0"
                >

                    <CardMetric
                        icon="/bg-period.png"
                        title="Recuento Mensualizado"
                        subtitle={"Registros por mes"}
                        value={data.mes.length === 0 ? "Todos" : data.mes}
                        filterKey="periodo"
                        active={filters.periodo.length > 0}
                        accent="default"
                        onFilterChange={handleFilterChange}
                    />

                </motion.div>

                {/* -------------------------------------------------------- PROVINCE CARD */}
                <motion.div
                    variants={cardVariants}
                    className="flex-1 min-h-0"
                >

                    <CardMetric
                        icon="/bg-ecuador.png"
                        title="Recuento Provincial"
                        subtitle={"Registros por provincia"}
                        value={data.provincia}
                        filterKey="provincia"
                        active={filters.provincia.length > 0}
                        accent="default"
                        onFilterChange={handleFilterChange}
                    />

                </motion.div>

                {/* -------------------------------------------------------- ENVIRONMENTAL CARD */}
                <motion.div
                    variants={cardVariants}
                    className="flex-1 min-h-0"
                >

                    <CardMetric
                        icon="/bg-delimitation.png"
                        title="Recuento por Delimitación"
                        subtitle={"Registros por delimitación ambiental"}
                        value={data.delimitacion}
                        filterKey="delimitacion"
                        active={filters.delimitacion.length > 0}
                        accent="default"
                        onFilterChange={handleFilterChange}
                    />

                </motion.div>

            </motion.section>

        </AnimatePresence>
    );
};

export default CardsContainer;
