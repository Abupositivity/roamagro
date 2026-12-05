const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const generateToken = require('../utils/generateToken');
const { sendEmail } = require('../utils/email');
const { createRawToken, hashToken } = require('../utils/authTokens');

const {
    TERMS_VERSION,
    TERMS_ACCEPTANCE_REQUIRED
} = require('../config/terms');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

const getSafeUser = user => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    profilePhoto: user.profilePhoto || '',
    bio: user.bio || '',
    phone: user.phone || '',
    state: user.state || '',
    location: user.location || '',
    lga: user.lga || '',
    language: user.language || 'English',
    role: user.role,
    isVerified: user.isVerified,
    termsAcceptedVersion: user.termsAcceptedVersion || null,
    termsAcceptedAt: user.termsAcceptedAt || null,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});

const validateTermsAcceptance = body => {
    if (!TERMS_ACCEPTANCE_REQUIRED) {
        return {};
    }

    if (body.termsAccepted !== true) {
        throw new AppError(
            'You must accept the Terms and Conditions to continue.',
            400
        );
    }

    if (body.termsVersion !== TERMS_VERSION) {
        throw new AppError(
            'Please review and accept the current Terms and Conditions.',
            400
        );
    }

    return {
        termsAcceptedVersion: TERMS_VERSION,
        termsAcceptedAt: new Date()
    };
};

const escapeHtml = value =>
    String(value || '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);

const ensureAccountActive = async user => {
    if (user.accountStatus !== 'suspended') {
        return;
    }

    const suspensionEnd = user.suspendedUntil
        ? new Date(user.suspendedUntil).getTime()
        : NaN;

    if (!Number.isFinite(suspensionEnd) || suspensionEnd > Date.now()) {
        throw new AppError(
            'Your RoamAgro account is currently suspended.',
            403
        );
    }

    user.accountStatus = 'active';
    user.suspensionReason = '';
    user.suspendedAt = null;
    user.suspendedUntil = null;

    await user.save({
        validateBeforeSave: false
    });
};

const sendVerificationEmail = async user => {
    const rawToken = createRawToken();

    user.emailVerificationToken = hashToken(rawToken);
    user.emailVerificationExpires = new Date(
        Date.now() + 24 * 60 * 60 * 1000
    );

    await user.save({
        validateBeforeSave: false
    });

    const verificationUrl =
        `${frontendUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;

    const safeName = escapeHtml(user.name);

    await sendEmail({
        to: user.email,
        subject: 'Verify your RoamAgro email',
        text: `Verify your RoamAgro account: ${verificationUrl}`,
        html: `
            <h2>Verify your RoamAgro account</h2>
            <p>Hello ${safeName},</p>
            <p>Please verify your email address and set your password to activate your RoamAgro account.</p>
            <p>If you did not request this registration, you can safely ignore this email.</p>
            <p><a href="${verificationUrl}">Verify Email Address</a></p>
            <p>This link expires in 24 hours.</p>
        `
    });
};

exports.registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    validateTermsAcceptance(req.body);

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        if (!existingUser.isVerified) {
            await sendVerificationEmail(existingUser);

            return res.status(200).json({
                success: true,
                message: 'A new verification email has been sent.'
            });
        }

        throw new AppError(
            'Email already registered.',
            409
        );
    }

    const user = await User.create({
        name,
        email: normalizedEmail,
        password,
        isVerified: false
    });

    await sendVerificationEmail(user);

    res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email to verify your account.',
        data: {
            email: user.email
        }
    });
});

exports.verifyEmail = asyncHandler(async (req, res) => {
    const { token, password } = req.body;

    if (typeof token !== 'string' || !token.trim()) {
        throw new AppError(
            'Email verification token is required.',
            400
        );
    }

    const hashedToken = hashToken(token);

    const existingUser = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: {
            $gt: new Date()
        },
        isVerified: false
    })
        .select('_id')
        .lean();

    if (!existingUser) {
        throw new AppError(
            'This verification link is invalid or has expired.',
            400
        );
    }

    const termsAcceptance = validateTermsAcceptance(req.body);

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.findOneAndUpdate(
        {
            _id: existingUser._id,
            emailVerificationToken: hashedToken,
            emailVerificationExpires: {
                $gt: new Date()
            },
            isVerified: false
        },
        {
            $set: {
                password: hashedPassword,
                isVerified: true,
                emailVerificationToken: null,
                emailVerificationExpires: null,
                passwordResetToken: null,
                passwordResetExpires: null,
                ...termsAcceptance
            },
            $inc: {
                tokenVersion: 1
            }
        },
        {
            new: true
        }
    ).select('_id');

    if (!user) {
        throw new AppError(
            'This verification link is invalid or has expired.',
            400
        );
    }

    res.json({
        success: true,
        message: 'Email verified successfully. You can now log in.'
    });
});

exports.loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
        email: normalizedEmail
    });

    if (
        !user ||
        !user.password ||
        !(await user.matchPassword(password))
    ) {
        throw new AppError(
            'Invalid email or password.',
            401
        );
    }

    await ensureAccountActive(user);

    if (!user.isVerified) {
        throw new AppError(
            'Please verify your email address before logging in.',
            403
        );
    }

    res.json({
        success: true,
        message: 'Login successful.',
        data: {
            token: generateToken(
                user._id,
                user.tokenVersion ?? 0
            ),
            user: getSafeUser(user)
        }
    });
});

exports.googleAuth = asyncHandler(async (req, res) => {
    const { token } = req.body;

    if (typeof token !== 'string' || !token.trim()) {
        throw new AppError(
            'Google sign-in token is required.',
            400
        );
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
        throw new AppError(
            'Google sign-in is not configured.',
            500
        );
    }

    let payload;

    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        payload = ticket.getPayload();
    } catch (error) {
        throw new AppError(
            'Google sign-in token is invalid or expired.',
            401
        );
    }

    if (
        !payload ||
        !payload.sub ||
        !payload.email ||
        payload.email_verified !== true
    ) {
        throw new AppError(
            'Google must provide a verified email address to sign in.',
            401
        );
    }

    const normalizedEmail =
        payload.email.toLowerCase().trim();

    const googleIsAuthoritative =
        normalizedEmail.endsWith('@gmail.com') ||
        (
            typeof payload.hd === 'string' &&
            Boolean(payload.hd.trim())
        );

    let user = await User.findOne({
        googleId: payload.sub
    });

    if (!user) {
        user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            if (!googleIsAuthoritative) {
                throw new AppError(
                    'Please register and verify your email address directly.',
                    403
                );
            }

            const termsAcceptance =
                validateTermsAcceptance(req.body);

            user = await User.create({
                googleId: payload.sub,
                name:
                    payload.name ||
                    normalizedEmail.split('@')[0],
                email: normalizedEmail,
                profilePhoto: payload.picture || '',
                isVerified: true,
                ...termsAcceptance
            });
        } else {
            await ensureAccountActive(user);

            if (
                user.googleId &&
                user.googleId !== payload.sub
            ) {
                throw new AppError(
                    'This email account is linked to a different Google account.',
                    409
                );
            }

            if (!user.isVerified || !googleIsAuthoritative) {
                throw new AppError(
                    'Please use your existing email account to sign in or recover your password.',
                    403
                );
            }

            user.googleId = payload.sub;

            if (!user.profilePhoto && payload.picture) {
                user.profilePhoto = payload.picture;
            }

            await user.save();
        }
    }

    await ensureAccountActive(user);

    if (!user.isVerified) {
        throw new AppError(
            'Please verify your email address.',
            403
        );
    }

    res.json({
        success: true,
        message: 'Google login successful.',
        data: {
            token: generateToken(
                user._id,
                user.tokenVersion ?? 0
            ),
            user: getSafeUser(user)
        }
    });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
        email: normalizedEmail
    });

    if (user) {
        const rawToken = createRawToken();

        user.passwordResetToken = hashToken(rawToken);
        user.passwordResetExpires = new Date(
            Date.now() + 30 * 60 * 1000
        );

        await user.save({
            validateBeforeSave: false
        });

        const resetUrl =
            `${frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

        const safeName = escapeHtml(user.name);

        await sendEmail({
            to: user.email,
            subject: 'Reset your RoamAgro password',
            text: `Reset your RoamAgro password: ${resetUrl}`,
            html: `
                <h2>Password Reset</h2>
                <p>Hello ${safeName},</p>
                <p>We received a request to reset your RoamAgro password.</p>
                <p><a href="${resetUrl}">Reset Password</a></p>
                <p>This link expires in 30 minutes.</p>
                <p>If you did not request this, you can safely ignore this email.</p>
            `
        });
    }

    res.json({
        success: true,
        message: 'If an account exists for that email, password reset instructions have been sent.'
    });
});

