import axios from "axios"

// ─────────────────────────────────────────
// BASE INSTANCE
// baseURL already set hai — har request mein
// /api/v1 likhna nahi padega baar baar
// ─────────────────────────────────────────
const api = axios.create({
  baseURL: "http://localhost:8000/api/v1", // http://localhost:8000/api/v1
  withCredentials: true,  // cookies automatically send hongi har request mein
})

// DEBUG: check karo .env se URL sahi load hua ya nahi
// agar "undefined/api/v1/..." dikhe console mein → .env file check karo
console.log("[axios] baseURL configured as:", "http://localhost:8000/api/v1")

// ─────────────────────────────────────────
// REQUEST INTERCEPTOR — har request jaane se PEHLE
// ─────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // DEBUG: har request ka method + URL console mein dikhega
    console.log(`[axios request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    return config
  },
  (error) => {
    console.log("[axios request error]", error)
    return Promise.reject(error)
  }
)

// ─────────────────────────────────────────
// RESPONSE INTERCEPTOR
// ─────────────────────────────────────────
let isRefreshing = false
let failedQueue = []

const processQueue = (error) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve()
    }
  })
  failedQueue = []
}

api.interceptors.response.use(

  (response) => {
    // DEBUG: successful response ka data console mein
    console.log(`[axios response OK] ${response.config.url}`, response.data)
    return response
  },

  async (error) => {
    const originalRequest = error.config

    // DEBUG: har error ka poora detail
    console.log(
      `[axios response ERROR] ${originalRequest?.url} → status: ${error.response?.status}`,
      error.response?.data
    )

    // ─────────────────────────────────────────
    // FIX (Bug 2): agar ye request KHUD refresh-token wali hai
    // toh dobara refresh try mat karo — seedha reject kar do
    // warna infinite hang ho sakta hai jab refreshToken bhi expire ho
    // ─────────────────────────────────────────
    const isRefreshCall = originalRequest?.url?.includes("/auth/refresh-token")

    if (error.response?.status === 401 && !originalRequest._retry && !isRefreshCall) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then(() => api(originalRequest))
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        console.log("[axios] accessToken expired, trying refresh...")
        await api.post("/auth/refresh-token")

        processQueue(null)
        isRefreshing = false
        console.log("[axios] refresh successful, retrying original request")

        return api(originalRequest)
      } catch (refreshError) {
        console.log("[axios] refresh FAILED — logging out user", refreshError?.response?.data)
        processQueue(refreshError)
        isRefreshing = false

        window.dispatchEvent(new CustomEvent("auth:logout"))

        return Promise.reject(refreshError)
      }
    }

    // agar khud refresh-token call fail hui → seedha logout event bhejo
    if (isRefreshCall && error.response?.status === 401) {
      console.log("[axios] refresh-token endpoint itself returned 401 — logging out")
      window.dispatchEvent(new CustomEvent("auth:logout"))
    }

    return Promise.reject(error)
  }
)

export default api
