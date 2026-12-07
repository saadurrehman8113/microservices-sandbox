const Product = require("../models/product.model");
const Event = require("../models/event.model");
const axios = require("axios");

exports.handleEvent = async (event) => {
  const { id, type, data } = event;

  const exists = await Event.findOne({ eventId: id });
  if (exists) return;

  await Event.create({ eventId: id, type, data });

  if (type === "ORDER_CREATED") {
    for (let item of data.items) {
      const product = await Product.findOne({ productId: item.productId });

      if (!product || product.stock < item.quantity) {
        await axios.post("http://event-bus:3000/events", {
          type: "INVENTORY_REJECTED",
          data: {
            orderId: data.orderId,
            reason: "Insufficient stock",
          },
        });
        return;
      }
    }

    // Reserve stock
    for (let item of data.items) {
      await Product.updateOne(
        { productId: item.productId },
        { $inc: { stock: -item.quantity } }
      );
    }

    await axios.post("http://event-bus:3000/events", {
      type: "INVENTORY_RESERVED",
      data: {
        orderId: data.orderId,
      },
    });
  }
};
