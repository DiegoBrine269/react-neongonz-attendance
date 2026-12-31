import { useEffect, useRef, useState } from 'react';
import { clockAttendance } from './api';
import Clock from './Clock';
import { formatPunchTime } from './format';

const RESULT_MS = 5000;

const IDLE = { type: 'idle', message: 'Acerca tu tarjeta al lector' };
const LOADING = { type: 'loading', message: 'Registrando…' };

const ICONS = {
    idle: '💳',
    loading: '⏳',
    checkin: '👋',
    checkout: '🏠',
    warning: '⚠️',
    error: '✖️',
};

const GREETINGS = { checkin: '¡Bienvenido/a!', checkout: '¡Hasta pronto!' };

export default function App() {
    const [status, setStatus] = useState(IDLE);
    const inputRef = useRef(null);
    const isSending = useRef(false);

    // Después de mostrar el resultado, regresa a la pantalla de espera
    useEffect(() => {
        if (status === IDLE || status === LOADING) return;

        const timeout = setTimeout(() => setStatus(IDLE), RESULT_MS);
        return () => clearTimeout(timeout);
    }, [status]);

    // El lector escribe como teclado, así que el input nunca debe perder el foco
    const keepFocus = () => setTimeout(() => inputRef.current?.focus(), 0);

    // El lector termina cada lectura con Enter, que envía el formulario
    const handleSubmit = async (event) => {
        event.preventDefault();

        const rfid = inputRef.current.value.trim();
        inputRef.current.value = '';

        if (!rfid || isSending.current) return;

        isSending.current = true;
        setStatus(LOADING);
        setStatus(await clockAttendance(rfid));
        isSending.current = false;
    };

    const { type, message, user, punchedAt } = status;
    const punchTime = formatPunchTime(punchedAt);

    return (
        <main className="card">
            <header className="brand">
                <img src="/logo.png" alt="" width="40" height="40" />
                <h1>Neón Gonz</h1>
            </header>

            <Clock />

            <section className={`status status-${type}`} role="status">
                <span className="status-icon" aria-hidden="true">
                    {ICONS[type]}
                </span>
                {GREETINGS[type] && <p>{GREETINGS[type]}</p>}
                {user && (
                    <p className="status-name">
                        {[user.name, user.last_name].filter(Boolean).join(' ')}
                    </p>
                )}
                <p className="status-message">{message}</p>
                {punchTime && <p className="status-time">{punchTime}</p>}
            </section>

            <form onSubmit={handleSubmit}>
                <input
                    ref={inputRef}
                    type="text"
                    aria-label="Número de tarjeta"
                    placeholder="Número de tarjeta"
                    maxLength={64}
                    // Evita que en una tableta se abra el teclado en pantalla
                    inputMode="none"
                    autoComplete="off"
                    spellCheck={false}
                    autoFocus
                    onBlur={keepFocus}
                />
            </form>
        </main>
    );
}
