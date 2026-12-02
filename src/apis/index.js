import { API_ROOT } from '~/utils/constants'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { toast } from 'react-toastify'
import i18n from '~/i18n'

// update board
export const updateBoardDetailsAPI = async (boardId, updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/boards/${boardId}`, updateData)
  return response.data
}

export const moveCardToDifferentColumnAPI = async (updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/boards/supports/moving_card`, updateData)
  return response.data
}

// column
export const createNewColumnAPI = async (newColumnData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/columns`, newColumnData)
  return response.data
}

export const updateColumnDetailsAPI = async (columnId, updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/columns/${columnId}`, updateData)
  return response.data
}

export const deleteColumnDetailsAPI = async (columnId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/columns/${columnId}`)
  return response.data
}

// card
export const createNewCardAPI = async (newCardData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/cards`, newCardData)
  return response.data
}

/** Users */
export const registerUserAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/users/register`, data)
  return response.data
}

export const verifyUserAPI = async (data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/users/verify`, data)
  toast.success(i18n.t('auth.accountVerified'), {
    theme: 'colored',
    toastId: 'account-verified-success'
  })
  return response.data
}

// Quên mật khẩu: gửi email chứa link đặt lại (BE luôn trả về message chung để chống email enumeration)
export const forgotPasswordAPI = async (data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/users/forgot_password`, data)
  return response.data
}

// Đặt lại mật khẩu bằng token từ email (server sẽ thu hồi mọi refresh token của user)
export const resetPasswordAPI = async (data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/users/reset_password`, data)
  return response.data
}

export const refreshTokenAPI = async (refreshToken) => {
  const headers = {}
  if (refreshToken) {
    headers['x-refresh-token'] = refreshToken
  }
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/users/refresh_token`, { headers })
  return response.data
}

export const fetchBoardsAPI = async (searchPath) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/boards${searchPath}`)
  return response.data
}

export const createNewBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/boards`, data)
  toast.success(i18n.t('boards.boardCreated'))
  return response.data
}

export const importBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/boards/import`, data)
  toast.success(i18n.t('boards.boardImportedSuccess'))
  return response.data
}

export const aiGenerateBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/boards/ai-generate`, data)
  toast.success(i18n.t('boards.aiBoardCreatedSuccess'))
  return response.data
}

export const chatWithAiCopilotAPI = async (chatData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/ai/chat`, chatData)
  return response.data
}

export const deleteCardAPI = async (cardId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/cards/${cardId}`)
  return response.data
}

export const copyCardAPI = async (cardId, copyData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/cards/${cardId}/copy`, copyData)
  return response.data
}

export const updateCardDetailsAPI = async (cardId, updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}`, updateData)
  return response.data
}

export const updateCardCommentAPI = async (cardId, commentId, updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}/comments/${commentId}`, updateData)
  return response.data
}

export const deleteCardCommentAPI = async (cardId, commentId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/cards/${cardId}/comments/${commentId}`)
  return response.data
}

export const addCardAttachmentAPI = async (cardId, formData, isChecklistOnly = false) => {
  const url = isChecklistOnly
    ? `${API_ROOT}/v1/cards/${cardId}/attachments?isChecklistOnly=true`
    : `${API_ROOT}/v1/cards/${cardId}/attachments`
  const response = await authorizedAxiosInstance.post(url, formData)
  return response.data
}

export const deleteCardAttachmentAPI = async (cardId, attachmentId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/cards/${cardId}/attachments/${attachmentId}`)
  return response.data
}

export const inviteUserToBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/invitations/board`, data)
  toast.success(i18n.t('board.invitedSuccess'))
  return response.data
}

export const removeBoardMemberAPI = async (boardId, userId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/boards/${boardId}/members/${userId}`)
  return response.data
}

/** Archived Items */
export const fetchArchivedItemsAPI = async (boardId) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/boards/${boardId}/archived_items`)
  return response.data
}

export const archiveCardAPI = async (cardId) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}/archive`)
  return response.data
}

