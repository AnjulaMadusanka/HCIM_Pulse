/**
 * name - report export file
 * description - write data into excel and pdf files and send creatd file into mail que
 * created by - Anjula Madusanka
 */
import path from "path";
import { ReportTemplateTypes } from "util/ReportExport/templates";
import ExcelJS, { Workbook } from "exceljs";
import { addToMailQueue } from "queues/email";
import { KeyValueObject } from "common";

interface ReportOptions {
    data: KeyValueObject;
    exportType: "CSV" | "EXCEL";
    reportName: string;
    email: string;
    lastUpdatedOn: string;
    template: ExcelTemplateTypes;
    reportType: ReportTemplateTypes;
    fileName: string;
    timestamp: string;
    columnOptions?: KeyValueObject;
}
export type ExcelTemplateTypes =
    | "PIPELINE"
    | "ALL_RESOURCE_AUDIT_LOG"
    | "PIPELINE_AUDIT_LOG"
    | "RESOURCE_LIST";

/**
 * generate excel and pdf report and send genrated reports into mail queue
 */
class ReportExport {
    /**
     * generate excel files
     * @param data - (KeyValueObject) process data for write excel file (depend on requirement)
     * @param reportDirectory - (string) - directory for store genreated report
     * @param lastUpdatedOn -(string) - date and time
     * @param reportType - (string) - report template type
     * @returns
     */
    private generateExcel = async (
        data: KeyValueObject,
        template: ExcelTemplateTypes,
        reportDirectory: string,
        lastUpdatedOn: string,
        reportType: ReportTemplateTypes,
        columnOptions: KeyValueObject = {}
    ): Promise<any> => {
        const workbook: Workbook = new ExcelJS.Workbook();
        const reportTitle = `${template} REPORT`;
        const worksheetOptions = {
            headerFooter: {
                firstHeader: reportTitle,
                firstFooter: reportTitle,
            },
        };
        const worksheet = workbook.addWorksheet("My sheet", worksheetOptions);

        if (reportType === "PIPELINE") {
            if (template === "PIPELINE") {
                let row = 1;
                const columns: any = [
                    { header: "Client Name", key: "clientName", width: 20 },
                    {
                        header: "Account Manager",
                        key: "accntManager",
                        width: 20,
                    },
                    { header: "Job Status", key: "jobStatus", width: 20 },
                    { header: "Rate", key: "rate", width: 20 },
                    { header: "Start Date", key: "startDate", width: 20 },
                    { header: "End Date", key: "endDate", width: 20 },
                    {
                        header: "Monthly Allocation",
                        key: "monthlyAllocation",
                        width: 30,
                    },
                    {
                        header: "Expected End Date",
                        key: "expectedEndDate",
                        width: 30,
                    },
                    {
                        header: "Contract Days Left",
                        key: "contractDaysLeft",
                        width: 20,
                    },
                    { header: "Comments", key: "comments", width: 20 },
                    {
                        header: "Client Contact",
                        key: "clientContact",
                        width: 20,
                    },
                    {
                        header: "Interview Date",
                        key: "interviewDate",
                        width: 20,
                    },
                    { header: "Skills", key: "skills", width: 50 },
                    {
                        header: "Proposed Resource",
                        key: "proposedResource",
                        width: 20,
                    },
                    { header: "Return %", key: "returnPercentage", width: 20 },
                    { header: "Status", key: "status", width: 20 },
                    { header: "GP %", key: "grossProfit", width: 20 },
                    { header: "Job Location", key: "jobLocation", width: 20 },
                    {
                        header: "Remote Working",
                        key: "remoteWorking",
                        width: 20,
                    },
                ];
                worksheet.columns = columns;
                worksheet.duplicateRow(1, 1, true);
                //empty duplicate rows
                for (let i = 0; i < 1; i++) {
                    worksheet.getRow(i + 1).values = [];
                }
                //create report title
                worksheet.mergeCells("A1:P1");
                worksheet.getCell("A1").alignment = {
                    vertical: "middle",
                    horizontal: "center",
                };
                worksheet.getCell("A1").font = { size: 14, bold: true };
                worksheet.getCell("A1").value = "Jobs Report";
                worksheet.getRow(1).height = 24;
                worksheet.getRow(2).font = { bold: true };

                //report data
                for (let i = 0; i < data?.length; i++) {
                    const element = data[i];
                    worksheet.addRow({
                        clientName: element?.clientName,
                        accntManager: element?.accntManager,
                        jobStatus: element?.jobStatus,
                        rate: element?.rate,
                        startDate: element?.startDate,
                        endDate: element?.endDate,
                        monthlyAllocation: element?.monthlyAllocation,
                        expectedEndDate: element?.expectedEndDate,
                        contractDaysLeft: element?.contractDaysLeft,
                        comments: element?.comments,
                        clientContact: element?.clientContact,
                        interviewDate: element?.interviewDate,
                        skills: element?.skills,
                        proposedResource: element?.proposedResource,
                        returnPercentage: element?.returnPercentage,
                        status: element?.status,
                        grossProfit: element?.grossProfit,
                        jobLocation: element?.jobLocation,
                        remoteWorking: element?.remoteWorking,
                    });
                    row++;
                }
                row = row + 1;
                if (data && !data?.length) {
                    worksheet.addRow({});
                    worksheet.getCell(`B${row + 1}`).value = "No User Records";
                    row++;
                }
                worksheet.getCell(
                    `A${row + 4}`
                ).value = `Last updated on: ${lastUpdatedOn}`;
            }
            if (template === "PIPELINE_AUDIT_LOG") {
                let row = 1;
                const columns: any = [
                    { header: "Client Name", key: "clientName", width: 20 },
                    {
                        header: "Account Manager",
                        key: "accntManager",
                        width: 20,
                    },
                    { header: "Job Status", key: "jobStatus", width: 20 },
                    { header: "Rate", key: "rate", width: 20 },
                    { header: "Start Date", key: "startDate", width: 20 },
                    { header: "End Date", key: "endDate", width: 20 },
                    {
                        header: "Monthly Allocation",
                        key: "monthlyAllocation",
                        width: 30,
                    },
                    {
                        header: "Expected End Date",
                        key: "expectedEndDate",
                        width: 30,
                    },
                    {
                        header: "Contract Days Left",
                        key: "contractDaysLeft",
                        width: 20,
                    },
                    { header: "Comments", key: "comments", width: 20 },
                    {
                        header: "Client Contact",
                        key: "clientContact",
                        width: 20,
                    },
                    {
                        header: "Interview Date",
                        key: "interviewDate",
                        width: 20,
                    },
                    { header: "Skills", key: "skills", width: 50 },
                    {
                        header: "Proposed Resource",
                        key: "proposedResource",
                        width: 20,
                    },
                    { header: "Return %", key: "returnPercentage", width: 20 },
                    { header: "Status", key: "status", width: 20 },
                    { header: "GP %", key: "grossProfit", width: 20 },
                    { header: "Job Location", key: "jobLocation", width: 20 },
                    {
                        header: "Remote Working",
                        key: "remoteWorking",
                        width: 20,
                    },
                    { header: "Created Date", key: "createdAt", width: 20 },
                    { header: "Created User", key: "createdBy", width: 20 },
                    { header: "Updated Date", key: "updatedAt", width: 20 },
                    { header: "Updated User", key: "updatedBy", width: 20 },
                ];
                worksheet.columns = columns;
                worksheet.duplicateRow(1, 1, true);
                //empty duplicate rows
                for (let i = 0; i < 1; i++) {
                    worksheet.getRow(i + 1).values = [];
                }
                //create report title
                worksheet.mergeCells("A1:V1");
                worksheet.getCell("A1").alignment = {
                    vertical: "middle",
                    horizontal: "center",
                };
                worksheet.getCell("A1").font = { size: 14, bold: true };
                worksheet.getCell("A1").value = "Pipeline Audit Trail";
                worksheet.getRow(1).height = 24;
                worksheet.getRow(2).font = { bold: true };

                //report data
                for (let i = 0; i < data?.length; i++) {
                    const element = data[i];
                    worksheet.addRow({
                        clientName: element?.clientName,
                        accntManager: element?.accntManager,
                        jobStatus: element?.jobStatus,
                        rate: element?.rate,
                        startDate: element?.startDate,
                        endDate: element?.endDate,
                        monthlyAllocation: element?.monthlyAllocation,
                        expectedEndDate: element?.expectedEndDate,
                        contractDaysLeft: element?.contractDaysLeft,
                        comments: element?.comments,
                        clientContact: element?.clientContact,
                        interviewDate: element?.interviewDate,
                        skills: element?.skills,
                        proposedResource: element?.proposedResource,
                        returnPercentage: element?.returnPercentage,
                        status: element?.status,
                        grossProfit: element?.grossProfit,
                        jobLocation: element?.jobLocation,
                        remoteWorking: element?.remoteWorking,
                        createdAt: element?.createdAt,
                        createdBy: element?.createdBy,
                        updatedAt: element?.updatedAt,
                        updatedBy: element?.updatedBy,
                    });
                    row++;
                }
                row = row + 1;
                if (data && !data?.length) {
                    worksheet.addRow({});
                    worksheet.getCell(`A${row + 1}`).value = "No User Records";
                    row++;
                }
                worksheet.getCell(
                    `A${row + 4}`
                ).value = `Last updated on: ${lastUpdatedOn}`;
            }
        }
        if (reportType === "ALL_RESOURCE") {
            if (template === "ALL_RESOURCE_AUDIT_LOG") {
                let row = 1;
                const columns: any = [
                    { header: "Employee ID", key: "employeeCode", width: 20 },
                    { header: "Resource Name", key: "name", width: 20 },
                    { header: "Employee Type", key: "empType", width: 20 },
                    { header: "Division", key: "division", width: 20 },
                    { header: "Level", key: "level", width: 20 },
                    { header: "CM Start Date", key: "cmStartDate", width: 20 },
                    {
                        header: "Contract End Date",
                        key: "contractEndDate",
                        width: 30,
                    },
                    { header: "Skills", key: "skills", width: 20 },
                    { header: "Location", key: "location", width: 20 },
                    { header: "Onshore/Offshore", key: "shore", width: 20 },
                    { header: "Address", key: "address", width: 20 },
                    { header: "Email", key: "email", width: 50 },
                    { header: "Phone Number", key: "phoneNumber", width: 20 },
                    { header: "Cost Per Day", key: "costPerDay", width: 20 },
                    { header: "Contract Type", key: "contractType", width: 20 },
                    { header: "Salary", key: "salary", width: 20 },
                    { header: "Staff Care", key: "staffCare", width: 20 },
                    { header: "Status", key: "statusOption", width: 20 },
                    { header: "Comments", key: "comments", width: 20 },
                    { header: "Created Date", key: "createdAt", width: 20 },
                    { header: "Created User", key: "createdBy", width: 20 },
                    { header: "Updated Date", key: "updatedAt", width: 20 },
                    { header: "Updated User", key: "updatedBy", width: 20 },
                ];
                worksheet.columns = columns;
                worksheet.duplicateRow(1, 1, true);
                //empty duplicate rows
                for (let i = 0; i < 1; i++) {
                    worksheet.getRow(i + 1).values = [];
                }
                //create report title
                worksheet.mergeCells("A1:P1");
                worksheet.getCell("A1").alignment = {
                    vertical: "middle",
                    horizontal: "center",
                };
                worksheet.getCell("A1").font = { size: 14, bold: true };
                worksheet.getCell("A1").value = "All Resource Audit Trail";
                worksheet.getRow(1).height = 24;
                worksheet.getRow(2).font = { bold: true };
                //report data
                for (let i = 0; i < data?.length; i++) {
                    const element = data[i];
                    worksheet.addRow({
                        employeeCode: element?.employeeCode,
                        name: element?.name,
                        empType: element?.empType,
                        division: element?.division,
                        level: element?.level,
                        cmStartDate: element?.cmStartDate,
                        contractEndDate: element?.contractEndDate,
                        skills: element?.skills,
                        location: element?.location,
                        shore: element?.shore,
                        address: element?.address,
                        email: element?.email,
                        phoneNumber: element?.phoneNumber,
                        costPerDay: element?.costPerDay,
                        contractType: element?.contractType,
                        salary: element?.salary,
                        staffCare: element?.staffCare,
                        statusOption: element?.statusOption,
                        comments: element?.comments,
                        createdAt: element?.createdAt,
                        createdBy: element?.createdBy,
                        updatedAt: element?.updatedAt,
                        updatedBy: element.updatedBy,
                    });
                    row++;
                }
                row = row + 1;
                if (data && !data?.length) {
                    worksheet.addRow({});
                    worksheet.getCell(`A${row + 1}`).value = "No User Records";
                    row++;
                }
                worksheet.getCell(
                    `A${row + 4}`
                ).value = `Last updated on: ${lastUpdatedOn}`;
            }
            if (template === "RESOURCE_LIST") {
                let row = 1;
                const columns: any = [
                    { header: "Employee ID", key: "employeeCode", width: 20 },
                    { header: "Resource Name", key: "name", width: 20 },
                    { header: "Employee Type", key: "empType", width: 20 },
                    { header: "Division", key: "division", width: 20 },
                    { header: "Level", key: "level", width: 20 },
                    {
                        header: "Contract Start Date",
                        key: "contractStartDate",
                        width: 20,
                    },
                    {
                        header: "Contract End Date",
                        key: "contractEndDate",
                        width: 30,
                    },
                    { header: "Skills", key: "skills", width: 20 },
                    { header: "Location", key: "location", width: 20 },
                    { header: "Onshore/Offshore", key: "shore", width: 20 },
                    { header: "Address", key: "address", width: 20 },
                    { header: "Email", key: "email", width: 50 },
                    { header: "Phone Number", key: "phoneNumber", width: 20 },
                    { header: "Cost Per Day", key: "costPerDay", width: 20 },
                    { header: "Contract Type", key: "contractType", width: 20 },
                    { header: "Salary", key: "salary", width: 20 },
                    { header: "Staff Care", key: "staffCare", width: 20 },
                    { header: "Status", key: "statusOption", width: 20 },
                ];

                if (
                    columnOptions?.resourceFilterType === "resigned_resources"
                ) {
                    columns.push(
                        {
                            header: "Status Changed Date",
                            key: "statusChangedDate",
                            width: 20,
                        },
                        { header: "Comments", key: "comments", width: 20 }
                    );
                }

                worksheet.columns = columns;
                worksheet.duplicateRow(1, 1, true);
                //empty duplicate rows
                for (let i = 0; i < 1; i++) {
                    worksheet.getRow(i + 1).values = [];
                }
                //create report title
                worksheet.mergeCells("A1:P1");
                worksheet.getCell("A1").alignment = {
                    vertical: "middle",
                    horizontal: "center",
                };
                worksheet.getCell("A1").font = { size: 14, bold: true };
                worksheet.getCell("A1").value = "Resources";
                worksheet.getRow(1).height = 24;
                worksheet.getRow(2).font = { bold: true };
                //report data
                for (let i = 0; i < data?.length; i++) {
                    const element = data[i];
                    worksheet.addRow({
                        employeeCode: element?.employeeCode,
                        name: element?.name,
                        empType: element?.empType,
                        division: element?.division,
                        level: element?.level,
                        contractStartDate: element?.contractStartDate,
                        contractEndDate: element?.contractEndDate,
                        skills: element?.skills,
                        location: element?.location,
                        shore: element?.shore,
                        address: element?.address,
                        email: element?.email,
                        phoneNumber: element?.phoneNumber,
                        costPerDay: element?.costPerDay,
                        contractType: element?.contractType,
                        salary: element?.salary,
                        staffCare: element?.staffCare,
                        statusOption: element?.statusOption,
                        statusChangedDate: element?.statusChangedDate,
                        comments: element?.comments,
                        createdAt: element?.createdAt,
                        createdBy: element?.createdBy,
                        updatedAt: element?.updatedAt,
                        updatedBy: element.updatedBy,
                    });
                    row++;
                }
                row = row + 1;
                if (data && !data?.length) {
                    worksheet.addRow({});
                    worksheet.getCell(`A${row + 1}`).value = "No User Records";
                    row++;
                }
                worksheet.getCell(
                    `A${row + 4}`
                ).value = `Last updated on: ${lastUpdatedOn}`;
            }
        }
        //save under xlsx
        await workbook.xlsx.writeFile(`${reportDirectory}.xlsx`);
        return true;
    };

    /**
     * handle remopte template and send generated report into mail queue
     * @param reportOptions - (ReportOptions) - option list
     * @returns boolean value
     */
    public sendReport = async (reportOptions: ReportOptions): Promise<any> => {
        try {
            const {
                data,
                email,
                exportType,
                reportName,
                lastUpdatedOn,
                template,
                reportType,
                fileName,
                timestamp,
                columnOptions,
            } = reportOptions;

            const reportDirectory = path.join(
                __dirname,
                "./Reports/",
                `${reportName}`
            );

            if (exportType === "EXCEL") {
                await this.generateExcel(
                    data,
                    template,
                    reportDirectory,
                    lastUpdatedOn,
                    reportType,
                    columnOptions
                );
                await addToMailQueue(
                    {
                        email,
                        reportName,
                        timestamp,
                        reportDirectory: `${reportDirectory}.xlsx`,
                        type: "REPORT_EXPORT",
                        templateType: "REPORT_EXPORT",
                        contentType: "application/xlsx",
                        fileName,
                    },
                    "REPORT_EXPORT"
                );
            }
            return true;
        } catch (error) {
            console.log(error);
            throw new Error(error as string);
        }
    };
}
export default ReportExport;
