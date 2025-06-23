import bcrypt from "bcrypt";

export const getHash = async (text) => {
  return await bcrypt.hash(text,10);
};

export const compareHash = async (text, hash) => {
  const result = await bcrypt.compare(text, hash);
  return result;
};
