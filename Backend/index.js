import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { redisClient } from "./utils/index.js";
import mongoose from "mongoose";
import cors from "cors";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import { User } from "./model/index.js";
import {
  getHash,
  compareHash,
  generateToken,
  verifyToken,
} from "./auth/index.js";

const port = 3000;
const corsOptions = {
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true,
};

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: corsOptions,
});

// server instance is created
server.listen(port, () => {
  console.log(`App is listening on port ${port}`);
});

// connecting to db
main().catch((err) => console.log(err));
async function main() {
  await mongoose.connect("mongodb://localhost:27017/Chatty");
  console.log("db connneted sucessfully...");
}

// connect to redis server
redisClient
  .connect()
  .then(() => {
    console.log("redis connected sucessfully....");
  })
  .catch((err) => {
    console.log("error while connecting with redis " + err);
  });

app.use(cors(corsOptions));

// parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded());

// parse application/json
app.use(bodyParser.json());

// to parse cookie
app.use(cookieParser());

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log("A user connected with socket id ", socket.id);

  socket.on("sendMsg", (payload) => {
    console.log(payload);
    const { to, msg } = payload;
    socket.to(to).emit("rm", { msg: msg });
    console.log("msg sent to client");
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected with socket id ", socket.id);
  });
});

// routes
app.post("/user/signup", async (req, res) => {
  const data = req.body.data;
  data.password = await getHash(data.password);

  // checking for mobile no or email already exist or not
  const dbUser = await User.findOne({
    $or: [{ email: data.email }, { mobile: data.mobile }],
  });

  if (dbUser) {
    res.status(500).json({ msg: "Email or Mobile Number Already Exist" });
    return;
  }

  // creating and adding new user
  const newUser = new User(data);
  const result = await newUser.save();
  const token = generateToken(result);

  if (!token) {
    res.status(500).json({ msg: "error while generating token" });
    return;
  }

  res.cookie("token", token, {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
  });

  res.status(200).json({ msg: "User Creted Sucessfully", data: result });
});

app.post("/user/login", async (req, res) => {
  const data = req.body.data;

  const { email, password } = data;
  const dbUser = await User.findOne({ email: email });

  if (!dbUser) {
    res.status(404).json({ msg: "User Not Found!!" });
    return;
  }

  const result = await compareHash(password, dbUser.password);

  if (!result) {
    res.status(404).json({ msg: "Password Not Match!!" });
    return;
  }

  const token = generateToken(dbUser);

  if (!token) {
    res.status(500).json({ msg: "Error While Generating Token" });
    return;
  }

  res.cookie("token", token, {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
  });

  res.status(200).json({ msg: "User LoggedIn Sucessfully", data: dbUser });
});

app.post("/user/:userId/addToContact", verifyToken, async (req, res) => {
  const data = req.body.data;
  const userId = req.params.userId;

  const dbUser = await User.findOne({ mobile: data.mobile });

  if (!dbUser) {
    res.status(404).json({ msg: "User Not Exist!!!" });
    return;
  }

  const user = await User.findById(userId);

  const isExist = user.contacts.some((el) => el.mobile === data.mobile);
  if (isExist) {
    res.status(400).json({ msg: "Contact Already Exist" });
    return;
  }

  user.contacts.push(data);
  await user.save();

  res.status(200).json({ msg: "Added To Contact" });
});

app.get("/user/:userId/contacts", verifyToken, async (req, res) => {
  const userId = req.params.userId;

  const dbUser = await User.findById(userId);
  const data = dbUser.contacts;
  res.status(200).json({ msg: "fetch Contacts Sucessfully", data: data });
});

app.get("/user/logout", verifyToken, (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
  });
  res.status(200).json({ message: "Logged out successfully" });
});
