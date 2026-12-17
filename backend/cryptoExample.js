import crypto from "crypto";

const randomToken = crypto.randomBytes(32).toString("hex");

console.log("Generated Token:", randomToken);