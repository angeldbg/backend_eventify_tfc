import Artist from '../models/Artist.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { DEFAULT_EVENT_IMAGE } from '../utils/defaults.js';
import { buildPaginatedPayload, parsePagination } from '../utils/pagination.js';
import {
    isNonEmptyString,
    isValidHourFormat,
    isValidObjectId,
    isValidUrl,
    normalizeText,
    parseDateSafe,
    toNonNegativeNumber,
    toPositiveInt
} from '../utils/validation.js';

const buildSort = (sort) => {
    switch (sort) {
        case 'dateDesc':
            return { date: -1 };
        case 'priceAsc':
            return { price: 1 };
        case 'priceDesc':
            return { price: -1 };
        default:
            return { date: 1 };
    }
};

const parseBoolean = (value) => {
    if (value === undefined) return undefined;
    if (typeof value === 'boolean') return value;

    const normalized = String(value).trim().toLowerCase();
    if (['true', '1', 'yes', 'si'].includes(normalized)) return true;
    if (['false', '0', 'no'].includes(normalized)) return false;

    return undefined;
};

const toMinutes = (timeValue) => {
    const [hours, minutes] = String(timeValue).split(':').map(Number);
    return (hours * 60) + minutes;
};

const withEventDefaults = (eventDoc) => {
    const event = eventDoc.toObject ? eventDoc.toObject() : eventDoc;
    return {
        ...event,
        image: event.image || DEFAULT_EVENT_IMAGE
    };
};

const validateEventPayload = (body, isUpdate = false) => {
    const payload = {};

    const requiredFields = ['artist', 'title', 'date', 'time', 'venue', 'city', 'country', 'capacity', 'price'];
    if (!isUpdate) {
        const missingField = requiredFields.find((field) => body[field] === undefined || body[field] === null || body[field] === '');
        if (missingField) {
            throw new AppError(`Falta el campo obligatorio: ${missingField}`, 400, 'EVENT_MISSING_FIELD');
        }
    }

    if (!isUpdate || body.artist !== undefined) {
        if (!isValidObjectId(body.artist)) {
            throw new AppError('ID de artista no valido', 400, 'ARTIST_INVALID_ID');
        }
        payload.artist = body.artist;
    }

    if (!isUpdate || body.title !== undefined) {
        const title = normalizeText(body.title);
        if (!isNonEmptyString(title, 3)) {
            throw new AppError('El titulo del evento no es valido', 400, 'EVENT_TITLE_INVALID');
        }
        payload.title = title;
    }

    if (!isUpdate || body.date !== undefined) {
        const eventDate = parseDateSafe(body.date);
        if (!eventDate) {
            throw new AppError('La fecha del evento no es valida', 400, 'EVENT_DATE_INVALID');
        }
        payload.date = eventDate;
    }

    if (!isUpdate || body.time !== undefined) {
        const eventTime = normalizeText(body.time);
        if (!isValidHourFormat(eventTime)) {
            throw new AppError('La hora debe tener formato HH:mm', 400, 'EVENT_TIME_INVALID');
        }
        payload.time = eventTime;
    }

    if (!isUpdate || body.venue !== undefined) {
        const venue = normalizeText(body.venue);
        if (!isNonEmptyString(venue, 2)) {
            throw new AppError('El recinto no es valido', 400, 'EVENT_VENUE_INVALID');
        }
        payload.venue = venue;
    }

    if (!isUpdate || body.city !== undefined) {
        const city = normalizeText(body.city);
        if (!isNonEmptyString(city, 2)) {
            throw new AppError('La ciudad no es valida', 400, 'EVENT_CITY_INVALID');
        }
        payload.city = city;
    }

    if (!isUpdate || body.country !== undefined) {
        const country = normalizeText(body.country);
        if (!isNonEmptyString(country, 2)) {
            throw new AppError('El pais no es valido', 400, 'EVENT_COUNTRY_INVALID');
        }
        payload.country = country;
    }

    if (!isUpdate || body.capacity !== undefined) {
        const capacity = toPositiveInt(body.capacity);
        if (!capacity) {
            throw new AppError('El aforo debe ser un entero positivo', 400, 'EVENT_CAPACITY_INVALID');
        }
        payload.capacity = capacity;
    }

    if (!isUpdate || body.price !== undefined) {
        const price = toNonNegativeNumber(body.price);
        if (price === null) {
            throw new AppError('El precio no es valido', 400, 'EVENT_PRICE_INVALID');
        }
        payload.price = price;
    }

    if (body.tour !== undefined) payload.tour = normalizeText(body.tour);

    if (body.image !== undefined) {
        const imageUrl = normalizeText(body.image);
        if (imageUrl && !isValidUrl(imageUrl)) {
            throw new AppError('La imagen del evento no tiene URL valida', 400, 'EVENT_IMAGE_INVALID_URL');
        }
        payload.image = imageUrl || DEFAULT_EVENT_IMAGE;
    }

    return payload;
};

