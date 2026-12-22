{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: December, 2026.
    UPDATED AT: December, 2026
    VERSIÓN: 2.2.0
*/}

{/* -------------------------------------------------------- REACT */ }
import { Sigma } from 'lucide-react';

{/* -------------------------------------------------------- MAIN FUNCTION */ }
export function StatCard({
  title,
  value,
  unit,
  note,
  lastUpdated,
  icon: Icon = Sigma,
  accentColor = 'green', // Soporta 'green', 'blue', 'amber', 'red'
  className = '',
}) {

  const themeStyles = {
    green: {
      headerBg: 'bg-green-700/10 border-green-700/20',
      dot: 'bg-green-700/80',
      text: 'text-green-700/80',
      icon: 'text-green-700/80',
    },
    blue: {
      headerBg: 'bg-blue-700/10 border-blue-700/20',
      dot: 'bg-blue-700',
      text: 'text-blue-800',
      icon: 'text-blue-700/80',
    },
    amber: {
      headerBg: 'bg-amber-700/10 border-amber-700/20',
      dot: 'bg-amber-700',
      text: 'text-amber-800',
      icon: 'text-amber-700/80',
    },
    red: {
      headerBg: 'bg-red-700/10 border-red-700/20',
      dot: 'bg-red-700',
      text: 'text-red-800',
      icon: 'text-red-700/80',
    },
  };

  const currentTheme = themeStyles[accentColor] || themeStyles.green;

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex flex-col justify-between h-full transition-shadow hover:shadow-md ${className}`}
    >
      {/* Encabezado */}
      <div
        className={`patterns-alt shrink-0 px-4 py-1 flex items-center justify-between ${currentTheme.headerBg}`}
      >
        <div className="flex gap-2.5 items-center min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentTheme.dot}`} />
          <h2 className={`font-semibold text-sm sm:text-lg truncate ${currentTheme.text}`}>
            {title}
          </h2>
        </div>
      </div>

      {/* Valor Principal */}
      <div className="flex flex-col flex-1 items-center justify-center px-4 py-6 sm:py-8 text-center">
        <div className={`flex items-center justify-center gap-2 sm:gap-3 font-bold ${currentTheme.text}`}>
          {Icon && (
            <Icon
              className={`w-8 h-8 sm:w-11 sm:h-11 md:w-12 md:h-12 shrink-0 ${currentTheme.icon}`}
              strokeWidth={2.2}
            />
          )}
          <span className="text-3xl sm:text-4xl md:text-5xl tracking-tight break-all">
            {value ?? '—'}
          </span>
        </div>

        {unit && (
          <span className="mt-1.5 text-xs sm:text-sm font-medium uppercase tracking-widest text-gray-400">
            {unit}
          </span>
        )}
      </div>

      {/* Pie de tarjeta: Nota metodológica y fecha */}
      {(note || lastUpdated) && (
        <div className="px-4 pb-3 pt-2 border-t border-dashed border-gray-200 flex flex-col gap-1.5 patterns-alt overflow-y-auto">
          {note && (
            <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed text-justify font-normal">
              {note}
            </p>
          )}
          {lastUpdated && (
            <p className="text-[11px] text-gray-400 italic truncate">
              Última actualización: {lastUpdated}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
