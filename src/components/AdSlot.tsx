import React from 'react';
import { AD_CONFIG, adsAvailable, slot, type AdSlotId } from '../monetization/ads';

// مكان إعلان محجوز. المعروض دلوقتي إطار فاضي لأن مفيش مزوّد متوصل.
export function AdSlot({ id }: { id: AdSlotId }) {
    const ad = slot(id);
    const ready = adsAvailable();
    return <div className="gh-ad" data-format={ad.format}>
        <span className="gh-ad__label">{ad.label}</span>
        <span className="gh-ad__note">{ready ? ad.note : 'مكان إعلان محجوز. مفيش مزوّد متوصل في النسخة الأولى.'}</span>
        <button type="button" className="gh-ad__button" disabled={!ready}>
            {ready ? 'اتفرج وخد المكافأة' : 'غير متاح بعد'}
        </button>
        {AD_CONFIG.consentRequired && <span className="gh-ad__consent">مفيش أي جمع بيانات إعلانية قبل موافقة صريحة.</span>}
    </div>;
}

export function SponsorCard() {
    return <div className="gh-sponsor">
        <span className="gh-sponsor__badge">راعي</span>
        <span className="gh-sponsor__title">مكان كارت الراعي</span>
        <span className="gh-sponsor__note">فاضي في النسخة الأولى. لما يتم اتفاق مع راعٍ، بيتحط هنا كارت ثابت وشروط السؤال المرتبط بيه.</span>
    </div>;
}