exports.resetPassword = asyncHandler(async (req, res) => {
    const { token, password } = req.body;

    if (typeof token !== 'string' || !token.trim()) {
        throw new AppError(
            'Password reset token is required.',
            400
        );
    }

    const hashedToken = hashToken(token);

    const tokenFilter = {
        passwordResetToken: hashedToken,
        passwordResetExpires: {
            $gt: new Date()
        }
    };

    const existingUser = await User.findOne(tokenFilter)
        .select('_id')
        .lean();

    if (!existingUser) {
        throw new AppError(
            'This password reset link is invalid or has expired.',
            400
        );
    }

    const hashedPassword = await bcrypt.hash(
        password,
        10
    );

    const user = await User.findOneAndUpdate(
        {
            _id: existingUser._id,
            passwordResetToken: hashedToken,
            passwordResetExpires: {
                $gt: new Date()
            }
        },
        {
            $set: {
                password: hashedPassword,
                passwordResetToken: null,
                passwordResetExpires: null
            },
            $inc: {
                tokenVersion: 1
            }
        },
        {
            new: true
        }
    ).select('_id');

    if (!user) {
        throw new AppError(
            'This password reset link is invalid or has expired.',
            400
        );
    }

    res.json({
        success: true,
        message: 'Password reset successfully.'
    });
});

exports.getCurrentUser = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        data: getSafeUser(req.user)
    });
});