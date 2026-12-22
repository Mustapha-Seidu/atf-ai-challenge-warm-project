import jws from 'jsonwebtoken'
import mongoose from 'mongoose';
import { ErrorHandler } from './customErrorHandler';
import fs from 'node:fs'
import path from 'node:path';

const PRIVATE_KEY_PATH_T = path.join(process.cwd(), 'keys', 'private_T.key')
const PRIVATE_KEY_PATH_R = path.join(process.cwd(), 'keys', 'private_R.key')

const ACCESS_KEY = fs.readFileSync(PRIVATE_KEY_PATH_T)
const REFRESH_ACCESS_KEY = fs.readFileSync(PRIVATE_KEY_PATH_R)

export function issueAccessToken(payload: {id: mongoose.Schema.Types.ObjectId}){
    if(!ACCESS_KEY){
        throw new ErrorHandler("[ACCESS_KEY] Missing", "MISSING", 500)
    }
    return jws.sign(payload, ACCESS_KEY, {
        algorithm: 'RS256',
        expiresIn: '1d',
        issuer: 'surgiTech-api',
        audience: 'my client'
    })
}

export function issueRefreshToken(payload: {id: mongoose.Schema.Types.ObjectId}){
    if(!REFRESH_ACCESS_KEY){
        throw new ErrorHandler("[ACCESS_KEY] Missing", "MISSING", 500)
    }
    return jws.sign(payload, REFRESH_ACCESS_KEY, {
        algorithm: 'RS256',
        expiresIn: '7d',
        issuer: 'surgiTech-api',
        audience: 'my client'
    })
}