type Props = {
    success: boolean,
    message: string,
    // for now, when data structure is completely confirm, this would be adjusted
    issues?: any[],
    data?: any 
}

export function responseObject({success, message, issues, data}: Props){
    return {success, message, issues, data}
}

export const cookieOption = function(expiresIn: number = 1){
    return {
        httpOnly: process.env.NODE_ENV === 'production',
        secure: process.env.NODE_ENV === 'production',
        path: "/",
        samesite: 'lax',
        maxAge: expiresIn * 60 * 60 * 24 * 1000 // 1 days after issuing the cookie
    }
}