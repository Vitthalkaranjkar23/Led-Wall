const jwt = require("jsonwebtoken")

const ApiError = require("../utils/apiError")

const {jwt : jwtConfig} = require('../config/app.config')
const { application } = require("express")

const authMiddleware = (req,res,next) => {
    const authHeader = req.headers['authorization']

    if(!authHeader){
        return next(new ApiError(401, 'Autho header missing'))
    }

    const parts = authHeader.split(' ')
    if(parts.length != 2 || parts[0] !== 'Bearer' || !parts[1]){
        return next(new ApiError(401, 'Invalid header format '))
    }

    const token = parts[1]

    try{
        const decoded = jwt.verify(token, jwtConfig.secret)
        req.user = {id : decoded.id, email : decoded.email}
        return next()
    }catch(error){
        if(error.name === 'TokenExpiredError'){
            return next(new ApiError(401, 'Token expired'))
        }
        return next(new ApiError(401, 'Invalid token '))
    }
}

module.exports = authMiddleware