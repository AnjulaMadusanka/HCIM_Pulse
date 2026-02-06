import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";
import TragetServices from "services/targetService";
import moment from "moment-timezone";
import ResourceService from "services/resourceService";
import { findAll, findOne } from "database";
import _ from "lodash";
import JobService from "services/jobService";

export const getRevenueTargetData = async (
    loggedUser: any
): Promise<Response> => {
    try {
        if (
            !loggedUser &&
            (loggedUser.role.name !== "ADMIN" ||
                loggedUser.role.name !== "MANAGER")
        ) {
            return response(true, 403, "Access Denied");
        }
        //get monthly targets sice year(12 months) back and before 6 months
        const monthlyTotalTarget = await TragetServices.getMonthlyTotalTraget();
        const forwardDateRange = moment().add(6, "months").unix();
        const backwardDateRange = moment().subtract(12, "months").unix();

        const company = await findAll("COMPANY");

        let dateRangeMonthlyTotalTarget: any = [];
        monthlyTotalTarget.map((target: any) => {
            if (
                target.date <= forwardDateRange &&
                target.date >= backwardDateRange
            ) {
                //convert target date into company timezone
                let targetDateFormat = moment.unix(target?.date);
                let targetTZDateFormat = moment(
                    targetDateFormat.format("YYYY-MM-DD HH:MM:SS")
                ).tz(company[0].timezone.split(" ")[0]);
                let monthlyCompanyTarget = moment(targetTZDateFormat).unix();

                dateRangeMonthlyTotalTarget.push({
                    month: moment.unix(monthlyCompanyTarget).format("YYYY-MMM"),
                    value: target.value,
                    category: "Target",
                });
            }
        });

        const groupedMonthlyTarget = dateRangeMonthlyTotalTarget.reduce(
            (objArr: any, obj: any) => {
                objArr[obj.month] = objArr[obj.month] || [];
                objArr[obj.month].push(obj);
                return objArr;
            },
            Object.create(null)
        );
        const uniqueMOnthlyTraget = Object.values(groupedMonthlyTarget).map(
            (objArr: any) => {
                let values: number[] = [];
                objArr.map((obj: any) => {
                    values.push(obj.value);
                });
                return {
                    month: objArr[0].month,
                    value: _.sum(values),
                    category: objArr[0].category,
                };
            }
        );

        const backwardDateFormat = moment.unix(backwardDateRange);
        //convert company timexone
        const backwardTZDateFormat = moment(
            backwardDateFormat.format("YYYY-MM-DD HH:MM:SS")
        ).tz(company[0].timezone.split(" ")[0]);
        //timestamp for the company timezone
        const companyBackwordTime = moment(backwardTZDateFormat).unix();

        const forwardDateFormat = moment.unix(forwardDateRange);
        //convert company timexone
        const forwardTZDateFormat = moment(
            forwardDateFormat.format("YYYY-MM-DD HH:MM:SS")
        ).tz(company[0].timezone.split(" ")[0]);
        //timestamp for the company timezone
        const companyForwardTime = moment(forwardTZDateFormat).unix();

        let startDateString = moment
            .unix(companyBackwordTime)
            .format("YYYY-MM-DD");
        let endDateString = moment
            .unix(companyForwardTime)
            .format("YYYY-MM-DD");
        let startDate = moment(startDateString, "YYYY-M-DD");
        let endDate = moment(endDateString, "YYYY-M-DD").endOf("month");

        let allMonthsInPeriod = [];

        while (startDate.isBefore(endDate)) {
            allMonthsInPeriod.push(startDate.format("YYYY-MMM"));
            startDate = startDate.add(1, "month");
        }
        const allMonthsTraget: any[] = allMonthsInPeriod.map((month: any) => {
            let existMonthTargetData = uniqueMOnthlyTraget.find(
                (element: any) => {
                    if (element.month === month) {
                        return element;
                    }
                }
            );
            return {
                month,
                ...existMonthTargetData,
            };
        });
        const targets = allMonthsTraget.map((target: any) => {
            return {
                month: target.month,
                value: target.value ? target.value : 0,
                category: "Target",
            };
        });

        // get revenue
        const allJobs = await findAll("JOB", {
            deletedAt: null,
        });
        const allRevenues = allJobs.map((job: any) => {
            //job startDate
            let startDateFormat = moment.unix(job.startDate);

            let startDateTZdateFormat = moment(
                startDateFormat.format("YYYY-MM-DD HH:MM:SS")
            ).tz(company[0].timezone.split(" ")[0]);

            let jobStartDate = moment(startDateTZdateFormat).unix();

            //job End Date
            let endDateFormat = moment.unix(job.endDate);

            let endDateTZdateFormat = moment(
                endDateFormat.format("YYYY-MM-DD HH:MM:SS")
            ).tz(company[0].timezone.split(" ")[0]);

            let jobEndDate = moment(endDateTZdateFormat).unix();

            return {
                jobId: job.id,
                startDate: jobStartDate,
                endDate: jobEndDate,
                rate: job.rate,
            };
        });
        const monthlyRevenue = allRevenues
            .map((revenue: any) => {
                let startDateString = moment
                    .unix(revenue.startDate)
                    .format("YYYY-MM-DD");
                let endDateString = moment
                    .unix(revenue.endDate)
                    .format("YYYY-MM-DD");
                let startDate = moment(startDateString, "YYYY-M-DD");
                let endDate = moment(endDateString, "YYYY-M-DD").endOf("month");

                let allRevnueMonthsInPeriod = [];

                while (startDate.isBefore(endDate)) {
                    allRevnueMonthsInPeriod.push(startDate.format("YYYY-MMM"));
                    startDate = startDate.add(1, "month");
                }
                const result = allRevnueMonthsInPeriod.map((month: any) => {
                    return {
                        month: month,
                        value: revenue.rate,
                    };
                });
                return result;
            })
            .flat();
        const groupMonthlyReveenue = _(monthlyRevenue)
            .groupBy("month")
            .map((objs, key) => ({
                month: key,
                value: _.sumBy(objs, "value"),
            }))
            .value();

        const allMonthsRevenue: any[] = allMonthsInPeriod.map((month: any) => {
            let existMonthRevenueData = groupMonthlyReveenue.find(
                (element: any) => {
                    if (element.month === month) {
                        return element;
                    }
                }
            );
            return {
                month,
                ...existMonthRevenueData,
            };
        });
        const revenues = allMonthsRevenue.map((revenue: any) => {
            return {
                month: revenue.month,
                value: revenue.value ? revenue.value : 0,
                category: "Revenue",
            };
        });

        const result = targets.concat(revenues);

        return response(
            false,
            200,
            "revenue and target data retrieve successfully.",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error ocuured while retrieving revenue vs target data."
        );
    }
};

