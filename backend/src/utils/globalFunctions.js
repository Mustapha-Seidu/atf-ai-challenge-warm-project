export function responseObject({ success, message, issues, data }) {
    return { success, message, issues, data };
}
export const cookieOption = function (expiresIn = 1) {
    return {
        httpOnly: process.env.NODE_ENV === 'production',
        secure: process.env.NODE_ENV === 'production',
        path: "/",
        samesite: 'lax',
        maxAge: expiresIn * 60 * 60 * 24 * 1000 // 1 days after issuing the cookie
    };
};
