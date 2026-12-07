import "dotenv/config";
import express from "express";
import passport from "passport";
import passportGoogle from "passport-google-oauth20";

const app = express();
const { Strategy: GoogleStrategy } = passportGoogle;

// 1. Initialize Passport middleware
app.use(passport.initialize());

// 2. Configure the Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.OAUTH_CLIENT_ID,
      clientSecret: process.env.OAUTH_CLIENT_SECRET,
      callbackURL: "http://localhost:3000/auth/google/callback",
    },
    (accessToken, refreshToken, profile, done) => {
      // Runs after Google redirects back with the user's profile & tokens
      console.log("Google Profile:", profile);
      console.log("Access Token:", accessToken);

      return done(null, profile);
    }
  )
);

// Health check route
app.get("/", (req, res) => {
  res.send("server is healthy");
});

// 3. Step 1 & 2 of Flow: Redirect user to Google Login
app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false, // Disabled since express-session isn't installed yet
  })
);

// 4. Step 4–6 of Flow: Google redirects back here with the auth code
app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/",
    session: false,
  }),
  (req, res) => {
    // User data from `done(null, profile)` is now available in `req.user`
    res.json({
      message: "Google OAuth successful!",
      user: req.user,
    });
  }
);

app.listen(3000, () => {
  console.log("server is running on http://localhost:3000");
});
