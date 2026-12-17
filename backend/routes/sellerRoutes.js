import express from "express";

const router = express.Router();

const checkSeller = (req, res, next) => {     //middleware

    console.log("Checking seller access");

    next();
};



router.use(checkSeller);

router.get("/dashboard", (req, res) => {

    res.json({
        message: "Seller dashboard"
    });

    

});

router.get("/products", (req, res) => {

    res.json({
        message: "Seller products"
    });

});





export default router;