const validateEventId = (eventId) => {
    if (!isValidObjectId(eventId)) {
        throw new AppError('ID de evento no valido', 400, 'EVENT_INVALID_ID');
    }
};

const getActorName = async (userId) => {
    if (!userId) return 'Admin';
    const user = await User.findById(userId).select('name');
    return user?.name || 'Admin';
};

const buildEventChanges = (payload) => {
    const fields = Object.keys(payload);
    return fields.length > 0 ? fields : ['sin_cambios'];
};

export const getEvents = asyncHandler(async (req, res) => {
    const {
        city,
        country,
        artistId,
        genre,
        minPrice,
        maxPrice,
        dateFrom,
        dateTo,
        minTime,
        maxTime,
        venue,
        onlyAvailable,
        includePast,
        search,
        sort
    } = req.query;

    const pagination = parsePagination(req.query);

    const query = {};
    const shouldIncludePast = parseBoolean(includePast) === true;

    if (!shouldIncludePast && !dateFrom && !dateTo) {
        query.date = { $gte: new Date() };
    }

    if (city) query.city = new RegExp(normalizeText(city), 'i');
    if (country) query.country = new RegExp(normalizeText(country), 'i');
    if (venue) query.venue = new RegExp(normalizeText(venue), 'i');

    if (artistId) {
        if (!isValidObjectId(artistId)) {
            throw new AppError('artistId no valido', 400, 'ARTIST_INVALID_ID');
        }
        query.artist = artistId;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
        query.price = {};

        if (minPrice !== undefined) {
            const min = toNonNegativeNumber(minPrice);
            if (min === null) throw new AppError('minPrice no valido', 400, 'EVENT_MIN_PRICE_INVALID');
            query.price.$gte = min;
        }

        if (maxPrice !== undefined) {
            const max = toNonNegativeNumber(maxPrice);
            if (max === null) throw new AppError('maxPrice no valido', 400, 'EVENT_MAX_PRICE_INVALID');
            query.price.$lte = max;
        }
    }

    if (dateFrom || dateTo) {
        query.date = {};

        if (dateFrom) {
            const fromDate = parseDateSafe(dateFrom);
            if (!fromDate) throw new AppError('dateFrom no valido', 400, 'EVENT_DATE_FROM_INVALID');
            query.date.$gte = fromDate;
        }

        if (dateTo) {
            const toDate = parseDateSafe(dateTo);
            if (!toDate) throw new AppError('dateTo no valido', 400, 'EVENT_DATE_TO_INVALID');
            query.date.$lte = toDate;
        }
    }

    const availableOnly = parseBoolean(onlyAvailable);
    if (availableOnly === true) {
        query.availableTickets = { $gt: 0 };
    }

    if (search) {
        const text = normalizeText(search);
        query.$or = [
            { title: new RegExp(text, 'i') },
            { venue: new RegExp(text, 'i') },
            { city: new RegExp(text, 'i') }
        ];
    }

    if (genre) {
        const artistsByGenre = await Artist.find({ genre: new RegExp(normalizeText(genre), 'i') }).select('_id');
        const artistIdsByGenre = artistsByGenre.map((artist) => artist._id.toString());

        if (query.artist) {
            if (!artistIdsByGenre.includes(query.artist.toString())) {
                return res.json(pagination ? buildPaginatedPayload({ items: [], total: 0, page: pagination.page, limit: pagination.limit }) : []);
            }
        } else {
            query.artist = { $in: artistsByGenre.map((artist) => artist._id) };
        }
    }

    if (minTime && !isValidHourFormat(minTime)) {
        throw new AppError('minTime debe tener formato HH:mm', 400, 'EVENT_MIN_TIME_INVALID');
    }

    if (maxTime && !isValidHourFormat(maxTime)) {
        throw new AppError('maxTime debe tener formato HH:mm', 400, 'EVENT_MAX_TIME_INVALID');
    }

    const baseCursor = Event.find(query)
        .populate('artist', 'name image genre')
        .sort(buildSort(sort));

    const allEvents = await baseCursor;

    const filteredByTime = allEvents.filter((eventItem) => {
        if (!minTime && !maxTime) return true;
        if (!eventItem.time) return false;

        const eventMinutes = toMinutes(eventItem.time);

        if (minTime && eventMinutes < toMinutes(minTime)) return false;
        if (maxTime && eventMinutes > toMinutes(maxTime)) return false;

        return true;
    });

    const normalizedEvents = filteredByTime.map(withEventDefaults);

    if (!pagination) {
        return res.json(normalizedEvents);
    }

    const { page, limit, skip } = pagination;
    const paginatedItems = normalizedEvents.slice(skip, skip + limit);

    res.json(buildPaginatedPayload({
        items: paginatedItems,
        total: normalizedEvents.length,
        page,
        limit
    }));
});

