export type UIRole = 'Buyer' | 'Seller' | 'Admin' | 'DeliveryAgent';
export type APIRole = 'Buyer' | 'Provider' | 'Admin' | 'DeliveryAgent';

export interface User {
  id: string;
  email: string;
  fullName: string;
  uiRole: UIRole;
  status?: 'Active' | 'Suspended' | 'Banned';
  isEmailVerified?: boolean;
  createdAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  role: APIRole;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: 1 | 2 | 3;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}
