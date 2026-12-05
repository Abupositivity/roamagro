const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        password: {
            type: String,
            required: function () {
                return !this.googleId;
            },
            minlength: 6
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true
        },
        profilePhoto: {
            type: String,
            default: ''
        },
        profilePhotoPublicId: {
            type: String,
            default: ''
        },
        bio: {
            type: String,
            default: '',
            trim: true,
            maxlength: 500
        },
        phone: {
            type: String,
            default: ''
        },
        state: {
            type: String,
            default: ''
        },
        location: {
            type: String,
            default: ''
        },
        lga: {
            type: String,
            default: ''
        },
        language: {
            type: String,
            enum: ['English', 'Hausa'],
            default: 'English'
        },
        role: {
            type: String,
            enum: [
                'farmer',
                'buyer',
                'extension_officer',
                'admin'
            ],
            default: 'farmer'
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        termsAcceptedVersion: {
            type: String,
            default: null
        },
        termsAcceptedAt: {
            type: Date,
            default: null
        },
        accountStatus: {
            type: String,
            enum: ['active', 'suspended'],
            default: 'active',
            index: true
        },
        suspensionReason: {
            type: String,
            default: ''
        },
        suspendedAt: {
            type: Date,
            default: null
        },
        suspendedUntil: {
            type: Date,
            default: null
        },
        emailVerificationToken: {
            type: String,
            default: null
        },
        emailVerificationExpires: {
            type: Date,
            default: null
        },
        passwordResetToken: {
            type: String,
            default: null
        },
        passwordResetExpires: {
            type: Date,
            default: null
        },
        tokenVersion: {
            type: Number,
            default: 0,
            min: 0
        },
        quotaRevision: {
            type: Number,
            default: 0,
            min: 0,
            select: false
        },
        subscription: {
            plan: {
                type: String,
                enum: ['free', 'premium'],
                default: 'free'
            },
            billingCycle: {
                type: String,
                enum: ['monthly', 'annual', null],
                default: null
            },
            startsAt: {
                type: Date,
                default: null
            },
            expiresAt: {
                type: Date,
                default: null
            }
        }
    },
    {
        timestamps: true
    }
);

UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.index({
    accountStatus: 1,
    name: 1,
    _id: 1
});

UserSchema.index({
    accountStatus: 1,
    createdAt: -1,
    _id: -1
});

module.exports = mongoose.model('User', UserSchema);