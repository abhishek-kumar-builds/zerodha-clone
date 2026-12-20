const { model } = require("mongoose");
const { OrdersSchema } = require("../schemas/ordersSchema");

const OrdersModel = model("order", OrdersSchema);

module.exports = { OrdersModel };
