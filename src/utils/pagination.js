import AppError from './AppError.js';

export const parsePagination = (query) => {
    if (query.page === undefined && query.limit === undefined) {
        return null;
    }

    const page = Number(query.page || 1);
    const limit = Number(query.limit || 12);

    if (!Number.isInteger(page) || page < 1) {
        throw new AppError('El parametro page no es valido', 400, 'PAGINATION_PAGE_INVALID');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw new AppError('El parametro limit no es valido (1-100)', 400, 'PAGINATION_LIMIT_INVALID');
    }

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

export const buildPaginatedPayload = ({ items, total, page, limit }) => {
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        }
    };
};
