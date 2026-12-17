import path from "path";

// const filePath = "uploads/products/mobile.jpg";

// console.log("Directory:", path.dirname(filePath));

// console.log("Filename:", path.basename(filePath));

// console.log("Extension:", path.extname(filePath));

const filePath = path.join(
    "uploads",
    "products",
    "mobile.jpg"
);

console.log(filePath);
