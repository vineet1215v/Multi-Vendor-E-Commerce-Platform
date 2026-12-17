import orderEmitter from "../events/orderEvents.js";

orderEmitter.on("orderCreated", (order) => {
    console.log(`Sending confirmation email for order ${order.id}`);
});

export const sendPasswordResetEmail = async (email, resetLink) => {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Email service is not configured");
  }

  console.log("--------------------------------");
  console.log("DEVELOPMENT PASSWORD RESET EMAIL");
  console.log("Recipient:", email);
  console.log("Reset Link:", resetLink);
  console.log("--------------------------------");
};