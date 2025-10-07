import { axiosClient } from '../lib/axiosClient';

export interface RegisterData {
  email: string;
  name: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await axiosClient.post('/auth/register', data);
  return response.data;
};

export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await axiosClient.post('/auth/login', data);
  return response.data;
};

export const getProfile = async (): Promise<User> => {
  const response = await axiosClient.get('/auth/profile');
  return response.data;
};
