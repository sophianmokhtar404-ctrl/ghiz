const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function ar(value: number | string): string {
    return String(value).replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function arNumber(value: number): string {
    const grouped = Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return ar(grouped);
}
