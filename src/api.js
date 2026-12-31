const API_URL = import.meta.env.VITE_API_URL;
const CLOCK_KEY = import.meta.env.VITE_CLOCK_KEY;
const TIMEOUT_MS = 10000;

/**
 * Registra una checada. Nunca lanza: siempre regresa lo que hay que mostrar,
 * { type: 'checkin' | 'checkout' | 'warning' | 'error', message, user?, punchedAt? }.
 */
export async function clockAttendance(rfid) {
    let response;
    let data;

    try {
        response = await fetch(`${API_URL}/attendance/clock`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-Clock-Key': CLOCK_KEY,
            },
            body: JSON.stringify({
                rfid,
                device_time: new Date().toISOString(),
            }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        data = await response.json();
    } catch {
        return {
            type: 'error',
            message: 'No se pudo conectar con el servidor. Intenta de nuevo.',
        };
    }

    const details = {
        user: data.user,
        punchedAt: data.attendance?.punched_at,
    };

    if (response.ok) {
        return {
            type: data.attendance.event,
            message: data.message,
            ...details,
        };
    }

    // 409: la checada de hoy ya existía
    if (response.status === 409) {
        return { type: 'warning', message: data.error, ...details };
    }

    if (response.status === 429) {
        return {
            type: 'error',
            message: 'Demasiados intentos. Espera un minuto.',
        };
    }

    // `error` lo manda el backend; `errors`, la validación de Laravel (422)
    return {
        type: 'error',
        message:
            data.error ??
            data.errors?.rfid?.[0] ??
            'Ocurrió un error al registrar. Intenta de nuevo.',
    };
}
