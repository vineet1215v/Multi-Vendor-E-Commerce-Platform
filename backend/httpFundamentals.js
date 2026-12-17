import http from "http";

const server = http.createServer((req, res) => {

    res.setHeader("Content-Type", "application/json");

    if (req.method === "GET" && req.url === "/") {

        res.writeHead(200);

        res.end(JSON.stringify({
            message: "Welcome to E-commerce API"
        }));

    }

    else if (req.method === "GET" && req.url === "/api/products") {

        res.writeHead(200);

        const products = [
            { id: 1, name: "Laptop", price: 50000 },
            { id: 2, name: "Mobile", price: 20000 },
            { id: 3, name: "Headphones", price: 2000 }
        ];

        res.end(JSON.stringify(products));

    }

    else if(req.method=="GET" && req.url=="/api/categories"){
        let categories=[
             { "id": 1, "name": "Electronics" },
            { "id": 2, "name": "Clothing" },
            { "id": 3, "name": "Books" }
        ];
        
        res.end(JSON.stringify(categories));
        
    }
    else if (req.method === "POST" && req.url === "/api/products") {

    let body = "";

    for await (const chunk of req) {
        body += chunk;
    }

    const product = JSON.parse(body);

    console.log("Received Product:", product);

    res.writeHead(201);

    res.end(JSON.stringify({
        success: true,
        message: "Product received successfully",
        product: product
    }));

}





    else {

        res.writeHead(404);

        res.end(JSON.stringify({
            message: "Route not found"
        }));

    }

});

server.listen(5000, () => {
    console.log("Server running on port at http://localhost:5000");
});