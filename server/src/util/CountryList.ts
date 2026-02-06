// import accessEnv from "config/accessEnv";
import axios from "axios";
import accessEnv from "config/accessEnv";
import { logMessage } from "util/Logger";

/*
 * get all countries and states
 * https://holidayAPI.com/
 */
export const getHolidayAPICountryList = async (
): Promise<any> => {
    
    try {
        const HOLIDAY_API_URL = accessEnv("HOLIDAY_API_URL");
        const HOLIDAY_API_KEY = accessEnv("HOLIDAY_API_KEY");
        
        let url = `${HOLIDAY_API_URL}/countries?pretty&key=${HOLIDAY_API_KEY}`;
        const response = await axios.get(url);
        const { data, status } = response;
        
        if (!response && status !== 200) {
            throw new Error("Error occured while getting country list.");
        }

        return data?.countries || [];

    } catch (error) {
        logMessage("error", error);
        throw new Error("Error occured while getting country list.");
    }
};
