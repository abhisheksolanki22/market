const express = require("express");
const app = express();
const port = 5000;
const fs = require("fs");
const cookieParser = require("cookie-parser");
const { adminAuth, userAuth } = require("./middleware/auth.js");

const connectDB = require("./db");
connectDB();

// session
const session = require("express-session");

// for form submission
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// cookie parser
app.use(cookieParser());

// users schmea
const User = require("./model/user");

// blogs schema
const Blog = require("./model/blog");

app.use(express.static(__dirname + "/views"));

app.use(
  session({
    secret: "It is secret key",
    saveUninitialized: true,
    resave: true,
  })
);

// message session
app.use((req, res, next) => {
  res.locals.message = req.session.message;
  delete req.session.message;
  next();
});

app.use((req, res, next) => {
  res.locals.user = req.session.user_id;
  next();
});

app.set("view engine", "ejs");

app.use("/api/auth", require("./auth/route"));

// multer
const multer = require("multer");

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    return cb(null, "./views/admin/upload_images/");
  },
  filename: function (req, file, cb) {
    return cb(null, `${Date.now()}-${file.originalname}`);
  },
});

var upload = multer({ storage: storage });

// home page
app.get("/", (req, res) => {
  const title = "Home Page";
  res.render("./index", {
    title,
  });
});

app.get("/contact", (req, res) => {
  const title = "Contact Page";
  res.render("./contact-us", {
    title,
  });
});

app.get("/about", (req, res) => {
  const title = "About Page";
  res.render("./about-us", {
    title,
  });
});


app.get("/blog", async (req, res) => {
  const title = "Blog Page";
  const data = await Blog.find();
  res.render("./blog", {
    title,
    blogDatas: data,
  });
});

// app.get("*", (req, res) => {
//   const title = "404 page";
//   res.render("./404", {
//     title,
//   });
// });

app.get("/admin", adminAuth, (req, res) => {
  const title = "Admin Page";
  res.render("./admin/admin", {
    title,
  });
});
// app.get("/basic", userAuth, (req, res) => res.send("User Route"));

app.get("/register", (req, res) => {
  const title = "Register Page";
  res.render("./register", {
    title,
  });
});

app.get("/login", (req, res) => {
  const title = "Login Page";
  res.render("./login", {
    title,
  });
});

// app.get("/logout", (req, res) => {
//   res.clearCookie(req.user);
//   req.session.destroy();
//   res.redirect('/')
// });

app.get("/logout", (req, res) => {
  res.cookie("jwt", "", { maxAge: "1" })
  res.clearCookie(req.user);
  req.session.destroy();
  res.redirect("/")
})

app.get("/add_blog", adminAuth, (req, res) => {
  const title = "Add Blog";
  res.render("./admin/add_blog", {
    title,
  });
});

app.post("/add_blog", upload.single("blogImage"), async (req, res, next) => {
  // let data = new Blog(req.body);
  // let result = await data.save();
  // console.log(result);
  const data = Blog.create({
    blogImage: req.file.filename,
    title: req.body.title,
    content: req.body.content,
  });
  // console.log(req.body);
  if (data) {
    req.session.message = {
      type: "success",
      message: "Blog added Successfully",
    };
    res.redirect("/add_blog");
  }
});

app.get("/delete_blog/:_id", adminAuth, async (req, res) => {
  let data = await Blog.deleteOne({ _id: req.params });
  if (data) {
    req.session.message = {
      type: "success",
      message: "Blog Deleted successfuly.",
    };
    res.redirect("/admin_blog");
  } else {
    req.session.message = {
      type: "danger",
      message: "Blog not deleted.",
    };
  }
});
app.get("/admin_blog", adminAuth, async (req, res) => {
  const title = "Admin Blog";
  let data = await Blog.find();
  res.render("./admin/admin_blog", {
    // user: req.user,
    blogDatas: data,
    title,
  });
});

app.get("/edit_blog/:_id", adminAuth, async (req, res) => {
  const title = "Edit Blog";
  console.log(req.params);
  let data = await Blog.find({ _id: req.params });
  res.render("./admin/update_blog", {
    blogDatas: data,
    title,
  });
});

// const upload2 = multer({storage: storage})

app.post("/edit_blog/:_id", upload.single("blogImage"), async (req, res) => {
  let id = req.params._id;
    let new_image = '';
    // it will delete existing file if it is present
    if (req.file) {
        new_image = req.file.filename;
        try {
            fs.unlinkSync('./admin/upload_images' + req.body.blogImage)
        } catch (error) {
            console.log(error);
        }
    } else {
        new_image = req.body.blogImage
    }
  const data = await Blog.findByIdAndUpdate(id, {
    blogImage: new_image,
    title: req.body.title,
    content: req.body.content,
  });
  if (data) {
    // creating session for alert
    req.session.message = {
      type: "success",
      message: "Blog Updated Successfully",
    };
    res.redirect("/admin_blog");
    // console.log(req.file);
  } else {
    req.session.message = {
      type: "danger",
      message: "an error occured",
    };
  }
});

app.listen(port, () => {
  console.log(`Server listen to port ${port}`);
});

// handling error
process.on("unhandledRejection", (err) => {
  console.log(`An error occupied ${err.message}`);
  server.close(() => process.exit(1));
});
