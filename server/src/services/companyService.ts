import { KeyValueObject } from "common";
import { configurationUpsertRules } from "../modules/company/company.dto";
import { create, update, findOne } from "database";
import { getHolidayAPICountryList } from "util/CountryList";

class CompanyService {
    /**
     * Upsert configurations
     * @param data : {
     *      name string
     *      countryCode string
     *      stateCode string
     *      isStateSelected boolean
     * }
     * @returns object
     */
    async upsertConfigurations(data: configurationUpsertRules) {
        try {
            const {
                // name,
                countryCode,
                stateCode,
                isStateSelected,
                timezone,
                countryName,
                stateName,
                holidayType,
                nonWorkingDay
            } = data;

            const current: KeyValueObject = await findOne("COMPANY", {});

            if (current) {
                const result: KeyValueObject = await update("COMPANY", {
                    ...current,
                    name: '',
                    countryCode: countryCode,
                    stateCode: stateCode,
                    isStateSelected: isStateSelected,
                    timezone: timezone,
                    countryName: countryName,
                    stateName: stateName,
                    holidayType: holidayType,
                    nonWorkingDay: nonWorkingDay
                });
                return {
                    ...result,
                    holidayType: JSON.parse(result?.holidayType),
                    nonWorkingDay: JSON.parse(result?.nonWorkingDay),
                };
            } else {
                const result: KeyValueObject = await create("COMPANY", {
                    name: '',
                    countryCode: countryCode,
                    stateCode: stateCode,
                    isStateSelected: isStateSelected,
                    timezone: timezone,
                    countryName: countryName,
                    stateName: stateName
                });
                return {
                    ...result,
                    holidayType: JSON.parse(result?.holidayType),
                    nonWorkingDay: JSON.parse(result?.nonWorkingDay),
                };
            }
        } catch (error) {
            console.log("CompanyService ERROR: ", error);
            throw new Error("Error occured while updating a configurations.");
        }
    }

    /**
     * get specific configurations
     * @param id string
     */
    async getConfigurations() {
        try {
            const result: KeyValueObject = await findOne("COMPANY", {});
            return {
                ...result,
                holidayType: JSON.parse(result?.holidayType),
                nonWorkingDay: JSON.parse(result?.nonWorkingDay),
            };
        } catch (error) {
            console.log("CompanyService ERROR: ", error);
            throw new Error("Error occured while geting configurations.");
        }
    }

    /**
     * get all countries and states return from holidayAPI
     */
    async getHolidayAPICountryList() {
        try {
            const result =  await getHolidayAPICountryList()
            return result
        } catch (error) {
            console.log("CompanyService ERROR: ", error);
            throw new Error("Error occured while geting all contries.");
        }
    }
}

export default new CompanyService();
