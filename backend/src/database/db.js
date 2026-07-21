const { Pool } = require("pg")

const pool = new Pool({
    host: "localhost",
    port: 5432,
    user: "postgres",
    password: "YOUR_PASSWORD",
    database: "wallet_system"
})

module.exports = pool