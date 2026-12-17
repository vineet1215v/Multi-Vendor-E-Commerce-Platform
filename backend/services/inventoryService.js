import orderEmitter from "../events/orderEvents.js";

orderEmitter.on("orderCreated", (order) => {
    console.log(`Updating inventory for order ${order.id}`);
});