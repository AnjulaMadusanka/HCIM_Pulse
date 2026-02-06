import Bull, { JobOptions } from "bull";
import { queueInit } from "./index";
import { logMessage } from "util/Logger";
import { KeyValueObject } from "common";
import { ReportModule } from "modules";

const reportGenerate = queueInit("report-generate");

type ReportEventTypes =
    | "PIPELINE"
    | "ALL_RESOURCE_AUDIT_LOG"
    | "PIPELINE_AUDIT_LOG"
    | "RESOURCE_LIST";

const defaultJobOptions = {
    attempts: 5,
    removeOnComplete: true,
    backoff: {
        type: "exponential",
        delay: 120000, // 2 minutes
    },
};

export const generetePipelineReport = (
    data: KeyValueObject
): Promise<Bull.Job> => {
    const options: JobOptions = {
        ...defaultJobOptions,
    };
    return reportGenerate.add(data, { ...defaultJobOptions, ...options });
};
export const generateAllResourceAuditLogReport = (
    data: KeyValueObject
): Promise<Bull.Job> => {
    const options: JobOptions = {
        ...defaultJobOptions,
    };
    return reportGenerate.add(data, { ...defaultJobOptions, ...options });
};
export const generatePipelineAuditLogReport = (
    data: KeyValueObject
): Promise<Bull.Job> => {
    const options: JobOptions = {
        ...defaultJobOptions,
    };
    return reportGenerate.add(data, { ...defaultJobOptions, ...options });
};

export const generateResourceListReport = (
    data: KeyValueObject
): Promise<Bull.Job> => {
    const options: JobOptions = {
        ...defaultJobOptions,
    };
    return reportGenerate.add(data, { ...defaultJobOptions, ...options });
};

export const reportGenerateQueue = (
    data: KeyValueObject,
    type: ReportEventTypes
): Promise<Bull.Job> | Promise<Array<Bull.Job>> => {
    switch (type) {
        case "PIPELINE":
            return generetePipelineReport({ ...data, type: "PIPELINE" });
        case "ALL_RESOURCE_AUDIT_LOG":
            return generateAllResourceAuditLogReport({
                ...data,
                type: "ALL_RESOURCE_AUDIT_LOG",
            });
        case "PIPELINE_AUDIT_LOG":
            return generatePipelineAuditLogReport({
                ...data,
                type: "PIPELINE_AUDIT_LOG",
            });
        case "RESOURCE_LIST":
            return generateResourceListReport({
                ...data,
                type: "RESOURCE_LIST",
            });
        default:
            return reportGenerate.add(data, defaultJobOptions);
    }
};

reportGenerate.process(async (job, done) => {
    try {
        switch (job.data.type) {
            case "PIPELINE":
                await ReportModule.generatePipelineReport(job.data, done);
                break;
            case "ALL_RESOURCE_AUDIT_LOG":
                await ReportModule.generateAllResourceAuditLogReport(
                    job.data,
                    done
                );
                break;
            case "PIPELINE_AUDIT_LOG":
                await ReportModule.generatePipelineAuditLogReport(
                    job.data,
                    done
                );
                break;
            case "RESOURCE_LIST":
                await ReportModule.generateResourceListReport(job.data, done);
                break;
            default:
                break;
        }
    } catch (error) {
        logMessage("error", error.message);
    }
});

reportGenerate.on("error", (error) => {
    logMessage("error", error.message);
});

reportGenerate.on("failed", (job, err) => {
    logMessage("error", `failed: job id ${job.id} > ${err.message}`);
});
