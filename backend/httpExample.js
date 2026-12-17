import http from "http";

const server = http.createServer((req, res) => {

    res.writeHead(200, {
        "Content-Type": "text/plain"
    });

    res.end("Welcome to our E-Commerce Backend!");
});

server.listen(5000, () => {
    console.log("Server running on port 5000");
});