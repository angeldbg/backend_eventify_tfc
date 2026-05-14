import mongoose from 'mongoose';

export const normalizeText = (value) => String(value || '').trim();

export const isNonEmptyString = (value, min = 1) => {
    const cleaned = normalizeText(value);
    return cleaned.length >= min;
};

export const isValidEmail = (value) => {
    const cleaned = normalizeText(value).toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
};

export const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

export const isValidUrl = (value) => {
    if (!value) return false;
    try {
        const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
        const parsed = new URL(withProtocol);
        return Boolean(parsed.hostname);
    } catch (_error) {
        return false;
    }
};

export const toPositiveInt = (value) => {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed <= 0) return null;
    return parsed;
};

export const toNonNegativeNumber = (value) => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) return null;
    return parsed;
};

export const parseDateSafe = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

export const isValidHourFormat = (value) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(normalizeText(value));
