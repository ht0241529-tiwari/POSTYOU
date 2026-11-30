import api from "./axios.js"
import { NOTIFICATION_ROUTES } from "../constants/index.js"

export const getNotificationsApi = (page = 1) => {
  return api.get(NOTIFICATION_ROUTES.GET_ALL, { params: { page } })
}

export const markAsReadApi = (id) => {
  return api.patch(NOTIFICATION_ROUTES.MARK_READ(id))
}

export const markAllAsReadApi = () => {
  console.log("[markAllAsReadApi] marking all notifications as read")
  return api.patch(NOTIFICATION_ROUTES.MARK_ALL)
}

export const deleteNotificationApi = (id) => {
  return api.delete(NOTIFICATION_ROUTES.DELETE(id))
}
