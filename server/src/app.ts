import bodyParser from "body-parser";
import cors from "cors";
import express, { Application } from "express";
import helmet from "helmet";
import morgan from "morgan";
import passport from "passport";
import path from "path";
import compression from "compression";
import cookieParser from "cookie-parser";

import { jwtStrategy } from "middleware/jwt";
import routes from "api";

import { initializeDatabaseDaos } from "database/store";
import { success, notFound } from "helpers/apiResponse";

import { stream, logMessage } from "util/Logger";

import accessEnv from "config/accessEnv";
import { UI } from "bull-board";
import { corsOrigins } from "middleware/cors";

class App {
    public app: Application;

    constructor() {
        this.app = express();
        this.initMiddlewares();
        this.initRoutes();
        this.initDatabaseLevelConfigs();
    }

    public listen(): void {
        const PORT =
            accessEnv("NODE_ENV") === "test"
                ? +accessEnv("TEST_PORT", 5300)
                : +accessEnv("PORT", 5000);
        this.app.listen(PORT, () => {
            logMessage(
                "info",
                `HCIM is Running on http://localhost:${PORT}`
            );
        });
    }

    private initMiddlewares(): void {
        /* enable gizip
         * TODO: Default configuration added. Need to test and config
         */
        this.app.use(compression());
        this.app.use(cookieParser());
        // Body parser middleware
        // this.app.use(bodyParser.raw({ type: "application/json" }));
        this.app.use(bodyParser.urlencoded({ extended: false }));
        this.app.use(bodyParser.json({ limit: "50mb" }));
        this.app.use(
            bodyParser.raw({
                type: "application/octet-stream",
                limit: "10mb",
            })
        );

        this.app.use(passport.initialize());
        jwtStrategy();
        // jwtRefreshTokenStrategy();

        /*
         * Sensible defaults on mounting helmet
         * https://www.npmjs.com/package/helmet#how-it-works
         */
        this.app.use(helmet());
        this.app.use(
            helmet.frameguard({
                action: "allow-from",
                domain: "https://madawasuneth.github.io", //TODO:: should move to config
            })
        );

        this.app.use(morgan("combined", { stream }));

        // CORS configuration
        this.app.use(
            cors({
                credentials: true,
                origin: corsOrigins,
            })
        );
    }

    private initDatabaseLevelConfigs(): void {
        // Initialize database DAOs
        initializeDatabaseDaos();
    }

    private initRoutes(): void {
        // for bull-board
        this.app.use("/api/queues", UI);

        /* API */
        this.app.use("/api", routes);
        /* Test */
        this.app.get("/api", function (_req, res) {
            return success(res, "server connected", {});
        });

        // throw 404 if URL not found
        this.app.all("/api/*", (_req, res) => {
            return notFound(res, "Page not found");
        });

        //point web client
        this.app.use(
            express.static(path.join(__dirname, "..", "..", "client", "dist"))
        );

        this.app.get("/", (_req, res) => {
            res.sendFile(
                path.join(__dirname, "..", "..", "client", "dist", "index.html")
            );
        });

        /* static contents */
        //favicon
        this.app.use(express.static(path.join(__dirname, "static")));
        this.app.get("/theme/static-img/favicon", (_req, res) => {
            res.sendFile(path.join(__dirname, "..", "static", "favicon.ico"));
        });

        //logo
        this.app.get("/theme/static-img/logo", (_req, res) => {
            res.sendFile(path.join(__dirname, "..", "static", "logo.png"));
        });

        //logo-mini
        this.app.get("/theme/static-img/logo-mini", (_req, res) => {
            res.sendFile(path.join(__dirname, "..", "static", "logo-mini.png"));
        });

        //logo-side-bar
        this.app.get("/theme/static-img/logo-side-bar", (_req, res) => {
            res.sendFile(
                path.join(__dirname, "..", "static", "logo-side-bar.png")
            );
        });

        //setings
        this.app.get("/theme/settings", (_req, res) => {
            res.sendFile(path.join(__dirname, "..", "static", "settings.json"));
        });

        //Privacy
        this.app.get("/privacy", (_req, res) => {
            res.sendFile(path.join(__dirname, "..", "static", "privacy.html"));
        });

        //Terms of service
        this.app.get("/termsofservice", (_req, res) => {
            res.sendFile(
                path.join(__dirname, "..", "static", "termsofservice.html")
            );
        });
    }
}

export default App;
