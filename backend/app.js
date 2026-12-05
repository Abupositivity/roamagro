require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const passport = require('passport');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');

require('./config/passportConfig');

const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const farmProjectRoutes = require('./routes/farmProjectRoutes');
const marketplaceRoutes = require('./routes/marketplaceRoutes');
const priceIndexRoutes = require('./routes/priceIndexRoutes');
const communityRoutes = require('./routes/communityRoutes');
const agriFeedRoutes = require('./routes/agriFeedRoutes');
const financialRoutes = require('./routes/financialRoutes');
const priceAlertRoutes = require('./routes/priceAlertRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userRoutes = require('./routes/userRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const advertisementRoutes = require('./routes/advertisementRoutes');

const { handlePaystackWebhook } = require('./controllers/paymentController');

const getAllowedOrigins = () => {
    const configuredOrigins = (
        process.env.FRONTEND_URL || 'http://localhost:3000'
    )
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);

    const knownOrigins = [
        'https://roamagro-frontend.onrender.com',
        'https://roamagro.com',
        'https://www.roamagro.com',
    ];

    if (process.env.NODE_ENV !== 'production') {
        knownOrigins.push(
            'http://localhost:3000',
            'http://localhost:3001'
        );
    }

    const origins = [...new Set([
        ...configuredOrigins,
        ...knownOrigins,
    ])];

    return origins.map(origin => {
        let parsedOrigin;

        try {
            parsedOrigin = new URL(origin);
        } catch {
            throw new Error(
                `Invalid FRONTEND_URL origin: ${origin}`
            );
        }

        if (
            !['http:', 'https:'].includes(parsedOrigin.protocol) ||
            parsedOrigin.origin !== origin.replace(/\/+$/, '')
        ) {
            throw new Error(
                `FRONTEND_URL must contain valid origins without paths: ${origin}`
            );
        }

        if (
            process.env.NODE_ENV === 'production' &&
            parsedOrigin.protocol !== 'https:'
        ) {
            throw new Error(
                'Production frontend origins must use HTTPS.'
            );
        }

        return parsedOrigin.origin;
    });
};

const createApp = ({ sessionStore } = {}) => {
    const app = express();
    const allowedOrigins = getAllowedOrigins();

    const apiLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 600,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: {
            success: false,
            message: 'Too many requests. Please try again later.',
        },
    });

    app.disable('x-powered-by');
    app.set('json spaces', 2);

    if (process.env.NODE_ENV === 'production') {
        app.set('trust proxy', 1);
    }

    app.use(helmet({
        crossOriginResourcePolicy: {
            policy: 'cross-origin',
        },
        crossOriginOpenerPolicy: {
            policy: 'same-origin-allow-popups',
        },
    }));

    app.use(compression());

    if (process.env.NODE_ENV === 'development') {
        app.use(morgan('dev'));
    } else {
        app.use(morgan(
            ':method :status :res[content-length] - :response-time ms'
        ));
    }

    app.use(cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            const error = new Error('Origin not allowed by CORS.');
            error.statusCode = 403;

            return callback(error);
        },
        credentials: true,
        methods: [
            'GET',
            'POST',
            'PUT',
            'PATCH',
            'DELETE',
            'OPTIONS',
        ],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
        ],
    }));

    app.post(
        '/api/v1/payments/webhook',
        express.raw({
            type: 'application/json',
            limit: '256kb',
        }),
        handlePaystackWebhook
    );

    app.use('/api/v1', (req, res, next) => {
        if (
            req.path === '/health' ||
            req.method === 'OPTIONS'
        ) {
            return next();
        }

        return apiLimiter(req, res, next);
    });

    app.use(express.json({
        limit: '10mb',
    }));

    app.use(express.urlencoded({
        extended: true,
        limit: '10mb',
    }));

    const store = sessionStore || MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        ttl: 60 * 60 * 24,
    });

    app.use(session({
        name: 'roamagro.sid',
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 24,
        },
    }));

    app.use(passport.initialize());
    app.use(passport.session());

    app.get('/api/v1/health', (req, res) => {
        res.status(200).json({
            success: true,
            message: 'RoamAgro API is running.',
            version: process.env.API_VERSION || '1.0.0',
            uptime: process.uptime(),
            timestamp: new Date().toISOString(),
        });
    });

    app.use('/api/v1/auth', authRoutes);
    app.use('/api/v1/dashboard', dashboardRoutes);
    app.use('/api/v1/farm-projects', farmProjectRoutes);
    app.use('/api/v1/marketplace', marketplaceRoutes);
    app.use('/api/v1/price-index', priceIndexRoutes);
    app.use('/api/v1/financial', financialRoutes);
    app.use('/api/v1/price-alerts', priceAlertRoutes);
    app.use('/api/v1/community', communityRoutes);
    app.use('/api/v1/feed', agriFeedRoutes);
    app.use('/api/v1/notifications', notificationRoutes);
    app.use('/api/v1/users', userRoutes);
    app.use('/api/v1/connections', connectionRoutes);
    app.use('/api/v1/subscription', subscriptionRoutes);
    app.use('/api/v1/payments', paymentRoutes);
    app.use('/api/v1/advertisements', advertisementRoutes);

    app.get('/', (req, res) => {
        res.json({
            success: true,
            application: 'RoamAgro API',
            version: process.env.API_VERSION || '1.0.0',
            documentation: '/api/v1/health',
        });
    });

    if (process.env.NODE_ENV === 'production') {
        const frontendBuildPath = path.join(
            __dirname,
            '../frontend/build'
        );

        app.use(express.static(frontendBuildPath));

        app.get(/^\/(?!api(?:\/|$)).*/, (req, res, next) => {
            res.sendFile(
                path.join(frontendBuildPath, 'index.html'),
                error => {
                    if (error) {
                        next(error);
                    }
                }
            );
        });
    }

    app.use(notFound);
    app.use(errorHandler);

    return app;
};

module.exports = createApp;