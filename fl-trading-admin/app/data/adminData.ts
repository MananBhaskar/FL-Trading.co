import { Associate, Order, ProductItem, PayoutRequest, TourQualification, TourPackage, FastTrackRewardClaim, PhysicalRewardMilestone, CompanyConfig, ProfileChangeRequest } from '../types';

export const INITIAL_COMPANY_CONFIG: CompanyConfig = {
  name: "",
  tagline: "",
  productBrand: "",
  gstNumber: "",
  cin: "",
  isoNumber: "",
  supportEmail: "",
  supportPhone: "",
  supportPhone2: "",
  address: "",
  closingSchedule: "",
  withdrawalWindow: "",
  minWithdrawal: 0,
  tdsPercent: 0,
  adminChargePercent: 0,
};

export const INITIAL_PRODUCTS: ProductItem[] = [];

export const INITIAL_ASSOCIATES: Associate[] = [];

export const INITIAL_ORDERS: Order[] = [];

export const INITIAL_PAYOUT_REQUESTS: PayoutRequest[] = [];

export const INITIAL_TOUR_PACKAGES: TourPackage[] = [];

export const INITIAL_TOURS: TourQualification[] = [];

export const INITIAL_REWARDS: FastTrackRewardClaim[] = [];

export const INITIAL_REWARD_MILESTONES: PhysicalRewardMilestone[] = [];

export const INITIAL_PROFILE_REQUESTS: ProfileChangeRequest[] = [];