export const getEventsByArtist = asyncHandler(async (req, res) => {
    const { artistId } = req.params;

    if (!isValidObjectId(artistId)) {
        throw new AppError('ID de artista no valido', 400, 'ARTIST_INVALID_ID');
    }

    const events = await Event.find({
        artist: artistId,
        date: { $gte: new Date() }
    })
        .populate('artist', 'name image genre')
        .sort({ date: 1 });

    res.json(events.map(withEventDefaults));
});

export const getEvent = asyncHandler(async (req, res) => {
    validateEventId(req.params.id);

    const event = await Event.findById(req.params.id)
        .populate('artist', 'name image genre')
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email')
        .populate('changeHistory.byUser', 'name email');

    if (!event) throw new AppError('Evento no encontrado', 404, 'EVENT_NOT_FOUND');

    res.json(withEventDefaults(event));
});

export const createEvent = asyncHandler(async (req, res) => {
    const payload = validateEventPayload(req.body);

    const artistExists = await Artist.exists({ _id: payload.artist });
    if (!artistExists) {
        throw new AppError('El artista indicado no existe', 404, 'ARTIST_NOT_FOUND');
    }

    const actorName = await getActorName(req.user?.id);

    const event = await Event.create({
        ...payload,
        image: payload.image || DEFAULT_EVENT_IMAGE,
        availableTickets: payload.capacity,
        createdBy: req.user?.id,
        updatedBy: req.user?.id,
        changeHistory: [{
            action: 'created',
            byUser: req.user?.id,
            byName: actorName,
            changes: buildEventChanges(payload)
        }]
    });

    console.log(`[event:create] admin=${req.user?.id} event=${event._id} title="${event.title}"`);

    res.status(201).json(withEventDefaults(event));
});

export const updateEvent = asyncHandler(async (req, res) => {
    validateEventId(req.params.id);

    const currentEvent = await Event.findById(req.params.id);
    if (!currentEvent) throw new AppError('Evento no encontrado', 404, 'EVENT_NOT_FOUND');

    const payload = validateEventPayload(req.body, true);

    if (payload.artist) {
        const artistExists = await Artist.exists({ _id: payload.artist });
        if (!artistExists) {
            throw new AppError('El artista indicado no existe', 404, 'ARTIST_NOT_FOUND');
        }
    }

    if (typeof payload.capacity === 'number' && payload.capacity !== currentEvent.capacity) {
        const soldTickets = currentEvent.capacity - currentEvent.availableTickets;
        if (payload.capacity < soldTickets) {
            throw new AppError('El nuevo aforo no puede ser menor que entradas vendidas', 400, 'EVENT_CAPACITY_TOO_LOW');
        }

        payload.availableTickets = payload.capacity - soldTickets;
    }

    const actorName = await getActorName(req.user?.id);

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, {
        ...payload,
        updatedBy: req.user?.id,
        $push: {
            changeHistory: {
                action: 'updated',
                byUser: req.user?.id,
                byName: actorName,
                changes: buildEventChanges(payload)
            }
        }
    }, {
        new: true,
        runValidators: true
    });

    console.log(`[event:update] admin=${req.user?.id} event=${updatedEvent._id} changes=${Object.keys(payload).join(',') || 'none'}`);

    res.json(withEventDefaults(updatedEvent));
});

export const deleteEvent = asyncHandler(async (req, res) => {
    validateEventId(req.params.id);

    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) throw new AppError('Evento no encontrado', 404, 'EVENT_NOT_FOUND');

    res.json({ message: 'Evento eliminado correctamente' });
});
