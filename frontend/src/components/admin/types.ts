export type AdminTab =
  | "students"
  | "classes"
  | "languages"
  | "activities"
  | "plans"
  | "payments"
  | "referrals"
  | "referralProgram"
  | "sales"
  | "helpdesk"
  | "carousel"
  | "fileManager"
  | "settings";

export type AdminActionMessage = {
  type: "success" | "error";
  text: string;
};

export interface AdminPaymentFilters {
  search?: string;
  status?: "ALL" | "PAID" | "PENDING" | "FAILED";
  classGrade?: string;
  gateway?: "ALL" | "RAZORPAY" | "SANDBOX";
  startDate?: string;
  endDate?: string;
  page?: number;
}

export interface AdminHelpdeskFilters {
  status?: string;
  userType?: "all" | "registered" | "guest";
  category?: string;
  search?: string;
}

export const ADMIN_TAB_TITLES: Record<AdminTab, string> = {
  students: "Students & Device Controls",
  classes: "Classes & Dropdown Order",
  languages: "Languages & Dropdown Order",
  activities: "Class Game Packages & Demo Limits",
  plans: "Class-Wise Subscription Pricing",
  payments: "Payments & Revenue Ledger",
  referrals: "Coupon Codes & Expiration Control",
  referralProgram: "Student Refer & Earn Rules",
  sales: "Sales Partners, Attribution & Payouts",
  helpdesk: "Helpdesk & Priority Support Queue",
  carousel: "Carousel Banners & Highlights",
  fileManager: "Server File Manager & Access Control",
  settings: "Platform Settings & Controls",
};
