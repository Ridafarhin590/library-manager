/** The same rules as the backend's ValidationPatterns, checked before sending. */
export const PHONE_PATTERN = /^[6-9]\d{9}$/;
/** ISBN-10 (last character may be X) or ISBN-13. */
export const ISBN_PATTERN = /^(\d{9}[\dXx]|\d{13})$/;
export const MAX_COPIES = 1000;