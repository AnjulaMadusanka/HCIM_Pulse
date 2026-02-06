// import accessEnv from "config/accessEnv";
import axios from "axios";
import accessEnv from "config/accessEnv";
import { isEmpty, isUndefined } from "lodash";
import moment from "moment";
import { logMessage } from "util/Logger";

/*
 * country wise public holiday service
 * https://holidayAPI.com/
 */
export const getPublicHolidayList = async (
    countryCode: string,
    _stateCode: string,
    year: number
): Promise<any> => {
    try {
        const HOLIDAY_API_URL = accessEnv("HOLIDAY_API_URL");
        const HOLIDAY_API_KEY = accessEnv("HOLIDAY_API_KEY");
        if (!countryCode) {
            throw new Error("Country code is required.");
        }
        let countryString: string;
        let subdivisions: any[] = [];
        if(!isEmpty(_stateCode)) {
            countryString = countryCode.concat('-').concat(_stateCode)
        } else {
            countryString = countryCode;

             //get all country list 
            let url = `${HOLIDAY_API_URL}/countries?pretty&key=${HOLIDAY_API_KEY}`;
            const response = await axios.get(url);
            const { data, status } = response;
            if (!response && status !== 200) {
                throw new Error("Error occured while getting country list.");
            }
            const selectedCountry = data?.countries.filter((country: any) => country.code === countryString);
            subdivisions = selectedCountry[0]?.subdivisions.reduce((acc: any, value: any) => {
                return {
                    ...acc,
                    [value.code]: value.name 
                }
            },{})
        };
        const currentYear = year ? year : moment().year();

        let url = `${HOLIDAY_API_URL}/holidays?pretty&key=${HOLIDAY_API_KEY}&country=${countryString}&year=${currentYear}&subdivisions=true&public`;

        // if (stateCode && stateCode !== null) {
        //     url = `${url}&country=${countryCode}-${stateCode}`;
        // } else {
        //     url = `${url}&country=${countryCode}`;
        // }
        const response = await axios.get(url);
        const { data, status } = response;
        
        if (!response && status !== 200) {
            throw new Error("Country code is required.");
        }
        const holidayList = data?.holidays ? data?.holidays : [];
        const result = holidayList.map((holiday: any) => {
            let divisionNames: any[] = [];
            if(holiday?.subdivisions) {
                divisionNames = holiday?.subdivisions.map((division: any) => {
                    return subdivisions[division]
                })
            }             
           return {
            ...holiday,
            subdivisions: !(isEmpty(holiday.subdivisions) || isUndefined(holiday.subdivisions))  
                            ? divisionNames 
                            : Object.values(subdivisions)
           }
        })
        return result || [];

    } catch (error) {
        logMessage("error", error);
        throw new Error("Error occured while getting country holidays.");
    }
};