export const getDivisionWiseAveragreRate = async (
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        const divisionList = await ResourceService.getDivisionWiseAverageRate();
        const allDivision = await findAll("DIVISION", {
            deletedAt: null,
        });
        const allDivisionAvgRate = allDivision.map((division: any) => {
            const existAvgData = divisionList.find((element: any) => {
                if (element.id === division.id) {
                    return element;
                }
            });
            return {
                ...division,
                ...existAvgData,
            };
        });
        const result = allDivisionAvgRate.map((division: any) => {
            return {
                id: division.id,
                name: division.name,
                averageRate: division.averageRate
                    ? Math.round(
                          (division.averageRate + Number.EPSILON) * 100
                      ) / 100
                    : 0,
            };
        });
        return response(
            false,
            200,
            "Division wise avarage rate retrieved successfully.",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving division wise average rate"
        );
    }
};

export const getLevelBasedAvgRate = async (
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        const levelBasedAvgData = await ResourceService.getLevelBasedAvgData();
        const groupedLevelsAvgData = levelBasedAvgData.reduce(
            (objArr: any, obj: any) => {
                objArr[obj.levelId] = objArr[obj.levelId] || [];
                objArr[obj.levelId].push(obj);
                return objArr;
            },
            Object.create(null)
        );

        const structuredLevelBasedAvgData = Object.values(
            groupedLevelsAvgData
        ).map((groupLevelSet: any) => {
            if (groupLevelSet.length > 1) {
                let divisionList: any = [];
                groupLevelSet.map((element: any) => {
                    divisionList.push(element.divisionList);
                });

                return {
                    levelId: groupLevelSet[0].levelId,
                    levelName: groupLevelSet[0].levelName,
                    divisionList: divisionList,
                };
            }
            return {
                levelId: groupLevelSet[0].levelId,
                levelName: groupLevelSet[0].levelName,
                divisionList: [groupLevelSet[0].divisionList],
            };
        });

        return response(
            false,
            200,
            "Level based average rate retrieved succcessfully.",
            structuredLevelBasedAvgData
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving level based average rate."
        );
    }
};

