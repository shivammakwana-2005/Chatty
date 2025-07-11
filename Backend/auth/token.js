import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const secret = process.env.JWT_SECRET;

export const generateToken = (data) => {
  const { _id, email, mobile } = data;
  const token = jwt.sign({ _id, email, mobile }, secret);
  return token;
};

export const verifyToken = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    res.status(404).json({ msg: "Tokne Not Found!!" });
    return;
  }

  const result = jwt.verify(token, secret);

  if (!result) {
    res.status(404).json({ msg: "Token Not Valid!!" });
    return;
  }

  req.id = result._id;
  req.email = result.email;
  req.mobile = result.mobile;
  next();
};

export const verifySocket = (socket, next) => {
  const myCookie = socket.handshake.headers.cookie;

  if (!myCookie || !myCookie.startsWith("token=")) {
    next(new Error("token not found"));
    return;
  }

  const token = myCookie.slice(6);
  const result = jwt.verify(token, secret);

  if (!result) {
    next(new Error("token not valid"));
    return;
  }
  socket.db_id = result._id;
  socket.mobile = result.mobile;
  next();
};
