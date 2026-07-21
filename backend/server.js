const app = require("./src/app")

const testConnection = require("./src/config/testConnection")

const PORT = 5000

const startServer = async () => {

    await testConnection()

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })

}

startServer()