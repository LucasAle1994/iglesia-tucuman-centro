export interface AdminSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface LoginResponse {
  admin: AdminSummary;
}
