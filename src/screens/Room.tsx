import React, { useCallback, useEffect, useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { CategoryPicks } from '../components/Pickers';
import { categoryName } from '../data/categories';
import { monthKey } from '../competition/daily';
import { todayKey } from '../data/daily';
import { useIdentity } from '../competition/store';
import {
    clearRoomCode,
    createRoom,
    fetchRoom,
    fetchRoomBoard,
    getRoomCode,
    joinRoom,
    whatsappInvite,
    type Room,
} from '../competition/rooms';
import type { BoardRow } from '../competition/api';
import { buildRoomShareImage, shareOrDownload } from '../competition/shareImage';
import type { CategoryId } from '../types';
import { ar, arNumber } from '../lib/format';

export function RoomScreen() {
    const { identity } = useIdentity();
    const [code, setCode] = useState<string | null>(getRoomCode());
    const [room, setRoom] = useState<Room | null>(null);
    const [rows, setRows] = useState<BoardRow[]>([]);
    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');
    const [joinCode, setJoinCode] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [shareState, setShareState] = useState<'idle' | 'building' | 'shared' | 'downloaded' | 'error'>('idle');

    const load = useCallback(async (target: string) => {
        try {
            const [fetchedRoom, board] = await Promise.all([fetchRoom(target), fetchRoomBoard(target, monthKey(todayKey()))]);
            setRoom(fetchedRoom);
            setRows(board);
            setError('');
        } catch {
            setError('الغرفة مش موجودة أو السيرفر مش متاح.');
        }
    }, []);

    useEffect(() => {
        if (code) void load(code);
    }, [code, load]);

    const create = async () => {
        if (!identity) return;
        setBusy(true);
        try {
            const created = await createRoom(identity, categoryId);
            setCode(created.code);
            setRoom(created);
            setError('');
        } catch {
            setError('مش قادرين نعمل الغرفة دلوقتي.');
        } finally {
            setBusy(false);
        }
    };

    const join = async () => {
        if (!identity) return;
        setBusy(true);
        try {
            const joined = await joinRoom(identity, joinCode);
            setCode(joined.code);
            setRoom(joined);
            setError('');
        } catch (joinError) {
            const reason = joinError instanceof Error ? joinError.message : '';
            setError(reason === 'not_found'
                ? 'الكود مش صح. راجع الكود مع صاحب الغرفة.'
                : reason === 'full' ? 'الغرفة كاملة (٨ لاعبين).' : 'مش قادرين ندخل الغرفة دلوقتي.');
        } finally {
            setBusy(false);
        }
    };

    const share = async () => {
        if (!room) return;
        setShareState('building');
        try {
            const blob = await buildRoomShareImage({
                code: room.code,
                categoryLabel: room.category === 'mixed' ? 'كل المجالات' : categoryName(room.category),
                rows,
            });
            const result = shareOrDownload(blob, `ghiz-room-${room.code}.png`);
            setShareState(result);
        } catch {
            setShareState('error');
        }
    };

    if (!identity) {
        return <div className="gh-screen">
            <h2 className="gh-section__title">غرفة الأصحاب</h2>
            <p className="gh-section__sub">سجّل حسابك الأول، وبعدها اعمل غرفة وابعت الكود لأصحابك.</p>
            <Link className="gh-btn gh-btn--gold" to="/account">سجّل حسابك</Link>
        </div>;
    }

    if (!code || !room) {
        return <div className="gh-screen">
            <h2 className="gh-section__title">غرفة الأصحاب</h2>
            <p className="gh-section__sub">لحد ٨ لاعبين، نفس أسئلة اليوم، وترتيب بينكم. الغرفة مش بتضاعف النقط ومش بتأثر على جايزة الشهر.</p>

            <h3 className="gh-section__title">اعمل غرفة</h3>
            <CategoryPicks value={categoryId} onChange={setCategoryId} />
            <button type="button" className="gh-btn gh-btn--gold" disabled={busy} onClick={() => void create()}>اعمل غرفة جديدة</button>

            <h3 className="gh-section__title">أو ادخل بكود</h3>
            <label className="gh-field">
                <span className="gh-field__label">كود الغرفة</span>
                <input className="gh-input" type="text" value={joinCode} maxLength={6} dir="ltr" placeholder="ABC123" onChange={(event) => setJoinCode(event.target.value.toUpperCase())} />
            </label>
            <button type="button" className="gh-btn gh-btn--ghost" disabled={busy || joinCode.length !== 6} onClick={() => void join()}>ادخل الغرفة</button>

            {error && <p className="gh-note gh-note--error">{error}</p>}
        </div>;
    }

    const members = Object.values(room.members);

    return <div className="gh-screen">
        <h2 className="gh-section__title">غرفة {room.code}</h2>
        <p className="gh-section__sub">{room.category === 'mixed' ? 'كل المجالات' : categoryName(room.category)} · {ar(members.length)} في الغرفة</p>

        <div className="gh-card">
            <span className="gh-card__title">{ar(rows.length)} من {ar(8)} لعبوا</span>
            <span className="gh-card__blurb">كل واحد يلعب في وقته، والترتيب بيتجمع آخر اليوم. أول ما حد يخلص، اسمه بيظهر تحت.</span>
        </div>

        <div className="gh-card gh-card--prize">
            <span className="gh-card__title">كود الغرفة: <span dir="ltr">{room.code}</span></span>
            <span className="gh-card__blurb">ابعت الكود أو اللينك لأصحابك على واتساب. اللي يدخل بيلعب محاولته اليومية العادية.</span>
            <a className="gh-btn gh-btn--gold" href={whatsappInvite(room.code, room.category === 'mixed' ? 'كل المجالات' : categoryName(room.category))} target="_blank" rel="noopener noreferrer">ابعت على واتساب</a>
            <Link className="gh-btn gh-btn--ghost" to="/daily">ابدأ أسئلتي</Link>
        </div>

        <h3 className="gh-section__title">ترتيب الغرفة</h3>
        {rows.length === 0
            ? <p className="gh-note">مفيش نتايج في الغرفة لسه. أول ما حد يخلص أسئلته، اسمه هيظهر هنا.</p>
            : <ol className="gh-ranks">
                {rows.map((row, index) => <li key={`${row.name}-${index}`} className="gh-rank" data-top={index === 0}>
                    <span className="gh-rank__place">{ar(index + 1)}</span>
                    <span className="gh-rank__avatar" aria-hidden="true">{row.name.slice(0, 1)}</span>
                    <span className="gh-rank__name">{row.name}<span className="gh-rank__country">{ar(Math.round(row.totalMs / 1000))} ثانية</span></span>
                    <span className="gh-rank__points">{arNumber(row.points)}</span>
                </li>)}
            </ol>}

        <button type="button" className="gh-btn gh-btn--gold" disabled={shareState === 'building'} onClick={() => void share()}>
            {shareState === 'building' ? 'بنجهّز الصورة…' : 'شارك نتيجتك (صورة)'}
        </button>
        {shareState === 'shared' && <p className="gh-note">الصورة اتفتحت في نافذة المشاركة.</p>}
        {shareState === 'downloaded' && <p className="gh-note">الصورة اتحملت على جهازك، ابعتها على واتساب.</p>}
        {shareState === 'error' && <p className="gh-note gh-note--error">مش قادرين نعمل الصورة دلوقتي.</p>}

        <h3 className="gh-section__title">اللاعبين</h3>
        <p className="gh-note">{members.join(' · ')}</p>

        <button type="button" className="gh-btn gh-btn--ghost" onClick={() => { clearRoomCode(); setCode(null); setRoom(null); setRows([]); }}>اطلع من الغرفة</button>
        <p className="gh-note">الغرفة كل واحد يلعب في وقته. وضع «نفس الوقت» هيتبني بعد قرار محمد.</p>
    </div>;
}
