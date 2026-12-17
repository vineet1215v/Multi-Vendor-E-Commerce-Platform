import fs from "fs";

const readableStream = fs.createReadStream("./sample.txt", {
    encoding: "utf8",
    highWaterMark: 20
});

readableStream.on("data", (chunk) => {
    console.log("Received chunk:");
    console.log(chunk);
});

readableStream.on("end", () => {
    console.log("Reading completed");
});

readableStream.on("error", (error) => {
    console.log("Error:", error.message);
});
