const { body, query } = require('express-validator');

const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 5000;
const MIN_CONTENT_LENGTH = 5;
const MAX_CATEGORY_LENGTH = 100;
const MAX_COMMENT_LENGTH = 1000;
const MAX_IMAGE_URL_LENGTH = 2048;
const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE_SIZE = 50;
const MAX_PAGE_NUMBER = 1000000;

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

const validateQueryText = (field, label, maxLength) =>
    query(field)
        .optional()
        .custom((value) => {
            if (typeof value !== 'string') {
                throw new Error(`${label} must be text.`);
            }

            if (value.trim().length > maxLength) {
                throw new Error(
                    `${label} must not exceed ${maxLength} characters.`
                );
            }

            return true;
        })
        .bail()
        .trim();

const isValidImageValue = (value) => {
    if (value === '') {
        return true;
    }

    if (
        typeof value !== 'string' ||
        value.length > MAX_IMAGE_URL_LENGTH
    ) {
        return false;
    }

    return /^https:\/\/[^\s]+$/i.test(value);
};

const validateImage = () =>
    body('image')
        .optional({ values: 'null' })
        .custom((value) => {
            if (!isValidImageValue(value)) {
                throw new Error(
                    'Image must be a valid HTTPS URL or empty to remove it.'
                );
            }

            return true;
        });

const validateTitle = (optional = false) => {
    let validator = body('title');

    if (optional) {
        validator = validator.optional();
    }

    return validator
        .isString()
        .withMessage('Title must be text.')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Title is required.')
        .bail()
        .isLength({ max: MAX_TITLE_LENGTH })
        .withMessage(
            `Title must not exceed ${MAX_TITLE_LENGTH} characters.`
        );
};

const validateContent = (optional = false) => {
    let validator = body('content');

    if (optional) {
        validator = validator.optional();
    }

    return validator
        .isString()
        .withMessage('Content must be text.')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Content is required.')
        .bail()
        .isLength({
            min: MIN_CONTENT_LENGTH,
            max: MAX_CONTENT_LENGTH,
        })
        .withMessage(
            `Content must be between ${MIN_CONTENT_LENGTH} and ${MAX_CONTENT_LENGTH} characters.`
        );
};

const validateCategory = (optional = false) => {
    let validator = body('category');

    if (optional) {
        validator = validator.optional();
    }

    return validator
        .isString()
        .withMessage('Category must be text.')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Category is required.')
        .bail()
        .isLength({ max: MAX_CATEGORY_LENGTH })
        .withMessage(
            `Category must not exceed ${MAX_CATEGORY_LENGTH} characters.`
        );
};

const validateAllowedFields = (requireFields = false) =>
    body().custom((value, { req }) => {
        const allowedFields = [
            'title',
            'content',
            'category',
            'image',
        ];

        if (
            !value ||
            typeof value !== 'object' ||
            Array.isArray(value)
        ) {
            throw new Error(
                'Request body must be an object.'
            );
        }

        const suppliedFields = Object.keys(value);

        const unexpectedFields = suppliedFields.filter(
            (field) => !allowedFields.includes(field)
        );

        if (unexpectedFields.length > 0) {
            throw new Error(
                `Unsupported update field(s): ${unexpectedFields.join(', ')}.`
            );
        }

        if (
            requireFields &&
            suppliedFields.length === 0 &&
            !req.file
        ) {
            throw new Error(
                'Provide at least one field to update.'
            );
        }

        return true;
    });

exports.getCommunityPostsValidation = [
    query('page')
        .optional()
        .custom((value) =>
            isValidPositiveInteger(value, MAX_PAGE_NUMBER)
        )
        .withMessage(
            `Page must be an integer between 1 and ${MAX_PAGE_NUMBER}.`
        ),

    query('limit')
        .optional()
        .custom((value) =>
            isValidPositiveInteger(value, MAX_PAGE_SIZE)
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
        MAX_CATEGORY_LENGTH
    ),

    query('mine')
        .optional()
        .custom((value) =>
            typeof value === 'string' &&
            ['true', 'false', '1', '0'].includes(value)
        )
        .withMessage(
            'Mine must be true, false, 1 or 0.'
        ),
];

exports.createCommunityValidator = [
    validateTitle(),
    validateContent(),
    validateCategory(),
    validateImage(),
];

exports.updateCommunityValidator = [
    validateAllowedFields(true),
    validateTitle(true),
    validateContent(true),
    validateCategory(true),
    validateImage(),
];

exports.commentCommunityValidator = [
    body('content')
        .isString()
        .withMessage('Comment must be text.')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Comment is required.')
        .bail()
        .isLength({ max: MAX_COMMENT_LENGTH })
        .withMessage(
            `Comment must not exceed ${MAX_COMMENT_LENGTH} characters.`
        ),
];