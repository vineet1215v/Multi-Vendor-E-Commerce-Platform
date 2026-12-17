// import EventEmitter from "events";

// const eventEmitter = new EventEmitter();

// eventEmitter.on("orderCreated", (order) => {
//     console.log("Order ID:", order.id);
//     console.log("Amount:", order.amount);
// });

// eventEmitter.emit("orderCreated", {
//     id: 101,
//     amount: 2500
// });


//for multiple listeners

import EventEmitter from "events";

const eventEmitter = new EventEmitter();

// Listener 1: Email service
eventEmitter.on("orderCreated", (order) => {
    console.log(`Email sent for order ${order.id}`);
});

// Listener 2: Inventory service
eventEmitter.on("orderCreated", (order) => {
    console.log(`Inventory updated for order ${order.id}`);
});

// Listener 3: Admin notification
eventEmitter.on("orderCreated", (order) => {
    console.log(`Admin notified about order ${order.id}`);
});

// Trigger event
eventEmitter.emit("orderCreated", {
    id: 101,
    amount: 2500
});