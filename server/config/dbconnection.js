const mongoose = require('mongoose')

const connectDB = async () => {
    try {
        const response = await mongoose.connect(process.env.MONGODB_CONNECTIONURI)
        console.log(`MongoDB connected: ${response.connection.host}`)
    } catch (error) {
        console.log(error)
        process.exit(1)
    }
}

module.exports = connectDB