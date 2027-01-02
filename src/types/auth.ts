// Import User from user types
import type { User } from './user';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface StaffLoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    user: User;
    accessToken: string;
  };
  message: string;
  messageCode: string;
  timestamp: string;
}
