import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import {
  redisClient,
  upload,
  uploadMultipleFiles,
  deleteFromCloudinary,
} from "./utils/index.js";
import mongoose from "mongoose";
import cors from "cors";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import { Chat, User } from "./model/index.js";
import {
  getHash,
  compareHash,
  generateToken,
  verifyToken,
  verifySocket,
} from "./auth/index.js";
import {
  // checkStatus,
  makeOffline,
  makeOnline,
  sendMsgToReceiver,
  deleteMsg,
  updateMsg,
  addUserToGroup,
  removeUserFromGroup,
  sendMsgToGroup,
  updateGroupMsg,
  deleteGroupMsg,
  sendFileToReceiver,
  delelteFile
} from "./socket-server/socket-cb.js";
import Group from "./model/group.js";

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

io.use(verifySocket);

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log("A user connected with socket id ", socket.id);

  socket.on("active", (payload) => {
    makeOnline({ io, socket, payload });
  });

  socket.on("sendMsg", (payload) => {
    sendMsgToReceiver({ socket, payload });
  });

  // socket.on("getStatus", (payload) => {
  //   checkStatus({ io, socket, payload });
  // });

  socket.on("deleteMsg", (payload) => {
    deleteMsg({ io, socket, payload });
  });

  socket.on("updateMsg", (payload) => {
    updateMsg({ socket, payload });
  });

  socket.on("addToGroup", (payload) => {
    addUserToGroup({ socket, payload });
  });

  socket.on("sendGroupMsg", (payload) => {
    sendMsgToGroup({ socket, payload });
  });

  socket.on("updateGroupMsg", (payload) => {
    updateGroupMsg({ socket, payload });
  });

  socket.on("deleteGroupMsg", (payload) => {
    deleteGroupMsg({ socket, payload });
  });

  socket.on("removeFromGroup", () => {
    removeUserFromGroup({ socket });
  });

  socket.on("sendFiles", (payload) => {
    sendFileToReceiver({ socket, payload });
  });

  socket.on("deleteFile", (payload) => {
    delelteFile({ socket, payload });
  });

  socket.on("disconnect", () => {
    makeOffline({ socket });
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

  const user = await User.findById(userId).populate("contacts.info");

  const isExist = user.contacts.some((el) => el.info.mobile === data.mobile);
  if (isExist) {
    res.status(400).json({ msg: "Contact Already Exist" });
    return;
  }

  user.contacts.push({ name: data.username, info: dbUser });
  await user.save();

  res.status(200).json({ msg: "Added To Contact" });
});

app.get("/user/:userId/contacts", verifyToken, async (req, res) => {
  const userId = req.params.userId;

  const dbUser = await User.findById(userId).populate({
    path: "contacts.info",
    select: "username mobile _id",
  });
  const data = dbUser.contacts;
  res.status(200).json({ msg: "fetch Contacts Sucessfully", data: data });
});

app.post("/user/:userId/group/new", verifyToken, async (req, res) => {
  const userId = req.params.userId;
  const data = req.body.data;

  const newGroup = new Group(data);
  newGroup.members.push(userId);
  await newGroup.save();

  const dbUser = await User.findById(userId);
  dbUser.groups.push(newGroup._id);
  await dbUser.save();

  data.members.forEach(async (mid) => {
    const member = await User.findById(mid);
    member.groups.push(newGroup._id);
    await member.save();
  });

  res.status(200).json({ msg: "Group Created Sucessfully" });
});

app.get("/user/:userId/group", verifyToken, async (req, res) => {
  const userId = req.params.userId;

  const dbUser = await User.findById(userId).populate("groups");
  if (!dbUser) {
    res.status(404).json({ msg: "User not exist" });
    return;
  }
  if (dbUser.groups.length > 0) {
    res
      .status(200)
      .json({ msg: "Groups fetch sucessfully", data: dbUser.groups });
    return;
  }
  res.status(200).json({ msg: "Groups fetch sucessfully", data: [] });
});

app.get("/user/group/:groupId/chats", verifyToken, async (req, res) => {
  const groupId = req.params.groupId;

  const result = await Chat.find({ to: groupId }).sort({ time: 1 });
  console.log(result);

  if (!result) {
    res.status(404).json({ msg: "chat not found" });
    return;
  }
  res
    .status(200)
    .json({ msg: "group chat retreived sucessfully", data: result });
});

app.get("/user/chats/:from/:to", async (req, res) => {
  const { from, to } = req.params;

  const result = await Chat.find({
    $or: [
      { from: from, to: to },
      { from: to, to: from },
    ],
  }).sort({ time: 1 });

  if (!result) {
    res.status(500).json({ msg: "error while fethcing chats" });
    return;
  }

  if (result.length > 0) {
    res
      .status(200)
      .json({ msg: "retrive old chats sucessfully", data: result });
    return;
  }

  res.status(200).json({ msg: "retrive old chats sucessfully", data: [] });
});

app.post(
  "/user/chats/files",
  verifyToken,
  upload.array("files", 10),
  async (req, res) => {
    const imgData = await uploadMultipleFiles(req.files);
    const data = JSON.parse(req.body.data);

    const dataArr = imgData.map((img) => {
      return { ...data, image: img };
    });
    const result = await Chat.insertMany(dataArr);

    res.status(200).json({ msg: "image saved sucessfully", data: result });
  }
);

app.post("/user/chats/file", verifyToken, async (req, res) => {
  const data = req.body.data;
  const ids = [];
  ids.push(data.image.public_id);
  const result = await deleteFromCloudinary(ids);
  const dbResult = await Chat.findByIdAndDelete(data._id);
  console.log(dbResult);
  console.log(result);

  res.status(200).json({ msg: "image delete sucessfully" });
});

app.get("/user/:userId/chats/pendingChats", verifyToken, async (req, res) => {
  const userId = req.params.userId;

  // Convert userId string to ObjectId
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const result = await Chat.aggregate([
    {
      $match: {
        $and: [{ to: objectUserId }, { state: 0 }],
      },
    },
    {
      $group: {
        _id: "$from",
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "fromUser",
      },
    },
    {
      $unwind: "$fromUser",
    },
  ]);

  res
    .status(200)
    .json({ msg: "pending chat count fetch sucessfully", data: result });
});

app.put("/user/:userId/chats/pendingChats", verifyToken, async (req, res) => {
  const userId = req.params.userId;
  const result = await Chat.updateMany(
    { from: userId, to: req.id, state: 0 },
    { state: 1 },
    { runValidators: true }
  );
  if (!result) {
    res
      .status(500)
      .json({ msg: "error while updating pending state of the chat" });
    return;
  }
  res
    .status(200)
    .json({ msg: "pending state of chats updated to complete state" });
});

app.get("/user/logout", verifyToken, (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
  });
  res.status(200).json({ message: "Logged out successfully" });
});
