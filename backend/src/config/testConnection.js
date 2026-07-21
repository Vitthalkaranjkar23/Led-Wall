const pool = require("../database/db")

const testConnection = async () => {

    try {

        await pool.query("SELECT NOW()")

        console.log("Database Connected Successfully")

    } catch (error) {

        console.log(error.message)

    }

}

module.exports = testConnection