// نموذج البيانات من أول يوم: لاعب، أوضة، وجولة.
// الأوضة موجودة حتى في وضع الفرد، عشان أوضات الأونلاين بعدين تحتاج نفس الشكل.

export type PlayerKind = 'human' | 'bot';

export type Player = {
    id: string;
    name: string;
    kind: PlayerKind;
};

export type RoomMode = 'solo' | 'local';

export type Room = {
    id: string;
    mode: RoomMode;
    players: Player[];
    createdAt: string;
};

export const MAX_PLAYERS = 4;
export const MIN_PLAYERS = 2;

export const DEFAULT_NAMES = ['لاعب ١', 'لاعب ٢', 'لاعب ٣', 'لاعب ٤'];

let counter = 0;

export function newId(prefix: string): string {
    counter += 1;
    return `${prefix}-${counter}`;
}

export function createRoom(mode: RoomMode, names: string[]): Room {
    const players: Player[] = names.map((name, index) => ({
        id: `p${index + 1}`,
        name: name.trim() || DEFAULT_NAMES[index] || `لاعب ${index + 1}`,
        kind: 'human',
    }));
    return {
        id: newId('room'),
        mode,
        players,
        createdAt: new Date().toISOString(),
    };
}

export function playerById(room: Room, playerId: string): Player {
    return room.players.find((player) => player.id === playerId) ?? room.players[0];
}
