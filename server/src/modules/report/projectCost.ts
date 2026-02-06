/** project cost report module */
import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";
import { SessionUser } from "modules/auth/auth.dto";
import { ProjectCostDto } from "./report.dto";
import { findOne } from "database";
import JobService from "services/jobService";
import moment from "moment";
import _ from "lodash";

/**
 * get revenue vs cost trend data for project cost report graph
 * @param loggedUser : SessionUser(only accessible for admin)
 * @param requestData : ProjectCostDto (filter grph data for selected clients
 * if not return data for all client)
 * @returns [] name: string (Revenue OR cost)
 * month: string (name of month)
 * value: number(monthly revenue OR monthly cost)
 *
 */
export const getRevenueCostGraphData = async (
    loggedUser: SessionUser,
    requestData: ProjectCostDto
): Promise<Response> => {
    try {
        const { role, companyTimezone } = loggedUser;
        const { clientId } = requestData;
        if (loggedUser && !["ADMIN", "MANAGER"].includes(role.name)) {
            return response(true, 403, "Access Denied");
        }

        if (clientId !== "all") {
            const selectedClient = await findOne("CLIENT", {
                id: clientId,
                deletedAt: null,
            });

            if (!selectedClient) {
                return response(true, 422, "Could not find a client");
            }
        }
        const jobList = await JobService.getJobsData(clientId);
        const oldestStartDatedJob= _.orderBy(jobList, ["startDate"], ['asc'])[0];
        // get all month list of current year
        const yearStartString = moment
            .unix(oldestStartDatedJob?.startDate)
            .tz(companyTimezone)
            .startOf("year")
            .format("YYYY-MM-DD");
        let momentYearStart = moment(yearStartString, "YYYY-MM-DD");
        const yearEndString = moment
            .unix(jobList[jobList?.length - 1]?.endDate)
            .tz(companyTimezone)
            .endOf("year")
            .format("YYYY-MM-DD");
        let momentYearEnd = moment(yearEndString, "YYYY-MM-DD");

        const yearMonthList: string[] = []; // format : YYYY-MM
        while (momentYearStart.isBefore(momentYearEnd)) {
            yearMonthList.push(momentYearStart.format("YYYY-MMM"));
            momentYearStart = momentYearStart.add(1, "month");
        }

        let allRevenueData: any[] = [];
        let proposedResourceCostData: any[] = [];

        jobList?.map((job: any) => {
            // format job start date and end date
            let startDateString = moment
                .unix(job.startDate)
                .tz(companyTimezone)
                .format("YYYY-MM-DD");
            let endDateString = moment
                .unix(job.endDate)
                .tz(companyTimezone)
                .format("YYYY-MM-DD");
            let momentStartDate = moment(startDateString, "YYYY-MM-DD");
            let momentEndDate = moment(endDateString, "YYYY-MM-DD");

            //get differnce of a job start date and month end of the start date
            const startDateDiff = momentStartDate
                .endOf("M")
                .diff(moment.unix(job.startDate), "days");

            //get diffrence of a month start date and end date of the job
            const endDateDiff =
                moment
                    .unix(job.endDate)
                    .diff(momentEndDate.startOf("M"), "days") + 1;

            let jobMonthList: any[] = [];

            while (
                momentStartDate
                    .startOf("M")
                    .tz(companyTimezone)
                    .isSameOrBefore(momentEndDate)
            ) {
                if (
                    yearMonthList.includes(momentStartDate.format("YYYY-MMM"))
                ) {
                    jobMonthList.push({
                        month: momentStartDate.format("YYYY-MMM"),
                        workingDays: job?.monthlyAllocation
                            ? job?.monthlyAllocation
                            : 0,
                    });
                }
                momentStartDate = momentStartDate.add(1, "month");
            }
            //replace jobMonthList 1st and last index
            const firstJobMonth = jobMonthList[0];
            const lastJobMonth = jobMonthList[jobMonthList?.length - 1];

            if (jobMonthList?.length === 1) {
                const dayDifference =
                    moment
                        .unix(job?.endDate)
                        .diff(moment.unix(job?.startDate), "days") + 1;
                jobMonthList.splice(0, 1, {
                    month: firstJobMonth?.month,
                    workingDays:
                        firstJobMonth?.workingDays === 0
                            ? 0
                            : firstJobMonth?.workingDays < dayDifference
                            ? firstJobMonth?.workingDays
                            : dayDifference,
                });
            } else {
                jobMonthList.splice(0, 1, {
                    month: firstJobMonth?.month,
                    workingDays:
                        firstJobMonth?.workingDays === 0
                            ? 0
                            : firstJobMonth?.workingDays < startDateDiff
                            ? firstJobMonth?.workingDays
                            : startDateDiff,
                });
                jobMonthList.splice(
                    jobMonthList?.length - 1,
                    jobMonthList?.length,
                    {
                        month: lastJobMonth?.month,
                        workingDays:
                            lastJobMonth?.workingDays === 0
                                ? 0
                                : lastJobMonth?.workingDays < endDateDiff
                                ? lastJobMonth?.workingDays
                                : endDateDiff,
                    }
                );
            }
            // calculate monthly revenue
            const jobRevenue = jobMonthList
                .map((jobMonth: any) => {
                    const allMonthRevenue = yearMonthList.map(
                        (month: string) => {
                            if (month === jobMonth.month) {
                                return {
                                    month: jobMonth.month,
                                    value: job.rate * jobMonth.workingDays,
                                };
                            } else {
                                return {
                                    month: month,
                                    value: 0,
                                };
                            }
                        }
                    );
                    return allMonthRevenue;
                })
                ?.flat();
            allRevenueData.push(jobRevenue);

            // calculate monthly cost
            const cost = jobMonthList
                .map((jobMonth: any) => {
                    const allMonthCost = yearMonthList.map((month: string) => {
                        if (month === jobMonth?.month) {
                            return {
                                month: jobMonth?.month,
                                value:
                                    job.resources.costPerDay *
                                    jobMonth?.workingDays,
                            };
                        } else {
                            return {
                                month: month,
                                value: 0,
                            };
                        }
                    });
                    return allMonthCost;
                })
                ?.flat();
            proposedResourceCostData.push(cost);
        });
        const groupMonthlyRevenue = _(allRevenueData?.flat())
            .groupBy("month")
            .map((objs, key) => ({
                month: key,
                value: _.sumBy(objs, "value"),
            }))
            .value();
        let result = groupMonthlyRevenue.map((revenue: any) => {
            return {
                name: "Revenue",
                value: revenue?.value ? revenue?.value : 0,
                month: revenue?.month,
            };
        });

        const groupMonthlyCost = _(proposedResourceCostData?.flat())
            .groupBy("month")
            .map((objs, key) => ({
                month: key,
                value: _.sumBy(objs, "value"),
            }))
            .value();

        result = result.concat(
            groupMonthlyCost.map((cost: any) => {
                return {
                    name: "Cost",
                    value: cost?.value ? cost?.value : 0,
                    month: cost?.month,
                };
            })
        );
        return response(
            false,
            200,
            "Monthly revenue vs cost data retrived successfully",
            result
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occured while fetching reveune vs cost data"
        );
    }
};
