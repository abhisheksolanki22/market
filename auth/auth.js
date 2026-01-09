const User = require("../model/user");
const express = require("express");
const app = express();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const jwtSecret = 'd05d41d525a5cc9c0df5af90e5c51f188949a72390bf16f0296a79b041f9d22f3061bf';
app.use(express.urlencoded({extended: false}));
app.use(express.json());

exports.register = async (req, res, next) => {
    const { username, password } = req.body;
    if(!username || !password ){
        res.status(400).json({message: "All fields are mandatory!"})
    }
    const userAvilable = await User.findOne({ username });
    if(userAvilable){
        res.status(401).json({message: "User already registered!"});
    }
    if(password.length < 6){
        return res.status(400).json({messege: "Password is less than 6 character"});
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("HAshed password: ", hashedPassword);
    // try {
        await User.create({
            username,
            password: hashedPassword,
        })
        // .then(user => res.status(200).json({messege: "User created sucessfully.", user}))
        .then((user) => {
            const maxAge = 3 * 60 * 60;
            const token = jwt.sign(
              { id: user._id, username, role: user.role },
              jwtSecret,
              {
                expiresIn: maxAge, // 3hrs in sec
              }
            );
            res.cookie("jwt", token, {
              httpOnly: true,
              maxAge: maxAge * 1000, // 3hrs in ms
            });
            res.status(201).json({
              message: "User successfully created",
              user: user._id,
            });
          })
          .catch((error) =>
            res.status(400).json({
              message: "User not successful created",
              error: error.message,
            })
          );
    // } catch (error) {
    //     res.status(401).json({messege: "User not sucessfully created", error: error.messege,})
    // }
}

exports.login = async (req, res, next) => {
    const { username, password } = req.body;
    if(!username || !password){
        return res.send(400).json({
            message: "All the fields are mandatory!",
        })
    }
    try {
        const user = await User.findOne({ username })
        if(!user){
            res.send(401).json({
                message: "Login not sucessful",
                error: "User not found",
            })
        } else {
            // comparing given password with hashed password
    //         bcrypt.compare(password, user.password).then(function (result) {
    //           result
    //             ? res.status(200).json({
    //                 message: "Login successful",
    //                 user,
    //               })
    //             : res.status(400).json({ message: "Login not succesful" })
    //         })
    //       }
    // } catch (error) {
    //     res.send(400).json({
    //         message: "An error occured",
    //         error: error.message,
    //     })
    // }
    bcrypt.compare(password, user.password).then(function (result) {
        if (result) {
          const maxAge = 3 * 60 * 60;
          const token = jwt.sign(
            { id: user._id, username, role: user.role },
            jwtSecret,
            {
              expiresIn: maxAge, // 3hrs in sec
            }
          );
          res.cookie("jwt", token, {
            httpOnly: true,
            maxAge: maxAge * 1000, // 3hrs in ms
          });
          req.session.user_id = user._id;
          res.status(201).json({
            message: "User successfully Logged in",
            user: user._id,
          });
        } else {
          res.status(400).json({ message: "Login not succesful" });
        }
      });
    }
  } catch (error) {
    res.status(400).json({
      message: "An error occurred",
      error: error.message,
    });
  }
}

