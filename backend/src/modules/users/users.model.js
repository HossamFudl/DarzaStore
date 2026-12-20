const mongoose = require("mongoose");
const { Schema } = mongoose;
const { modelOptions } = require("../../db/modelOptions");

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 60,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["CUSTOMER", "ADMIN"], default: "CUSTOMER" },
  },
  modelOptions,
);

const User = mongoose.model("User", userSchema);
module.exports = { User };
