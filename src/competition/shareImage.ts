// صورة مشاركة الغرفة: كارت جاهز للواتساب فيه كود الغرفة وترتيب اللاعبين.
// بنرسمها على canvas عشان تطلع صورة نضيفة من غير أي مكتبة خارجية.

export type ShareRow = { name: string; points: number; totalMs: number };

const W = 1080;
const H = 1350;

function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

export async function buildRoomShareImage(input: {
    code: string;
    categoryLabel: string;
    rows: ShareRow[];
}): Promise<Blob> {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');

    // خلفية كحلية
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#141a44');
    bg.addColorStop(1, '#080c26');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // شريط ذهبي فوق
    ctx.fillStyle = '#f3c14b';
    ctx.fillRect(0, 0, W, 10);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';

    // العنوان
    ctx.fillStyle = '#f3c14b';
    ctx.font = 'bold 96px system-ui, "Segoe UI", sans-serif';
    ctx.fillText('جهبز', W - 70, 170);

    ctx.fillStyle = '#c9cbe6';
    ctx.font = '38px system-ui, "Segoe UI", sans-serif';
    ctx.fillText('اختبر دماغك', W - 70, 225);

    // كارت الغرفة
    ctx.fillStyle = 'rgba(243,193,75,0.10)';
    drawRoundRect(ctx, 60, 280, W - 120, 190, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,193,75,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px system-ui, "Segoe UI", sans-serif';
    ctx.fillText(`غرفة ${input.code}`, W - 110, 355);
    ctx.fillStyle = '#c9cbe6';
    ctx.font = '36px system-ui, "Segoe UI", sans-serif';
    ctx.fillText(input.categoryLabel, W - 110, 415);

    // جدول الترتيب
    let y = 560;
    const rows = input.rows.slice(0, 8);
    rows.forEach((row, index) => {
        ctx.fillStyle = index === 0 ? 'rgba(243,193,75,0.16)' : 'rgba(255,255,255,0.05)';
        drawRoundRect(ctx, 60, y - 58, W - 120, 96, 24);
        ctx.fill();

        ctx.fillStyle = index === 0 ? '#f3c14b' : '#8f93b8';
        ctx.font = 'bold 44px system-ui, "Segoe UI", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(String(index + 1), W - 100, y);

        ctx.fillStyle = '#ffffff';
        ctx.font = '40px system-ui, "Segoe UI", sans-serif';
        ctx.fillText(row.name.slice(0, 18), W - 170, y);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#f3c14b';
        ctx.font = 'bold 44px system-ui, "Segoe UI", sans-serif';
        ctx.fillText(String(row.points), 110, y);
        ctx.textAlign = 'right';

        y += 118;
    });

    if (rows.length === 0) {
        ctx.fillStyle = '#c9cbe6';
        ctx.font = '40px system-ui, "Segoe UI", sans-serif';
        ctx.fillText('لسه محدش خلص أسئلته', W - 100, 600);
    }

    // الفوتر
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, H - 170, W, 2);
    ctx.fillStyle = '#f3c14b';
    ctx.font = 'bold 42px system-ui, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('المشاركة مجانية · جهبز', W / 2, H - 95);
    ctx.fillStyle = '#8f93b8';
    ctx.font = '32px system-ui, "Segoe UI", sans-serif';
    ctx.fillText('sophianmokhtar404-ctrl.github.io/ghiz', W / 2, H - 45);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('blob');
    return blob;
}

export function shareOrDownload(blob: Blob, filename: string): 'shared' | 'downloaded' {
    const file = new File([blob], filename, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
        void nav.share({ files: [file], title: 'جهبز' }).catch(() => undefined);
        return 'shared';
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'downloaded';
}