export const getRevenuePredictionData = async (
    loggedUser: any
): Promise<Response> => {
    try {
        if (loggedUser && loggedUser.role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }

        const company = await findOne("COMPANY", {});
        const timezone = company?.timezone
            ? company?.timezone.split(" ")[0]
            : null;

        const allResources: any[] = await findAll("RESOURCE", {
            deletedAt: null,
        });
        const onshoreResIds: any[] = [];
        const offshoreResIds: any[] = [];

        allResources.map((resource: any) => {
            if (resource.shore === "onshore") {
                onshoreResIds.push(resource.id);
            }
            if (resource.shore === "offshore") {
                offshoreResIds.push(resource.id);
            }
        });
        const onshoreResJobData: any[] = await JobService.getLocationWiseResourceJobData(
            onshoreResIds,
            "onshore"
        );

        const offshoreResJobData: any[] = await JobService.getLocationWiseResourceJobData(
            offshoreResIds,
            "offshore"
        );

        const monthList: any[] = [
            moment(),
            moment().add(1, "M"),
            moment().add(2, "M"),
        ];
        let onshoreData: any[] = [];
        let offshoreData: any[] = [];
        for (const month of monthList) {
            let revenue: any[] = [];
            let headCount: any[] = [];

            //month start date
            const momentStartDateFormat = moment.unix(
                month.startOf("month").unix()
            );
            const startDateTZdateFormat = moment(
                momentStartDateFormat.format("YYYY-MM-DD HH:MM:SS")
            ).tz(timezone);
            const monthStartDate = moment(startDateTZdateFormat).unix();

            //month end date
            const momentEndDateFormat = moment.unix(
                month.endOf("month").unix()
            );
            const endDateTZdateFormat = moment(
                momentEndDateFormat.format("YYYY-MM-DD HH:MM:SS")
            ).tz(timezone);
            const monthEndDate = moment(endDateTZdateFormat).unix();

            onshoreResJobData?.map((resourceJob: any) => {
                //resource job start date
                const momentResJobStartDateFormat = moment.unix(
                    resourceJob?.startDate
                );
                const resJobStartDateTZdateFormat = moment(
                    momentResJobStartDateFormat.format("YYYY-MM-DD HH:MM:SS")
                ).tz(timezone);
                const resJobStartDate = moment(
                    resJobStartDateTZdateFormat
                ).unix();

                //resource job end date
                const momentResJobEndDateFormat = moment.unix(
                    resourceJob?.endDate
                );
                const resJobEndDateTZdateFormat = moment(
                    momentResJobEndDateFormat.format("YYYY-MM-DD HH:MM:SS")
                ).tz(timezone);
                const resJobEndDate = moment(resJobEndDateTZdateFormat).unix();

                if (
                    resJobStartDate < monthStartDate &&
                    resJobEndDate <= monthEndDate &&
                    resJobEndDate >= monthStartDate
                ) {
                    const tzMonthStartDate = moment
                        .unix(monthStartDate)
                        .format("YYYY-MM-DD");

                    const jobEndData = moment
                        .unix(resJobEndDate)
                        .format("YYYY-MM-DD");

                    const dayDiff = moment(jobEndData).diff(
                        moment(tzMonthStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff + 1));
                    headCount.push(resourceJob?.resourceId);
                }

                if (
                    resJobStartDate < monthStartDate &&
                    resJobEndDate > monthEndDate
                ) {
                    const tzMonthStartDate = moment
                        .unix(monthStartDate)
                        .format("YYYY-MM-DD");

                    const tzMonthEndDate = moment
                        .unix(monthEndDate)
                        .format("YYYY-MM-DD");

                    const dayDiff = moment(tzMonthEndDate).diff(
                        moment(tzMonthStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff + 1));
                    headCount.push(resourceJob?.resourceId);
                }

                if (
                    resJobStartDate >= monthStartDate &&
                    resJobStartDate <= monthEndDate &&
                    resJobEndDate >= monthStartDate &&
                    resJobEndDate <= monthEndDate
                ) {
                    const jobEndData = moment
                        .unix(resJobEndDate)
                        .format("YYYY-MM-DD");
                    const jobStartDate = moment
                        .unix(resJobStartDate)
                        .format("YYYY-MM-DD");
                    const dayDiff = moment(jobEndData).diff(
                        moment(jobStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff));
                    headCount.push(resourceJob?.resourceId);
                }
                if (
                    resJobStartDate >= monthStartDate &&
                    resJobStartDate <= monthEndDate &&
                    resJobEndDate > monthEndDate
                ) {
                    const jobStartDate = moment
                        .unix(resJobStartDate)
                        .format("YYYY-MM-DD");
                    const tzMonthEndDate = moment
                        .unix(monthEndDate)
                        .format("YYYY-MM-DD");
                    const dayDiff = moment(tzMonthEndDate).diff(
                        moment(jobStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff));
                    headCount.push(resourceJob?.resourceId);
                }
            });
            onshoreData.push({
                month: month.format("MMM"),
                revenue: _.sum(revenue),
                headCount: _.uniq(headCount).length,
                location: "Onshore",
            });
        }
        for (const month of monthList) {
            let revenue: any[] = [];
            let headCount: any[] = [];
            //month start date
            const momentStartDateFormat = moment.unix(
                month.startOf("month").unix()
            );
            const startDateTZdateFormat = moment(
                momentStartDateFormat.format("YYYY-MM-DD HH:MM:SS")
            ).tz(timezone);
            const monthStartDate = moment(startDateTZdateFormat).unix();

            //month end date
            const momentEndDateFormat = moment.unix(
                month.endOf("month").unix()
            );
            const endDateTZdateFormat = moment(
                momentEndDateFormat.format("YYYY-MM-DD HH:MM:SS")
            ).tz(timezone);
            const monthEndDate = moment(endDateTZdateFormat).unix();

            offshoreResJobData?.map((resourceJob: any) => {
                //resource job start date
                const momentResJobStartDateFormat = moment.unix(
                    resourceJob?.startDate
                );
                const resJobStartDateTZdateFormat = moment(
                    momentResJobStartDateFormat.format("YYYY-MM-DD HH:MM:SS")
                ).tz(timezone);
                const resJobStartDate = moment(
                    resJobStartDateTZdateFormat
                ).unix();

                //resource job end date
                const momentResJobEndDateFormat = moment.unix(
                    resourceJob?.endDate
                );
                const resJobEndDateTZdateFormat = moment(
                    momentResJobEndDateFormat.format("YYYY-MM-DD HH:MM:SS")
                ).tz(timezone);
                const resJobEndDate = moment(resJobEndDateTZdateFormat).unix();

                
                if (
                    resJobStartDate < monthStartDate &&
                    resJobEndDate <= monthEndDate &&
                    resJobEndDate >= monthStartDate
                ) {
                    const tzMonthStartDate = moment.unix(monthStartDate)
                        .format("YYYY-MM-DD");

                    const jobEndData = moment
                        .unix(resJobEndDate)
                        .format("YYYY-MM-DD");

                    const dayDiff = moment(jobEndData).diff(
                        moment(tzMonthStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff + 1));
                    headCount.push(resourceJob?.resourceId);
                }

                if (
                    resJobStartDate < monthStartDate &&
                    resJobEndDate > monthEndDate
                ) {
                    const tzMonthStartDate = moment.unix(monthStartDate)
                        .format("YYYY-MM-DD");

                    const tzMonthEndDate = moment.unix(monthEndDate)
                        .format("YYYY-MM-DD");

                    const dayDiff = moment(tzMonthEndDate).diff(
                        moment(tzMonthStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff + 1));
                    headCount.push(resourceJob?.resourceId);
                }

                if (
                    resJobStartDate >= monthStartDate &&
                    resJobStartDate <= monthEndDate &&
                    resJobEndDate >= monthStartDate &&
                    resJobEndDate <= monthEndDate
                ) {
                    const jobEndData = moment
                        .unix(resJobEndDate)
                        .format("YYYY-MM-DD");
                    const jobStartDate = moment
                        .unix(resJobStartDate)
                        .format("YYYY-MM-DD");
                    const dayDiff = moment(jobEndData).diff(
                        moment(jobStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff));
                    headCount.push(resourceJob?.resourceId);
                }
                if (
                    resJobStartDate >= monthStartDate &&
                    resJobStartDate <= monthEndDate &&
                    resJobEndDate > monthEndDate
                ) {
                    const jobStartDate = moment
                        .unix(resJobStartDate)
                        .format("YYYY-MM-DD");

                    const tzMonthEndDate = moment.unix(monthEndDate)
                        .format("YYYY-MM-DD");
                        
                    const dayDiff = moment(tzMonthEndDate).diff(
                        moment(jobStartDate),
                        "days"
                    );
                    revenue.push(resourceJob?.rate * (dayDiff));
                    headCount.push(resourceJob?.resourceId);
                }
            });
            offshoreData.push({
                month: month.format("MMM"),
                revenue: _.sum(revenue),
                headCount: _.uniq(headCount).length,
                location: "Offshore",
            });
        }
        const result = {
            onshoreData,
            offshoreData,
        };
        return response(
            false,
            200,
            "Revenue prediction data retrieved succcessfully.",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while retrieving revenue prediction data"
        );
    }
};
