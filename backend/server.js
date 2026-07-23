require('dotenv').config()
const app = require('./src/app')
const { connectDB } = require('./src/config/db.config')
const { initDatabase } = require('./src/database/init')
const { port } = require('./src/config/app.config')

const startServer = async () => {
  await connectDB()
  await initDatabase()

  app.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })
}

startServer()
