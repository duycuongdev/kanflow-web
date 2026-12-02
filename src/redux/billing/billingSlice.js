import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { API_ROOT } from '~/utils/constants'
import authorizedAxiosInstance from '~/utils/authorizeAxios'

const initialState = {
  plansData: null,
  myBilling: null,
  loadingPlans: false,
  loadingMyBilling: false,
  upgradeModalOpen: false,
  upgradeTriggerFeature: null
}

export const fetchBillingPlansAPI = createAsyncThunk(
  'billing/fetchBillingPlansAPI',
  async () => {
    const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/billing/plans`)
    return response.data
  }
)

export const fetchMyBillingAPI = createAsyncThunk(
  'billing/fetchMyBillingAPI',
  async () => {
    const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/billing/me`)
    return response.data
  }
)

export const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    openUpgradeModal: (state, action) => {
      state.upgradeModalOpen = true
      state.upgradeTriggerFeature = action.payload || null
    },
    closeUpgradeModal: (state) => {
      state.upgradeModalOpen = false
      state.upgradeTriggerFeature = null
    },
    clearBillingState: (state) => {
      state.myBilling = null
      state.upgradeModalOpen = false
      state.upgradeTriggerFeature = null
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBillingPlansAPI.pending, (state) => {
      state.loadingPlans = true
    })
    builder.addCase(fetchBillingPlansAPI.fulfilled, (state, action) => {
      state.loadingPlans = false
      state.plansData = action.payload
    })
    builder.addCase(fetchBillingPlansAPI.rejected, (state) => {
      state.loadingPlans = false
    })

    builder.addCase(fetchMyBillingAPI.pending, (state) => {
      state.loadingMyBilling = true
    })
    builder.addCase(fetchMyBillingAPI.fulfilled, (state, action) => {
      state.loadingMyBilling = false
      state.myBilling = action.payload
    })
    builder.addCase(fetchMyBillingAPI.rejected, (state) => {
      state.loadingMyBilling = false
    })
  }
})

export const {
  openUpgradeModal,
  closeUpgradeModal,
  clearBillingState
} = billingSlice.actions

export const selectBillingPlansData = (state) => state.billing.plansData
export const selectMyBilling = (state) => state.billing.myBilling

export const selectIsPro = (state) => Boolean(
  state.billing.myBilling?.subscription?.isPro ??
  state.user.currentUser?.isPro ??
  state.user.currentUser?.subscription?.isPro
)

export const selectIsAdmin = (state) => Boolean(
  state.billing.myBilling?.subscription?.isAdmin ??
  state.user.currentUser?.isAdmin ??
  state.user.currentUser?.subscription?.isAdmin ??
  (state.user.currentUser?.role === 'admin')
)

export const selectPlanLimits = (state) =>
  state.billing.myBilling?.subscription?.limits ||
  state.user.currentUser?.subscription?.limits || {
    maxActiveBoards: 5,
    aiDailyLimit: 5,
    aiBoardGenerateAllowed: false,
    exportBoardAllowed: false,
    focusQueueMaxCards: 3,
    maxAttachmentSizeBytes: 5 * 1024 * 1024,
    maxAttachmentSizeMB: 5
  }

export const selectUpgradeModalState = (state) => ({
  open: state.billing.upgradeModalOpen,
  feature: state.billing.upgradeTriggerFeature
})

export const billingReducer = billingSlice.reducer
