import passport from "passport";
import passportJWT, { StrategyOptions, VerifiedCallback } from "passport-jwt";
import accessEnv from "config/accessEnv";
import { Request } from "express";
import { redis } from "../util/Redis";

// import { redis } from "../util/Redis";

const JWTStrategy = passportJWT.Strategy;
const ExtractJwt = passportJWT.ExtractJwt;

const cookieExtractor = (req: any): string => {
    let token = "";
    if (req && req.cookies) {
        token = `${req.cookies["jwt"]}`;
    }
    return token;
};

const strategyOptions: StrategyOptions = {
    jwtFromRequest: cookieExtractor,
    secretOrKey: accessEnv("ACCESS_TOKEN_SECRET"),
    passReqToCallback: true,
};

const refeshTokenstrategyOptions: StrategyOptions = {
    jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request): any => {
            return request?.cookies?.refreshToken;
        },
    ]),
    secretOrKey: accessEnv("REFRESH_TOKEN_SECRET"),
    // passReqToCallback: true,
};

export const jwtStrategy = (): void => {
    passport.use(
        new JWTStrategy(
            strategyOptions,
            async (req: any, payload: any, done: VerifiedCallback) => {
                //TODO:: get user details from redis
                const userData = await redis.get(payload.id);
                const existingUserData = userData ? JSON.parse(userData) : null;
                if (req.route.path !== "/logout") {
                    if (!existingUserData || !existingUserData.isActive) {
                        return done(null, false);
                    }
                }
                return done(null, payload);
            }
        )
    );
};

export const jwtRefreshTokenStrategy = (): void => {
    passport.use(
        new JWTStrategy(
            refeshTokenstrategyOptions,
            async (payload: any, done: VerifiedCallback) => {
                return done(null, payload);
            }
        )
    );
};
