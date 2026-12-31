import { useEffect, useState } from 'react';
import { formatDate, formatTime } from './format';

export default function Clock() {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="clock">
            <time className="clock-time">{formatTime(now)}</time>
            <p className="clock-date">{formatDate(now)}</p>
        </div>
    );
}
