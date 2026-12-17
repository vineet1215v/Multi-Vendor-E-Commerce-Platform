import fs from "fs";

const imageBuffer = fs.readFileSync("./uploads/product.jpg");

console.log("Image loaded successfully");

console.log("Buffer:", imageBuffer);

console.log("Image size:", imageBuffer.length, "bytes");