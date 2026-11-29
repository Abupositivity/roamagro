const PriceIndex = require('../models/PriceIndex');

const asyncHandler = require('../middleware/asyncHandler');

const AppError = require('../utils/AppError');

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 50;
const MAX_PAGE_NUMBER = 1000000;
const MAX_SEARCH_LENGTH = 150;
const MAX_FILTER_LENGTH = 150;

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePaginationValue = (
    value,
    defaultValue,
    max,
    label
) => {
    if (value === undefined) {
        return defaultValue;
    }

    if (
        typeof value !== 'string' ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            `${label} must be a positive integer.`,
            400
        );
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 1 ||
        number > max
    ) {
        throw new AppError(
            `${label} must be between 1 and ${max}.`,
            400
        );
    }

    return number;
};

const normalizeQueryText = (
    value,
    max,
    label
) => {
    if (value === undefined) {
        return '';
    }

    if (
        typeof value !== 'string' ||
        value.trim().length > max
    ) {
        throw new AppError(
            `${label} must be a string of at most ${max} characters.`,
            400
        );
    }

    return value.trim();
};

// Create Price Entry
exports.createPriceIndex = asyncHandler(
    async (req, res) => {
        const entry = await PriceIndex.create({
            ...req.body,
            user: req.user._id,
        });

        console.log(
            `✅ Price Submitted: ${entry.product} (${entry.location})`
        );

        res.status(201).json({
            success: true,
            message: 'Price submitted successfully.',
            data: entry,
        });
    }
);

// Get Price Index
exports.getPriceIndexes = asyncHandler(
    async (req, res) => {
        const currentPage = parsePaginationValue(
            req.query.page,
            1,
            MAX_PAGE_NUMBER,
            'Page'
        );

        const pageLimit = parsePaginationValue(
            req.query.limit,
            DEFAULT_PAGE_SIZE,
            MAX_PAGE_SIZE,
            'Limit'
        );

        const search = normalizeQueryText(
            req.query.search,
            MAX_SEARCH_LENGTH,
            'Search'
        );

        const category = normalizeQueryText(
            req.query.category,
            MAX_FILTER_LENGTH,
            'Category'
        );

        const location = normalizeQueryText(
            req.query.location,
            MAX_FILTER_LENGTH,
            'Location'
        );

        const mine = req.query.mine === undefined
            ? 'false'
            : req.query.mine;

        if (
            mine !== 'true' &&
            mine !== 'false'
        ) {
            throw new AppError(
                'Mine must be true or false.',
                400
            );
        }

        const skip =
            (currentPage - 1) * pageLimit;

        const query = {};

        // Search product, location or market
        if (search) {
            const searchRegex = new RegExp(
                escapeRegex(search),
                'i'
            );

            query.$or = [
                { product: searchRegex },
                { location: searchRegex },
                { market: searchRegex },
            ];
        }

        // Category filter
        if (
            category &&
            category !== 'All'
        ) {
            query.category = category;
        }

        // Location filter
        if (
            location &&
            location !== 'All'
        ) {
            query.location = location;
        }

        // Current user's prices
        if (mine === 'true') {
            query.user = req.user._id;
        }

        const [
            prices,
            total,
        ] = await Promise.all([
            PriceIndex.find(query)
                .populate('user', 'name')
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
                .skip(skip)
                .limit(pageLimit),

            PriceIndex.countDocuments(query),
        ]);

        const totalPages = Math.ceil(
            total / pageLimit
        );

        res.status(200).json({
            success: true,
            count: prices.length,
            total,
            page: currentPage,
            limit: pageLimit,
            totalPages,
            hasMore:
                currentPage < totalPages,
            data: prices,
        });
    }
);

// Delete own Price Entry
exports.deletePriceIndex =
    asyncHandler(async (req, res) => {
        const entry =
            await PriceIndex.findById(
                req.params.id
            );

        if (!entry) {
            throw new AppError(
                'Price entry not found.',
                404
            );
        }

        if (
            !entry.user ||
            String(entry.user) !==
                String(req.user._id)
        ) {
            throw new AppError(
                'You can only delete prices you submitted.',
                403
            );
        }

        await entry.deleteOne();

        console.log(
            `🗑️ Price Deleted: ${entry.product} (${entry.location})`
        );

        res.status(200).json({
            success: true,
            message:
                'Price deleted successfully.',
        });
    });