export interface configurationUpsertRules {
    name: string;
    countryCode: string;
    stateCode: string;
    isStateSelected: boolean;
    timezone: string;
    countryName: string;
    stateName: string;
    holidayType: JSON,
    nonWorkingDay: JSON,
}