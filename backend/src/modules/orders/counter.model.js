// src/modules/orders/counters.model.js
const mongoose = require("mongoose");
const { brand } = require("../../config/brand");

const counterSchema = new mongoose.Schema({
  _id: String, // the counter's name
  value: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

async function nextOrderNumber(session) {
  const counter = await Counter.findOneAndUpdate(
    { _id: "orders" },
    { $inc: { value: 1 } },
    { session, upsert: true, returnDocument: "after" }
  );
  return `${brand.orderPrefix}-${1000 + counter.value}`; // DRZ-1001, DRZ-1002, ...
}

module.exports = { Counter, nextOrderNumber };