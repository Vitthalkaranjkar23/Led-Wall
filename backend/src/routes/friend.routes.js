const express = require('express')
const router = express.Router()
const friendController = require('../controllers/friend.controller')
const authMiddleware = require('../middlewares/auth.middleware')

router.use(authMiddleware)

router.post('/', friendController.addFriend)
router.get('/', friendController.getFriends)
router.get('/search', friendController.searchUsers)

module.exports = router
