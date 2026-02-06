/**
 * pipeline report module
 * created by - Anjula Madusanka
 */
import { response, Response } from "helpers/apiResponse";
import { logMessage } from "util/Logger";
import { reportGenerateQueue } from "../../queues/reportGenerate";
import JobService from "services/jobService";
import {
    convertTimeUnixToCompanyTimezone,
    filterJobStatus,
    caluculateContractDaysLeft,
} from "util/utill";
import _ from "lodash";
import ReportExport from "util/ReportExport";
import moment from "moment";
import JobAuditLog from "modules/audit/job";
import { SessionUser } from "modules/auth/auth.dto";
import { ReportExportDto, ExportOptionDto } from "./report.dto";

/**
 * pipeline report export
 * @param loggedUser SessionUser - logged user data
 * @param requestData ReportExportDto - request data for process  report data
 * @returns
 */
export const exportPipelineReport = async (
    loggedUser: SessionUser,
    requestData: ReportExportDto
): Promise<Response> => {
    try {
        const { email, queryOptions } = requestData;
        const { role } = loggedUser;
        if (!loggedUser && role.name !== "MANAGER") {
            return response(true, 403, "Access Denied");
        }
        if (!loggedUser && role.name !== "ADMIN") {
            return response(true, 403, "Access Denied");
        }
        await reportGenerateQueue(
            {
                email,
                queryOptions,
                loggedUser,
            },
            "PIPELINE"
        );
        return response(false, 201, "Pipeline Report Sent Successfully");
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while creating pieline report",
            {}
        );
    }
};
/**
 * generate pipeline report
 * @param exportOption ExportOptionDto - option data for query report data
 * @param callback callback function from queue
 * @returns
 */
