// أرقام غربية: الخمسة الهندية (5) بتتشابه مع الصفر وبتلخبط اللاعبين.
const ARABIC_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function ar(value: number | string): string {
    return String(value).replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function arNumber(value: number): string {
    const grouped = Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return ar(grouped);
}
