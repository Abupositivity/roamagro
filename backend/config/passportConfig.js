const passport = require('passport');
const User = require('../models/User');

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id)
            .select(
                '-password -emailVerificationToken ' +
                '-emailVerificationExpires -passwordResetToken ' +
                '-passwordResetExpires'
            );

        done(null, user || false);
    } catch (error) {
        done(error);
    }
});