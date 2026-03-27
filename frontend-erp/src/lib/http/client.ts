import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://172.16.10.155:3002"

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
})

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const staticToken = process.env.NEXT_PUBLIC_ORG_AUTH_TOKEN
  const browserToken =
    typeof window !== "undefined" ? window.localStorage.getItem("org_auth_token") : null
  const token = browserToken ?? staticToken

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    return Promise.reject({
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    })
  },
)