export const restoreCardAPI = async (cardId) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}/restore`)
  return response.data
}

export const archiveColumnAPI = async (columnId) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/columns/${columnId}/archive`)
  return response.data
}

export const restoreColumnAPI = async (columnId) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/columns/${columnId}/restore`)
  return response.data
}

/** Board Lifecycle (Close, Reopen, Delete) */
export const closeBoardAPI = async (boardId) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/boards/${boardId}/close`)
  return response.data
}

export const reopenBoardAPI = async (boardId) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/boards/${boardId}/reopen`)
  return response.data
}

export const deleteBoardDetailsAPI = async (boardId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/boards/${boardId}`)
  return response.data
}

/** ================= Focus Sessions (đếm ngược tập trung + thống kê + bảng xếp hạng) ================= */

// Log 1 phiên focus khi kết thúc (server tự tính durationMs và validate 1 phút - 4 giờ)
export const createFocusSessionAPI = async (sessionData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/focus-sessions`, sessionData)
  return response.data
}

// Tổng thời gian focus + số phiên của user trong khoảng from/to (epoch ms, tính theo giờ máy client)
export const getFocusStatsAPI = async (from, to) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/focus-sessions/stats`, {
    params: { from, to }
  })
  return response.data
}

// Bảng xếp hạng focus toàn bộ user trong khoảng from/to (top 10 + hạng của user hiện tại)
export const getFocusLeaderboardAPI = async (from, to) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/focus-sessions/leaderboard`, {
    params: { from, to }
  })
  return response.data
}

/** ================= Schedule (bảng lịch cá nhân) ================= */

// Chuẩn hóa entry: API trả startAt/endAt dạng ISO string (JSON serialize Date)
// -> đổi thành epoch ms NUMBER để mọi phép tính thời gian phía FE chính xác
const normalizeScheduleEntry = (entry) => ({
  ...entry,
  startAt: Date.parse(entry.startAt),
  endAt: Date.parse(entry.endAt)
})

// Chi tiết 1 board (columns + cards) - dùng khi gắn card vào entry lịch
export const fetchBoardDetailsAPI = async (boardId) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/boards/${boardId}`)
  return response.data
}

// Entry lịch của user giao với khoảng from/to (epoch ms)
export const getScheduleEntriesAPI = async (from, to) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/schedules`, {
    params: { from, to }
  })
  return (response.data || []).map(normalizeScheduleEntry)
}

// Tạo entry lịch mới (title, startAt, endAt, colorKey, gắn được card)
export const createScheduleEntryAPI = async (entryData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/schedules`, entryData)
  return normalizeScheduleEntry(response.data)
}

// Sửa entry lịch (chỉ chủ nhân)
export const updateScheduleEntryAPI = async (entryId, updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/schedules/${entryId}`, updateData)
  return normalizeScheduleEntry(response.data)
}

// Xóa entry lịch (soft delete, chỉ chủ nhân)
export const deleteScheduleEntryAPI = async (entryId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/schedules/${entryId}`)
  return response.data
}

/** ================= Billing, Pro Plans, Coupons & Payments ================= */

export const validateCouponAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/billing/coupons/validate`, data)
  return response.data
}

export const createCheckoutAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/billing/checkout`, data)
  return response.data
}

export const fetchOrderStatusAPI = async (orderId) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/billing/orders/${orderId}`)
  return response.data
}

export const confirmDemoOrderAPI = async (orderId, action = 'complete') => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/billing/orders/${orderId}/demo-confirm`, { action })
  return response.data
}

export const fetchAdminBillingOverviewAPI = async () => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/billing/admin/overview`)
  return response.data
}

export const fetchAdminCouponsAPI = async () => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/billing/admin/coupons`)
  return response.data
}

export const createAdminCouponAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/billing/admin/coupons`, data)
  return response.data
}

export const updateAdminCouponAPI = async (couponId, data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/billing/admin/coupons/${couponId}`, data)
  return response.data
}

export const deleteAdminCouponAPI = async (couponId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/billing/admin/coupons/${couponId}`)
  return response.data
}
