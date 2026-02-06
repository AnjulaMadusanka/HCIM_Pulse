import { KeyValueObject } from "common";
import {
    CreateHolidayDto,
    UpdateHolidayDto,
} from "../modules/holiday/holiday.dto";
import {
    create,
    update,
    deleteById,
    getById,
    findAndCountAll,
    findAll,
} from "database";
import { Op } from "sequelize";
import { getPublicHolidayList } from "util/Holiday";
import companyService from "./companyService";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { pickBy, identity } from "lodash";

class HolidayService {
    /**
     * Create holidays
     * @param data : {
     *       title string
     *       startDate number
     *       endDate number
     *       description string
     * }
     * @returns object
     */
    async createHoliday(data: CreateHolidayDto) {
        try {
            const result: KeyValueObject = await create("HOLIDAY", {
                title: data.title,
                startDate: data.startDate,
                endDate: data.endDate,
                description: data.description,
            });
            return result;
        } catch (error) {
            console.log("HolidayService ERROR: ", error);
            throw new Error("Error occured while creating a new holiday.");
        }
    }

    /**
     * update holiday
     * @param data {
     *      id: string
     *      title: string
     *      startDate: number
     *      endDate number
     *      description string
     * }
     */
    async updateHolidayById(data: UpdateHolidayDto) {
        try {
            const updateData = pickBy(
                {
                    id: data.id,
                    title: data.title,
                    startDate: data.startDate,
                    endDate: data.endDate,
                    description: data.description,
                },
                identity
            );
            const result: KeyValueObject = await update("HOLIDAY", updateData);

            return result;
        } catch (error) {
            console.log("HolidayService ERROR: ", error);
            throw new Error("Error occured while updating holiday.");
        }
    }

    /**
     * delete holiday
     * @param id string
     */
    async deleteHolidayById(id: string) {
        try {
            const result: KeyValueObject = await deleteById("HOLIDAY", id);
            return result;
        } catch (error) {
            console.log("HolidayService ERROR: ", error);
            throw new Error("Error occured while deleting holiday.");
        }
    }

    /**
     * get specific holiday
     * @param id string
     */
    async getHolidayById(id: string) {
        try {
            const result: KeyValueObject = await getById("HOLIDAY", id);
            return result;
        } catch (error) {
            console.log("HolidayService ERROR: ", error);
            throw new Error("Error occured while geting holiday.");
        }
    }

    /**
     * get all holidays and Search holiday by kyeword ()
     * @param queryOptions :KeyValueObject
     */
    async getAllHolidays(queryOptions: KeyValueObject) {
        try {
            const { type, year } = queryOptions;
            const params: any = queryOptions?.params
                ? JSON.parse(queryOptions?.params)
                : null;
            const sort: any = queryOptions?.sort
                ? JSON.parse(queryOptions?.sort)
                : null;
            // const filter: any = queryOptions?.filter
            //     ? JSON.parse(queryOptions?.filter)
            //     : null;

            if (params?.holidayType && params?.holidayType === "public") {
                const configs: KeyValueObject = await companyService.getConfigurations();
                const { countryCode, stateCode } = configs;

                const result = await getPublicHolidayList(
                    countryCode,
                    stateCode,
                    year
                );
                let observedDateList: any[] = [];
                result.map((holiday: any) => {
                    if(holiday.date !== holiday.observed) {
                        const observedHoliday = {
                            name: holiday.name,
                            date: holiday.observed,
                            observed: holiday.observed,
                            public: holiday.public,
                            country: holiday.country,
                            uuid: holiday.uuid,
                            weekday: holiday.weekday,
                            subdivisions: holiday.subdivisions
                        }
                        observedDateList.push(observedHoliday)
                    }
                });
                const holidayList = result.concat(observedDateList).map((holiday: any) => {
                    const timestamp = holiday?.date
                        ? moment(holiday?.date).unix()
                        : moment().unix();
                    return {
                        id: uuidv4(),
                        title: holiday?.name,
                        description: holiday?.description,
                        startDate: timestamp,
                        endDate: timestamp,
                        type: "public_holiday",
                        countryCode: countryCode,
                        stateCode: stateCode,
                        subdivisionsList: holiday.subdivisions
                    };
                });
                return holidayList;
            }

            if (type !== "list") {
                const holidays: any = await findAll("HOLIDAY", {}, {
                    order: [["startDate", "ASC"]]
                });
                const result = holidays.map((holiday: any) => {
                    return {
                        ...holiday,
                        type: 'company_holiday'
                    }
                });
                return result;
            }

            const currentPage = params?.current - 1;
            const limit = params?.pageSize;
            const offset =
                params?.current !== 1 ? params?.pageSize * currentPage : 0;

            let order = [["title", "ASC"]];

            if (sort?.title) {
                order =
                    sort?.title === "ascend"
                        ? [["title", "ASC"]]
                        : [["title", "DESC"]];
            }

            if (sort?.startDate) {
                order =
                    sort?.startDate === "ascend"
                        ? [["startDate", "ASC"]]
                        : [["startDate", "DESC"]];
            }

            if (sort?.endDate) {
                order =
                    sort?.endDate === "ascend"
                        ? [["endDate", "ASC"]]
                        : [["endDate", "DESC"]];
            }

            let where: any = { deletedAt: { [Op.eq]: null } };
            if (params.keywords) {
                where = {
                    ...where,
                    title: {
                        [Op.like]: `%${params?.keywords}%`,
                    },
                };
            }


            let options: any = { order };

            if (limit !== 0 && offset !== 0) {
                options = {
                    ...options,
                    offset: offset,
                    limit: limit,
                };
            }

            const holidays: any = await findAndCountAll(
                "HOLIDAY",
                where,
                options
            );

            const result = {
                count: holidays.count,
                list: holidays.rows,
            };

            return result;
        } catch (error) {
            console.log("HolidayService ERROR: ", error);
            throw new Error("Error occured while searching  holiday.");
        }
    }
}

export default new HolidayService();
