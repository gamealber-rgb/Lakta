import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import { authEndpoints } from '@/config/apiEndpoints';

import { adminTokenStorage } from '@/utils/tokenStorage';



const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const BASE_URL = API_URL.replace(/\/$/, '');



class ApiClient {

  private client: AxiosInstance;



  constructor() {

    this.client = axios.create({

      baseURL: BASE_URL,

      headers: { 'Content-Type': 'application/json' },

    });



    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {

      const token = adminTokenStorage.getAccessToken();

      if (token && config.headers) {

        config.headers.Authorization = `Bearer ${token}`;

      }

      return config;

    });



    this.client.interceptors.response.use(

      (response) => response,

      async (error: AxiosError) => {

        const originalRequest = error.config as InternalAxiosRequestConfig & {

          _retry?: boolean;

        };



        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {

          originalRequest._retry = true;

          const refreshToken = adminTokenStorage.getRefreshToken();



          if (refreshToken) {

            try {

              const response = await axios.post(`${BASE_URL}${authEndpoints.refresh}`, {

                refresh_token: refreshToken,

              });

              const { access_token, refresh_token } = response.data;

              adminTokenStorage.setTokens(access_token, refresh_token);

              if (originalRequest.headers) {

                originalRequest.headers.Authorization = `Bearer ${access_token}`;

              }

              return this.client(originalRequest);

            } catch {

              adminTokenStorage.clearTokens();

              window.location.href = '/login';

            }

          } else {

            window.location.href = '/login';

          }

        }



        return Promise.reject(error);

      }

    );

  }



  getClient(): AxiosInstance {

    return this.client;

  }

}



export const apiClient = new ApiClient();

export default apiClient.getClient();

