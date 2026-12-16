import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../../src/App';
import { setupPwa } from '../../src/pwa';
import { saveRoomCode } from '../../src/competition/rooms';
import '../../src/style.css';

// لينك دعوة غرفة: ?room=ABC123 — بنحفظ الكود قبل ما التطبيق يقوم.
try {
    const params = new URLSearchParams(window.location.search);
    const room = params.get('room');
    if (room && /^[A-Za-z0-9]{6}$/.test(room)) saveRoomCode(room.toUpperCase());
} catch {
    // تجاهل
}

createRoot(document.getElementById('root')!).render(<App />);

setupPwa();
