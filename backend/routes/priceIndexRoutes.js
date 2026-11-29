const express = require('express');

const router = express.Router();

const ensureAuthenticated =
    require('../middleware/ensureAuthenticated');

const validateRequest =
    require('../middleware/validateRequest');

const {
    createPriceIndex,
    getPriceIndexes,
    deletePriceIndex,
} = require('../controllers/priceIndexController');

const {
    createPriceValidator,
    getPriceIndexesValidation,
} = require('../validators');

router.post(
    '/',
    ensureAuthenticated,
    createPriceValidator,
    validateRequest,
    createPriceIndex
);

router.get(
    '/',
    ensureAuthenticated,
    getPriceIndexesValidation,
    validateRequest,
    getPriceIndexes
);

router.delete(
    '/:id',
    ensureAuthenticated,
    deletePriceIndex
);

module.exports = router;