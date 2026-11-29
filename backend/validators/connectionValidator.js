const { param, query } = require('express-validator');

const MAX_PAGE_NUMBER = 1000000;
const MAX_PAGE_SIZE = 50;
const MAX_SEARCH_LENGTH = 100;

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

const userIdValidator = [
    param('userId')
        .isMongoId()
        .withMessage('Invalid user ID.')
];

const connectionPaginationValidator = [
    query('page')
        .optional()
        .custom(value =>
            isValidPositiveInteger(value, MAX_PAGE_NUMBER)
        )
        .withMessage(
            `Page must be an integer between 1 and ${MAX_PAGE_NUMBER}.`
        ),

    query('limit')
        .optional()
        .custom(value =>
            isValidPositiveInteger(value, MAX_PAGE_SIZE)
        )
        .withMessage(
            `Limit must be an integer between 1 and ${MAX_PAGE_SIZE}.`
        )
];

const searchUsersValidator = [
    ...connectionPaginationValidator,

    ...['search', 'q', 'query'].map(field =>
        query(field)
            .optional()
            .isString()
            .withMessage('Search must be a string.')
            .bail()
            .trim()
            .isLength({ max: MAX_SEARCH_LENGTH })
            .withMessage(
                `Search must not exceed ${MAX_SEARCH_LENGTH} characters.`
            )
    )
];

module.exports = {
    userIdValidator,
    connectionPaginationValidator,
    searchUsersValidator
};