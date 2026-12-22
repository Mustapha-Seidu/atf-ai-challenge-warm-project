import { cookieOption } from "../utils/globalFunctions";
import { issueAccessToken, issueRefreshToken, verifyAccessToken, verifyRefreshToken } from "../lib/jwt.token";
export function requireAuth(req, res, next) {
    const { access_token: token, refresh_token } = req.cookies;
    try {
        if (token) {
            const payload = verifyAccessToken(token);
            req.user = payload;
            next(); // move to next route;
        }
        else if (refresh_token) {
            const payload = verifyRefreshToken(refresh_token);
            // When freshToken is verified successfully, 
            // then we create a new token and rotate the refreshToken
            const newToken = issueAccessToken({ id: payload.id });
            const newRefreshToken = issueRefreshToken({ id: payload.id });
            res.cookie('token', newToken, cookieOption());
            res.cookie('token', newRefreshToken, cookieOption());
            next();
        }
        else {
            // res.status(403).json(responseObject({
            //     success: false,
            //     message: 'Missing tokens'
            // }))
            // return;
            next(new Error('Missing tokens'));
        }
    }
    catch (err) {
        throw err;
    }
}
