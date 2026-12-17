const requestLogger = (req, res, next) => {

    const startTime = Date.now();

    console.log("----- Incoming Request -----");

    console.log("Method:", req.method);
    console.log("URL:", req.originalUrl);
    console.log("Time:", new Date().toISOString());

    res.on("finish", () => {

        const duration = Date.now() - startTime;

        console.log("Status:", res.statusCode);
        console.log("Duration:", duration + "ms");

        console.log("----------------------------");

    });

    next();
};

export default requestLogger;