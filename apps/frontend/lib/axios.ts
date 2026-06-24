import axios from "axios";

let accessToken: string | null = null;

export function setAxiosToken(token: string | null) {
  accessToken = token;
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

// Add access token
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

//refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/")
    ) {
      originalRequest._retry = true;

      try {
        const { data } = await api.post<{ accessToken: string }>(
          "/auth/refresh",
        );
        setAxiosToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (error) {
        setAxiosToken(null);
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
