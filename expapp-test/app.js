const express               = require('express'),
      expSession            = require("express-session"),
      app                   = express(),
      mongoose              = require("mongoose"),
      passport              = require("passport"),
      bodyParser            = require("body-parser"),
      LocalStrategy         = require("passport-local"),
      passportLocalMongoose = require("passport-local-mongoose"),
      User                  = require("./models/user"),
      mongoSanitize         = require('express-mongo-sanitize'),
      rateLimit             = require('express-rate-limit'),
      xss                   = require('xss-clean'),
      helmet                = require('helmet');

// Connecting database
mongoose.connect("mongodb://localhost/auth_demo");

// Helmet should be early
app.use(helmet());

// Session
app.use(expSession({
    secret: "mysecret",
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        secure: false,          // localhost
        maxAge: 10 * 60 * 1000  // 10 minutes
    }
}));

// Body parser (payload limit)
app.use(bodyParser.urlencoded({
    extended: true,
    limit: '10kb'
}));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
passport.use(new LocalStrategy(User.authenticate()));

app.set("view engine", "ejs");
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static("public"));

//=======================
//      O W A S P
//=======================

// Rate limiting (Broken Authentication / DOS)
const limit = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 100,
    message: "Too many requests, please try again later."
});
app.use("/login", limit);
app.use("/register", limit);

// Injection protection
app.use(mongoSanitize());

// XSS protection
app.use(xss());

//=======================
//      R O U T E S
//=======================
app.get("/", (req, res) => {
    res.render("home");
});

app.get("/userprofile", (req, res) => {
    res.render("userprofile");
});

app.get("/login", (req, res) => {
    res.render("login");
});

app.post("/login",
    passport.authenticate("local", {
        successRedirect: "/userprofile",
        failureRedirect: "/login"
    })
);

app.get("/register", (req, res) => {
    res.render("register");
});

app.post("/register", (req, res) => {
    const { username, password, email, phone } = req.body;

    // Validation
    if (!username || username.length < 4) {
        return res.render("register", {
            error: "Username must be at least 4 characters long."
        });
    }

    if (!password || password.length < 6) {
        return res.render("register", {
            error: "Password must be at least 6 characters long."
        });
    }

    // Create User 
    User.register(
        new User({ username, email, phone }),
        password,
        function (err, user) {
            if (err) {
                console.log(err);
                return res.render("register", {
                    error: "Username already exists."
                });
            }
            passport.authenticate("local")(req, res, function () {
                res.redirect("/login");
            });
        }
    );
});

app.get("/logout", (req, res) => {
    req.logout();
    res.redirect("/");
});

// Server
app.listen(process.env.PORT || 3000, function (err) {
    if (err) {
        console.log(err);
    } else {
        console.log("Server Started At Port 3000");
    }
});