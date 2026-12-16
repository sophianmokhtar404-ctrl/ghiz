import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


rep('src/screens/Room.tsx',
    "import type { BoardRow } from '../competition/api';",
    "import type { BoardRow } from '../competition/api';\nimport { buildRoomShareImage, shareOrDownload } from '../competition/shareImage';")

rep('src/screens/Room.tsx',
    "    const [error, setError] = useState('');\n    const [busy, setBusy] = useState(false);",
    "    const [error, setError] = useState('');\n    const [busy, setBusy] = useState(false);\n    const [shareState, setShareState] = useState<'idle' | 'building' | 'shared' | 'downloaded' | 'error'>('idle');")

rep('src/screens/Room.tsx',
    "    if (!identity) {",
    """    const share = async () => {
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

    if (!identity) {""")

rep('src/screens/Room.tsx',
    """        <h3 className="gh-section__title">اللاعبين</h3>""",
    """        <button type="button" className="gh-btn gh-btn--gold" disabled={shareState === 'building'} onClick={() => void share()}>
            {shareState === 'building' ? 'بنجهّز الصورة…' : 'شارك نتيجتك (صورة)'}
        </button>
        {shareState === 'shared' && <p className="gh-note">الصورة اتفتحت في نافذة المشاركة.</p>}
        {shareState === 'downloaded' && <p className="gh-note">الصورة اتحملت على جهازك، ابعتها على واتساب.</p>}
        {shareState === 'error' && <p className="gh-note gh-note--error">مش قادرين نعمل الصورة دلوقتي.</p>}

        <h3 className="gh-section__title">اللاعبين</h3>""")
