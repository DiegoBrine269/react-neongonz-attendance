// La misma zona horaria que usa el backend
const timeZone = 'America/Mexico_City';

const timeFormat = new Intl.DateTimeFormat('es-MX', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
});

const dateFormat = new Intl.DateTimeFormat('es-MX', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

export const formatTime = (date) => timeFormat.format(date);

export const formatDate = (date) => dateFormat.format(date);

/**
 * Hora de una checada. Las que ya existían llegan como las guarda PostgreSQL
 * ("2026-12-31 08:00:00-06"), que no es ISO 8601 válido: se completa antes de leerla.
 */
export function formatPunchTime(value) {
    if (!value) return null;

    const date = new Date(
        value.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')
    );

    return Number.isNaN(date.getTime()) ? null : formatTime(date);
}
