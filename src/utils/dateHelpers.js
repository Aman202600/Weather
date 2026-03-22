import { subDays, differenceInDays } from 'date-fns';

export const getTodayISO = () => new Date().toISOString().split('T')[0];

export const getDefaultDateRange = () => {
    const end = new Date();
    const start = subDays(end, 30);
    return {
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0]
    };
};

export const validateDateRange = (start, end) => {
    if (!start || !end) return false;
    const diff = differenceInDays(new Date(end), new Date(start));
    return diff >= 0 && diff <= 730;
};

export const convertTimeToDecimalIST = (isoString) => {
    if (!isoString) return null;
    const date = new Date(isoString);
    // Convert to IST (+5:30)
    const utcHour = date.getUTCHours();
    const utcMin = date.getUTCMinutes();
    
    let istMin = utcMin + 30;
    let istHour = utcHour + 5;
    
    if (istMin >= 60) {
        istMin -= 60;
        istHour += 1;
    }
    istHour = istHour % 24;
    
    return Number((istHour + istMin / 60).toFixed(2));
};
