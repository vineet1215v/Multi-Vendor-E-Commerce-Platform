import orderEmitter from "../events/orderEvents.js";

orderEmitter.on("orderCreated", (order) => {
    console.log(`Notifying admin about order ${order.id}`);
});