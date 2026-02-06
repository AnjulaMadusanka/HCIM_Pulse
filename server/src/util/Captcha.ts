import accessEnv from "config/accessEnv";
import axios from "axios";
import { logMessage } from "util/Logger";

/*
 * Google Recaptcha v3 verification
 */
export const verify = async (token: string): Promise<boolean> => {
    try {
        const secretKey = accessEnv("CAPTCHA_SECRET_KEY");
        const url = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${token}`;
        const scoreThreshold = accessEnv("CAPTCHA_SCORE_THRESHOULD") || 0.5;

        const response = await axios.post(url);
        const { data, status } = response;
        const { success, score } = data;

        if (status !== 200 && !success) {
            return false;
        }
        if (score <= scoreThreshold) {
            return false;
        }
        return true;
    } catch (error) {
        logMessage("error", error);
        return false;
    }
};
