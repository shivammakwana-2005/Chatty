import { Chat, User } from "../model/index.js";
import { redisClient } from "../utils/index.js";

const makeOnline = async ({ io, payload, socket }) => {
  const { mobile } = payload;
  if (mobile != null || mobile != undefined) {
    const result = await redisClient.set(mobile, socket.id);
    // brodcastStatus(io, socket, "online");
  }
  console.log("user activate with mobile no :", mobile);
};

const sendMsgToReceiver = async ({ payload, socket }) => {
  const { msgPayload, receiverMobile } = payload;

  if (receiverMobile == null) {
    console.log("error while sending msg");
    return;
  }

  // sending msg to receiver
  const receiverSocketId = await redisClient.get(receiverMobile);
  if (receiverSocketId != null) {
    socket.to(receiverSocketId).emit("receiveMsg", msgPayload);
  } else {
    msgPayload.state = 0;
  }

  const newChat = await Chat(msgPayload);
  newChat
    .save()
    .then((data) => {
      console.log(data);
    })
    .catch((e) => {
      console.log("error while saving chat to db ", e);
    });
};

const makeOffline = async ({ io, socket }) => {
  if (socket.mobile == null || socket.mobile == undefined) {
    console.log("error while sending chats to db when user disconnects");
    return;
  }

  const senderMobile = socket.mobile;
  // deleting entry from redis to make user offline
  const result = await redisClient.del(senderMobile);
  // brodcastStatus(io, socket, "offline");
  console.log("A user disconnected with socket id ", socket.id);
};

const deleteMsg = async ({ socket, payload }) => {
  const { receiverMobile, msgPayload } = payload;

  if (receiverMobile == null || receiverMobile == undefined) {
    console.log("error while deleteing msg receiver mobie no not get");
    return;
  }

  const receiverSocketId = await redisClient.get(receiverMobile);
  if (receiverSocketId) {
    socket.to(receiverSocketId).emit("deleteMsgReceiver", { msgPayload });
  }

  const result = await Chat.findByIdAndDelete(msgPayload._id);

  console.log(result);
};

const updateMsg = async ({ socket, payload }) => {
  const { oldChatObj, updatedMsg, receiverMobile } = payload;

  if (receiverMobile == null || receiverMobile == undefined) {
    console.log("error while deleteing msg receiver mobile number not get");
    return;
  }

  const receiverSocketId = await redisClient.get(receiverMobile);
  if (receiverSocketId) {
    socket
      .to(receiverSocketId)
      .emit("updateMsgReceiver", { oldChatObj, updatedMsg });
  }

  const result = await Chat.findByIdAndUpdate(
    oldChatObj._id,
    { msg: updatedMsg },
    { new: true, runValidators: true }
  );
  console.log(result);
};

// const checkStatus = async ({ io, socket, payload }) => {
//   const { receiverMobile } = payload;
//   const result = await redisClient.get(receiverMobile);
//   if (result) {
//     brodcastStatus(io, socket, "online");
//   } else {
//     brodcastStatus(io, socket, "offline");
//   }
// };

// const brodcastStatus = async (io, socket, status) => {
//   const dbUser = await User.findById(socket.db_id);
//   const contacts = dbUser.contacts;
//   console.log(contacts);

//   const promises = contacts.map((c) => {
//     return redisClient
//       .get(c.mobile)
//       .then((result) => result)
//       .catch((e) => console.log(e));
//   });

//   const socketIds = await Promise.all(promises);

//   const validSocketIds = socketIds.filter((si) => si != null);
//   console.log(validSocketIds);

//   const roomName = validSocketIds.sort().join("_");

//   validSocketIds.map((si) => {
//     const targetSocket = io?.sockets.sockets.get(si);
//     if (targetSocket) {
//       console.log(`Joining socket ${si} to room ${roomName}`);
//       targetSocket.join(roomName);
//     } else {
//       console.log(`Socket ID ${si} not found in io.sockets.sockets`);
//     }
//   });

//   socket.to(roomName).emit("status", { status });
// };

const addUserToGroup = ({ socket, payload }) => {
  const { groupName, groupDbId } = payload;
  const roomName = groupName + "_" + groupDbId;
  socket.roomName = roomName;
  socket.join(roomName);
  console.log("user join the room ", socket.roomName);
};

const removeUserFromGroup = ({ socket }) => {
  socket.leave(socket.roomName);
  console.log(socket.rooms);
};

const sendMsgToGroup = async ({ socket, payload }) => {
  const { msgPayload } = payload;
  socket.to(socket.roomName).emit("receiveGroupMsg", { msgPayload });
  const chat = new Chat(msgPayload);
  console.log(chat);
  await chat.save();
};

const updateGroupMsg = async ({ socket, payload }) => {
  const { oldChatObj, updatedMsg } = payload;
  socket
    .to(socket.roomName)
    .emit("updateGroupMsgReceiver", { oldChatObj, updatedMsg });

  const newChat = await Chat.findByIdAndUpdate(
    oldChatObj._id,
    { msg: updatedMsg },
    { runValidators: true }
  );
};

const deleteGroupMsg = async ({ socket, payload }) => {
  const { msgPayload } = payload;
  socket.to(socket.roomName).emit("deleteGroupMsgReceiver", { msgPayload });

  const result = await Chat.findByIdAndDelete(msgPayload._id);
};

const sendFileToReceiver = async ({ socket, payload }) => {
  const { chatFiles, receiverMobile } = payload;
  if (receiverMobile == null || receiverMobile == undefined) {
    console.log("error while deleteing msg receiver mobile number not get");
    return;
  }

  const receiverSocketId = await redisClient.get(receiverMobile);
  if (receiverSocketId) {
    socket.to(receiverSocketId).emit("receiveFiles", { chatFiles });
  }
};

const delelteFile = async ({ socket, payload }) => {
  const { chatObj, receiverMobile } = payload;
  if (receiverMobile == null || receiverMobile == undefined) {
    console.log("error while deleteing msg receiver mobile number not get");
    return;
  }

  const receiverSocketId = await redisClient.get(receiverMobile);
  if (receiverSocketId) {
    socket.to(receiverSocketId).emit("deleteFileReceiver", { chatObj });
  }
};

export {
  makeOffline,
  makeOnline,
  sendMsgToReceiver,
  // checkStatus,
  deleteMsg,
  updateMsg,
  addUserToGroup,
  removeUserFromGroup,
  sendMsgToGroup,
  updateGroupMsg,
  deleteGroupMsg,
  sendFileToReceiver,
  delelteFile
};
