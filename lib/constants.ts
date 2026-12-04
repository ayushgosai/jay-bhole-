export const COURSE_OPTIONS = [
  { value: "TWENTYONE_DAYS", label: "21 Days Complete Course", days: 21, defaultFee: 2500 },
  { value: "TEN_DAYS", label: "10 Days Fast-Track Course", days: 10, defaultFee: 1500 },
] as const;

export const TIME_SLOTS = [
  "06:00", "06:30", "07:00", "07:30", "08:00", "08:30",
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30", "20:00"
];

export const PAYMENT_METHODS = [
  { value: "ONLINE", label: "Online (UPI / NetBanking / Card)" },
  { value: "OFFLINE", label: "Offline (Cash)" },
] as const;

export const ATTENDANCE_STATUS = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  HOLIDAY: "HOLIDAY",
  NOT_MARKED: "NOT_MARKED",
} as const;

export type CourseDaysType = "TEN_DAYS" | "TWENTYONE_DAYS";
export type PaymentMethodType = "ONLINE" | "OFFLINE";
export type AttendanceStatusType = "PRESENT" | "ABSENT" | "HOLIDAY" | "NOT_MARKED";
export type StudentStatusType = "ONGOING" | "COMPLETED" | "CANCELLED";
