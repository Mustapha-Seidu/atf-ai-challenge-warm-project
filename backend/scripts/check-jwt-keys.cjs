try {
    const {
        issueAccessToken,
        verifyAccessToken,
    } = require("../build/lib/jwt.token");
    const id = "507f1f77bcf86cd799439011";
    const token = issueAccessToken({ id });
    if (String(verifyAccessToken(token).id) !== id)
        throw new Error("JWT verification failed");
    console.log(
        "PASS: JWT keys are valid, match, and can sign/verify an RS256 session.",
    );
} catch (error) {
    console.error(
        error instanceof Error ? error.message : "JWT configuration is invalid",
    );
    process.exitCode = 1;
}
