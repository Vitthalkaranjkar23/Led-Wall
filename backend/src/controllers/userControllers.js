const { getAllUsers } = require("../services/userService")

const getUsers = (req, res) => {

    const users = getAllUsers()

    res.status(200).json({
        success: true,
        data: users
    })

}

module.exports = {
    getUsers
}