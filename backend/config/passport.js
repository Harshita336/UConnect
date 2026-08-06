const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

// Gracefully handle missing or dummy Google OAuth credentials to prevent app startup crashes
const hasGoogleConfig = process.env.GOOGLE_CLIENT_ID && !process.env.GOOGLE_CLIENT_ID.includes("dummy");

if (hasGoogleConfig) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;

          if (!email) {
            return done(null, false, { message: "No email found from Google" });
          }

          if (!email.endsWith(allowedDomain)) {
            console.log(`🚫 Rejected login from non-university email: ${email}`);
            return done(null, false, {
              message: "Only university email accounts are allowed",
            });
          }

          console.log(`✅ Allowing login for: ${email}`);

          let user = await User.findOne({ email });

          if (!user) {
            user = await User.create({
              googleId: profile.id,
              name: profile.displayName,
              email,
              picture: profile.photos?.[0]?.value,
              role: "student",
            });
          } else if (!user.googleId) {
            user.googleId = profile.id;
            user.picture = profile.photos?.[0]?.value || user.picture;
            await user.save();
          }

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
} else {
  console.warn("\n⚠️  [OAuth Warning] Google OAuth is not configured. Google sign-in will not work.");
  console.warn("👉 Fill in GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env to enable it.\n");
  console.warn("Google OAuth not configured; skipping GoogleStrategy registration.");
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});