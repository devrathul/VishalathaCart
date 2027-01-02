
require("dotenv").config();
const dns = require('node:dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])
const express = require('express')
const connectDB = require('./config/dbconnection');
const authRouter = require("./router/authRouter");
const productRouter = require("./router/productRouter");
const cartRouter = require('./router/cartRouter')
const orderRouter = require('./router/orderRouter')
const wishlistRouter = require("./router/wishlistRouter");
const cookieParser = require('cookie-parser')
const cors = require("cors");

const app = express()

const PORT = process.env.PORT

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));

const startServer = async () => {

    await connectDB()
    app.get("/", (req, res) => {
        res.send('Hello, Welcome to vishalatha cart')
    })
    app.use(express.json())
    app.use(cookieParser())
    app.use('/api', authRouter)
    app.use('/api', productRouter)
    app.use('/api', cartRouter)
    app.use('/api', orderRouter)
    app.use('/api', wishlistRouter)
    app.listen(PORT, (req, res) => {
        console.log(`Server running http://localhost:${PORT}`)
    })
}

startServer()