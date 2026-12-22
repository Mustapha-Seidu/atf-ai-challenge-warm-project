import jwt from 'jsonwebtoken'
import mongoose from 'mongoose';
import { ErrorHandler } from './customErrorHandler';
import fs from 'node:fs'
import path from 'node:path';

const PRIVATE_KEY_PATH_T = path.join(process.cwd(), 'keys', 'private_T.key')
const PRIVATE_KEY_PATH_R = path.join(process.cwd(), 'keys', 'private_R.key')

const PUBLIC_KEY_PATH_T = path.join(process.cwd(), 'keys', 'public_T.key')
const PUBLIC_KEY_PATH_R = path.join(process.cwd(), 'keys', 'public_R.key')

const PRIVATE_ACCESS_KEY = fs.readFileSync(PRIVATE_KEY_PATH_T)
const PRIVATE_REFRESH_ACCESS_KEY = fs.readFileSync(PRIVATE_KEY_PATH_R)

const PUBLIC_ACCESS_KEY = fs.readFileSync(PUBLIC_KEY_PATH_T)
const PUBLIC_REFRESH_ACCESS_KEY = fs.readFileSync(PUBLIC_KEY_PATH_R)

export function issueAccessToken(payload: {id: mongoose.Schema.Types.ObjectId}){
    if(!PRIVATE_ACCESS_KEY){
        throw new ErrorHandler("[PRIVATE_ACCESS_KEY] Missing", "MISSING", 500)
    }
    return jwt.sign(payload, PRIVATE_ACCESS_KEY, {
        algorithm: 'RS256',
        expiresIn: '1d',
        issuer: 'surgiTech-api',
        audience: 'my client'
    })
}

export function issueRefreshToken(payload: {id: mongoose.Schema.Types.ObjectId}){
    if(!PRIVATE_REFRESH_ACCESS_KEY){
        throw new ErrorHandler("[PRIVATE_ACCESS_KEY] Missing", "MISSING", 500)
    }
    return jwt.sign(payload, PRIVATE_REFRESH_ACCESS_KEY, {
        algorithm: 'RS256',
        expiresIn: '7d',
        issuer: 'surgiTech-api',
        audience: 'my client'
    })
}


export function verifyAccessToken(token: string){
    try{
        
        const payload = jwt.verify(token, PUBLIC_ACCESS_KEY, {
            issuer: 'surgiTech-api',
            audience: 'my client'
        }) as {id: mongoose.Schema.Types.ObjectId}
        return payload;
    } catch(err: any){
        throw new Error('Invalid or expired token')
    }
}

export function verifyRefreshToken(refreshToken: string){
    try{
        const payload = jwt.verify(refreshToken, PUBLIC_REFRESH_ACCESS_KEY, {
            issuer: 'surgiTech-api',
            audience: 'my client'
        }) as {id: mongoose.Schema.Types.ObjectId}
        return payload;
    } catch(err: any){
        throw new Error('Invalid or expired token')
    }
}