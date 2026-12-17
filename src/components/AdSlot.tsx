import React from 'react';
import { AD_CONFIG, adsAvailable, slot, type AdSlotId } from '../monetization/ads';

// مفيش مزوّد إعلانات متوصل دلوقتي، فالمكان بيتشال من الصفحة بالكامل بدل ما يتعرض إطار فاضي.
export function AdSlot({ id }: { id: AdSlotId }) {
    if (!adsAvailable()) return null;
    const ad = slot(id);
    return <div className="gh-ad" data-format={ad.format}>
        <span className="gh-ad__label">{ad.label}</span>
        <span className="gh-ad__note">{ad.note}</span>
        <button type="button" className="gh-ad__button">اتفرج وخد المكافأة</button>
        {AD_CONFIG.consentRequired && <span className="gh-ad__consent">مفيش أي جمع بيانات إعلانية قبل موافقة صريحة.</span>}
    </div>;
}

// مفيش راعٍ متفق معاه، فالكارت مش بيتعرض. لما يتم اتفاق، بيتضاف هنا.
export const HAS_SPONSOR = false;

export function SponsorCard() {
    if (!HAS_SPONSOR) return null;
    return null;
}
