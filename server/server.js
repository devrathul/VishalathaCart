
require("dotenv").config();
const express = require('express')

const app = express()

const PORT = process.env.PORT

const startServer = () => {
    app.use(express.json())

    app.get("/", (req, res) => {
        res.send('Hello, Welcome to vishalatha cart')
    })

    app.listen(PORT, (req, res) => {
        console.log(`Server running http://localhost:${PORT}`)
    })
}

startServer()