export const generatePipelineReport = async (
    exportOption: ExportOptionDto,
    callback: Function
): Promise<void> => {
    try {
        const { email, queryOptions, loggedUser } = exportOption;

        const companyTimezone = loggedUser?.companyTimezone
            ? loggedUser?.companyTimezone
            : "";

        const jobData = await JobService.getAllJob({
            ...queryOptions,
            action: "export",
        });

        const processedData = jobData?.list?.map((job: any) => {
            const skillList = JSON?.parse(job?.skills)?.map(
                (skill: any) => skill?.name
            );
            return {
                clientName: job?.clientName,
                accntManager: job?.accountManagerName,
                rate: `$${Number(job?.rate).toFixed(2)}`,
                startDate: moment(
                    convertTimeUnixToCompanyTimezone(
                        job?.startDate,
                        "YYYY-MM-DD",
                        companyTimezone
                    ),
                    "YYYY-MM-DD"
                )
                    .add(1, "days")
                    .format("YYYY-MM-DD"),
                endDate: convertTimeUnixToCompanyTimezone(
                    job?.endDate,
                    "YYYY-MM-DD",
                    companyTimezone
                ),
                monthlyAllocation: job?.monthlyAllocation
                ? `${job.monthlyAllocation}`
                : `${0}`,
                expectedEndDate: job?.expectedEndDate
                    ? moment
                          .unix(job?.expectedEndDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                comments: job?.comments ? job?.comments : "-",
                clientContact: job?.clientContact ? job?.clientContact : "-",
                interviewDate: job?.interviewDate
                    ? moment(
                          convertTimeUnixToCompanyTimezone(
                              job?.interviewDate,
                              "YYYY-MM-DD",
                              companyTimezone
                          ),
                          "YYYY-MM-DD"
                      )
                          .add(1, "days")
                          .format("YYYY-MM-DD")
                    : "-",
                skills: _.uniq(skillList)?.length
                    ? _.uniq(skillList).join()
                    : "-",
                proposedResource: JSON.parse(job?.resources)[0]?.name,
                returnPercentage: `${job?.returnPercentage}`,
                status: job?.status?.name,
                grossProfit: job?.grossProfit ? `${job?.grossProfit}` : "-",
                jobStatus: filterJobStatus(
                    job?.startDate,
                    job?.endDate,
                    queryOptions?.currentDate
                ),
                contractDaysLeft: `${caluculateContractDaysLeft(
                    job?.endDate,
                    queryOptions?.currentDate,
                    companyTimezone
                )}`,
                jobLocation: job?.jobLocation ? job?.jobLocation : "-",
                remoteWorking: job?.remoteWorking
                    ? _.capitalize(job?.remoteWorking)
                    : "-",
            };
        });
        let jobStatusName: string = "";

        const params = JSON.parse(queryOptions?.params);
        if (params?.filterType === "currentJobs") {
            jobStatusName = "current_jobs";
        } else if (params?.filterType === "pastJobs") {
            jobStatusName = "past_jobs";
        } else if (params?.filterType === "allJobs") {
            jobStatusName = "all_jobs";
        } else if (params?.filterType === "futureJobs") {
            jobStatusName = "future_jobs";
        }

        const reportExport = new ReportExport();
        await reportExport.sendReport({
            data: processedData,
            reportName: `Pipeline_${jobStatusName}_${moment
                .unix(queryOptions?.currentDate)
                .format("YYYY-MM-DD")}`,
            exportType: "EXCEL",
            reportType: "PIPELINE",
            template: "PIPELINE",
            email,
            lastUpdatedOn: `${moment()
                .tz(companyTimezone)
                .format("DD/MM/YYYY hh:mm A")}`,
            fileName: `${jobStatusName}`,
            timestamp: moment().tz(companyTimezone).format("YYYY-MM-DD HH:mm "),
        });
        callback();
        return;
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        callback(error);
    }
};

/**
 * export pipeline audid log report
 * @param loggedUser SessionUser - logged user data
 * @param requestData ReportExportDto - request data for process  report data
 * @returns
 */
export const exportPipelineAuditLogReport = async (
    loggedUser: SessionUser,
    requestData: ReportExportDto
): Promise<Response> => {
    try {
        const { email, queryOptions, dateRange } = requestData;

        await reportGenerateQueue(
            {
                email,
                queryOptions,
                loggedUser,
                dateRange,
            },
            "PIPELINE_AUDIT_LOG"
        );
        return response(
            false,
            201,
            "Pipeline audit log Report Sent Successfully"
        );
    } catch (error) {
        logMessage("error", error);
        return response(
            true,
            500,
            "Error occurred while creating pieline report",
            {}
        );
    }
};
/**
 * generate pipeline audit log report
 * @param exportOptions ExportOptionDto - option data for query report data
 * @param callback callback function from queue
 * @returns
 */
export const generatePipelineAuditLogReport = async (
    exportOptions: ExportOptionDto,
    callback: Function
): Promise<void> => {
    try {
        const { email, queryOptions, loggedUser, dateRange } = exportOptions;
        const companyTimezone = loggedUser?.companyTimezone
            ? loggedUser?.companyTimezone
            : "";
        const dateRangeStartDate = moment(
            convertTimeUnixToCompanyTimezone(
                dateRange?.startDate,
                "YYYY-MM-DD",
                companyTimezone
            ),
            "YYYY-MM-DD"
        )
            .add(1, "days")
            .format("YYYY-MM-DD");
        const dateRangeEndDate = convertTimeUnixToCompanyTimezone(
            dateRange?.endDate,
            "YYYY-MM-DD",
            companyTimezone
        );

        const auditLog = new JobAuditLog();
        const auditLogData = await auditLog.get(dateRange);
        const processedData = auditLogData.map((job: any) => {
            const jobData = JSON.parse(job?.nextState);
            const skillList = jobData?.skills?.map((skill: any) => skill?.name);
            return {
                clientName: jobData?.client?.name,
                accntManager: jobData?.accountManager?.name,
                rate: jobData.rate
                    ? `$${Number(jobData?.rate).toFixed(2)}`
                    : "-",
                startDate: moment(
                    convertTimeUnixToCompanyTimezone(
                        jobData?.startDate,
                        "YYYY-MM-DD",
                        companyTimezone
                    ),
                    "YYYY-MM-DD"
                )
                    .add(1, "days")
                    .format("YYYY-MM-DD"),
                endDate: convertTimeUnixToCompanyTimezone(
                    jobData?.endDate,
                    "YYYY-MM-DD",
                    companyTimezone
                ),
                monthlyAllocation: jobData.monthlyAllocation
                    ? `${jobData.monthlyAllocation}`
                    : `${0}`,
                expectedEndDate: jobData?.expectedEndDate
                    ? moment
                          .unix(jobData?.expectedEndDate)
                          .tz(companyTimezone)
                          .format("YYYY-MM-DD")
                    : "-",
                comments: jobData?.comments ? jobData?.comments : "-",
                clientContact: jobData?.clientContact
                    ? jobData?.clientContact
                    : "-",
                interviewDate: jobData?.interviewDate
                    ? moment(
                          convertTimeUnixToCompanyTimezone(
                              jobData?.interviewDate,
                              "YYYY-MM-DD",
                              companyTimezone
                          ),
                          "YYYY-MM-DD"
                      )
                          .add(1, "days")
                          .format("YYYY-MM-DD")
                    : "-",
                skills: skillList?.length ? skillList.join() : "-",
                proposedResource: jobData?.resources?.name,
                returnPercentage: `${jobData?.returnPercentage}`,
                status: jobData?.status?.name,
                grossProfit: jobData?.grossProfit
                    ? `${jobData?.grossProfit}`
                    : "-",
                jobStatus: filterJobStatus(
                    jobData?.startDate,
                    jobData?.endDate,
                    queryOptions?.currentDate
                ),
                contractDaysLeft: `${caluculateContractDaysLeft(
                    jobData?.endDate,
                    queryOptions?.currentDate,
                    companyTimezone
                )}`,
                jobLocation: jobData?.jobLocation ? jobData?.jobLocation : "-",
                remoteWorking: jobData?.remoteWorking
                    ? _.capitalize(jobData?.remoteWorking)
                    : "-",
                createdAt: job?.createdDate
                    ? convertTimeUnixToCompanyTimezone(
                          job?.createdDate,
                          "YYYY-MM-DD",
                          companyTimezone
                      )
                    : "-",
                createdBy: job?.createdUserData?.id
                    ? job?.createdUserData?.firstName
                          .concat(" ")
                          .concat(job?.createdUserData?.lastName)
                    : "-",
                updatedAt: job?.updatedDate
                    ? convertTimeUnixToCompanyTimezone(
                          job?.updatedDate,
                          "YYYY-MM-DD",
                          companyTimezone
                      )
                    : "-",
                updatedBy: job?.updatedUserData?.id
                    ? job?.updatedUserData?.firstName
                          .concat(" ")
                          .concat(job?.updatedUserData?.lastName)
                    : "-",
            };
        });
        const reportExport = new ReportExport();
        await reportExport.sendReport({
            data: processedData,
            reportName: `Pipeline_Audit_Trail - ${
                dateRangeStartDate === dateRangeEndDate
                    ? dateRangeStartDate
                    : `${dateRangeStartDate} - ${dateRangeEndDate}`
            }`,
            exportType: "EXCEL",
            reportType: "PIPELINE",
            template: "PIPELINE_AUDIT_LOG",
            email,
            lastUpdatedOn: `${moment()
                .tz(companyTimezone)
                .format("DD/MM/YYYY hh:mm A")}`,
            fileName: "pipeline_audit_trail",
            timestamp: moment().tz(companyTimezone).format("YYYY-MM-DD HH:mm "),
        });
        callback();
        return;
    } catch (error) {
        console.log(error);
        logMessage("error", error);
        callback(error);
    }
};
