const express = require('express')
const routes = require('./routes')
const notFound = require('./middlewares/notFound.middleware')
const errorHandler = require('./middlewares/errorHandler.middleware')

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Service is healthy' })
})

app.use('/api/v1', routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
