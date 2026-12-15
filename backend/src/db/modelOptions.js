// src/db/modelOptions.js
const modelOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true, // adds "id"
    versionKey: false, // removes "__v"
    transform(doc, ret) {
      delete ret._id;
      delete ret.passwordHash;
      return ret;
    },
  },
};

module.exports = { modelOptions };