export interface CreateHolidayDto {
    title: string;
    startDate: string;
    endDate: string;
    description: string;
}

export interface UpdateHolidayDto extends CreateHolidayDto {
    id: string;
}

export interface PublicHoliday {
    name: string;
    date: string;
    observed: string;
    public: boolean;
    country: string;
    uuid: string;
    weekday: any;
    subdivisions: string[];
}