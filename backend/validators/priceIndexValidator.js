const { body, query } = require('express-validator');

const MAX_PAGE_SIZE = 50;
const MAX_PAGE_NUMBER = 1000000;
const MAX_SEARCH_LENGTH = 150;
const MAX_FILTER_LENGTH = 150;

const isValidPositiveInteger = (value, max) => {
    if (
        typeof value !== 'string' ||
        !/^\d+$/.test(value)
    ) {
        return false;
    }

    const number = Number(value);

    return (
        Number.isSafeInteger(number) &&
        number >= 1 &&
        number <= max
    );
};

const validateQueryText = (field, label, max) =>
    query(field)
        .optional()
        .custom((value) => {
            if (
                typeof value !== 'string' ||
                value.trim().length > max
            ) {
                throw new Error(
                    `${label} must be a string of at most ${max} characters.`
                );
            }

            return true;
        })
        .bail()
        .trim();

exports.getPriceIndexesValidation = [
    query('page')
        .optional()
        .custom((value) =>
            isValidPositiveInteger(
                value,
                MAX_PAGE_NUMBER
            )
        )
        .withMessage(
            `Page must be an integer between 1 and ${MAX_PAGE_NUMBER}.`
        ),

    query('limit')
        .optional()
        .custom((value) =>
            isValidPositiveInteger(
                value,
                MAX_PAGE_SIZE
            )
        )
        .withMessage(
            `Limit must be an integer between 1 and ${MAX_PAGE_SIZE}.`
        ),

    validateQueryText(
        'search',
        'Search',
        MAX_SEARCH_LENGTH
    ),

    validateQueryText(
        'category',
        'Category',
        MAX_FILTER_LENGTH
    ),

    validateQueryText(
        'location',
        'Location',
        MAX_FILTER_LENGTH
    ),

    query('mine')
        .optional()
        .custom(
            (value) =>
                value === 'true' ||
                value === 'false'
        )
        .withMessage(
            'Mine must be true or false.'
        ),
];

exports.createPriceValidator = [
    body('product')
        .trim()
        .notEmpty()
        .withMessage('Product is required.')
        .escape(),

    body('price')
        .notEmpty()
        .withMessage('Price is required.')
        .bail()
        .isNumeric()
        .withMessage(
            'Price must be numeric.'
        )
        .isFloat({ min: 1 })
        .withMessage(
            'Price must be greater than zero.'
        ),

    body('location')
        .trim()
        .notEmpty()
        .withMessage(
            'Location is required.'
        )
        .escape(),

    body('market')
        .trim()
        .notEmpty()
        .withMessage(
            'Market is required.'
        )
        .escape(),

    body('category')
        .optional()
        .trim()
        .escape(),

    body('unit')
        .optional()
        .trim()
        .escape(),
];