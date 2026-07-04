import api from './api';

import { authEndpoints } from '@/config/apiEndpoints';

import { ALLOWED_ROLES } from '@/constants/auth';

import { adminTokenStorage } from '@/utils/tokenStorage';

import type { AuthTokens, LoginCredentials, User } from '@/types/auth';



export class AdminAccessDeniedError extends Error {

  constructor(message = 'ليس لديك صلاحية الدخول إلى لوحة التحكم') {

    super(message);

    this.name = 'AdminAccessDeniedError';

  }

}



export class RateLimitError extends Error {

  constructor(message = 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة') {

    super(message);

    this.name = 'RateLimitError';

  }

}



export const authService = {

  async login(credentials: LoginCredentials): Promise<AuthTokens> {

    const formData = new URLSearchParams();

    formData.append('username', credentials.email);

    formData.append('password', credentials.password);



    try {

      const response = await api.post<AuthTokens>(authEndpoints.login, formData, {

        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },

      });



      adminTokenStorage.setTokens(response.data.access_token, response.data.refresh_token);

      adminTokenStorage.assertSeparatedFromStorefront();

      return response.data;

    } catch (error: unknown) {

      const status = (error as { response?: { status?: number } })?.response?.status;

      if (status === 429) {

        throw new RateLimitError();

      }

      throw error;

    }

  },



  async logout(): Promise<void> {

    const refreshToken = adminTokenStorage.getRefreshToken();

    try {

      if (refreshToken) {

        await api.post(authEndpoints.logout, { refresh_token: refreshToken });

      }

    } finally {

      this.clearTokens();

    }

  },



  async getCurrentUser(): Promise<User> {

    const response = await api.get<User>(authEndpoints.me);

    return response.data;

  },



  async fetchAuthorizedUser(): Promise<User> {

    const user = await this.getCurrentUser();

    if (!ALLOWED_ROLES.includes(user.role)) {

      this.clearTokens();

      throw new AdminAccessDeniedError();

    }

    return user;

  },



  clearTokens(): void {

    adminTokenStorage.clearTokens();

  },



  hasToken(): boolean {

    return adminTokenStorage.hasAccessToken();

  },



  async changePassword(data: {

    current_password: string;

    new_password: string;

  }): Promise<{ message: string }> {

    const response = await api.put<{ message: string }>('/api/profile/password', data);

    return response.data;

  },

};

