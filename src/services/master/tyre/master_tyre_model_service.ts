// Axios
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../core/apiCall';
import { SBR, FBR } from '../../../core/BaseResponse';

// Zod
import { z } from 'zod';
import {
  stringMandatory,
  single_select_mandatory,
  multi_select_optional,
  enumMandatory,
  stringOptional,
  stringUUIDMandatory,
  numberOptional,
  doubleOptional,
  multi_select_mandatory,
} from '../../../zod_utils/zod_utils';
import { BaseQuerySchema } from '../../../zod_utils/zod_base_schema';

// Enums
import { Status } from '../../../core/Enums';

// Other Models
import { UserOrganisation } from '../../../services/main/users/user_organisation_service';
import { MasterTyreMake } from '../../../services/master/tyre/master_tyre_make_service';
//import { FleetTyreInventory } from "@api/services/fleet/fleet_tyre_inventory_service";

const URL = 'master/tyre/model';

const ENDPOINTS = {
  // MasterTyreModel APIs
  find: `${URL}/search`,
  create: URL,
  update: (id: string): string => `${URL}/${id}`,
  delete: (id: string): string => `${URL}/${id}`,

  // Cache APIs
  cache: (organisation_id: string, tyre_make_id: string): string => `${URL}/cache/${organisation_id}?tyre_make_id=${tyre_make_id}`,
  cache_count: (organisation_id: string, tyre_make_id: string): string => `${URL}/cache_count/${organisation_id}?tyre_make_id=${tyre_make_id}`,
  cache_multiple: (organisation_id: string, tyre_make_ids: string[]): string => `${URL}/cache_multiple/${organisation_id}?tyre_make_ids=${encodeURIComponent(tyre_make_ids.join(','))}`,
  cache_count_multiple: (organisation_id: string, tyre_make_ids: string[]): string => `${URL}/cache_count_multiple/${organisation_id}?tyre_make_ids=${encodeURIComponent(tyre_make_ids.join(','))}`,
};

// MasterTyreModel Interface
export interface MasterTyreModel extends Record<string, unknown> {
  // Primary Fields
  tyre_model_id: string;

  // Main Field Details
  tyre_model: string;
  description: string;

  // Other Fields
  warranty_months?: number;
  warranty_distance_km?: number;
  tyre_size?: string;
  tread_depth_mm?: number;
  recommended_min_tread_depth_mm?: number;
  recommended_max_distance_km?: number;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - Parent
  organisation_id: string;
  UserOrganisation?: UserOrganisation;
  organisation_name?: string;
  organisation_code?: string;
  organisation_logo_url?: string;
  organisation_status?: string;

  tyre_make_id: string;
  MasterTyreMake?: MasterTyreMake;
  tyre_make?: string;

  // Relations - Child
  // FleetTyreInventory?: FleetTyreInventory[];

  // Relations - Child Count
  _count?: {
    FleetTyreInventory?: number;
  };
}

// MasterTyreModel Create/Update Schema
export const MasterTyreModelSchema = z.object({
  // Relations - Parent
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation
  tyre_make_id: single_select_mandatory('MasterTyreMake'), // Single-Selection -> MasterTyreMake

  // Main Field Details
  tyre_model: stringMandatory('Tyre Model', 3, 100),
  description: stringOptional('Description', 0, 300),

  // Other Fields
  warranty_months: numberOptional('Warranty Months'),
  warranty_distance_km: doubleOptional('Warranty Distance KM'),
  tyre_size: stringOptional('Tyre Size', 0, 100),
  tread_depth_mm: doubleOptional('Tread Depth MM'),
  recommended_min_tread_depth_mm: doubleOptional(
    'Recommended Min Tread Depth MM',
  ),
  recommended_max_distance_km: doubleOptional('Recommended Max Distance KM'),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),
});
export type MasterTyreModelDTO = z.infer<typeof MasterTyreModelSchema>;

// MasterTyreModel Query Schema
export const MasterTyreModelQuerySchema = BaseQuerySchema.extend({
  // Self Table
  tyre_model_ids: multi_select_optional('MasterTyreModel'), // Multi-selection -> MasterTyreModel

  // Relations - Parent
  organisation_ids: multi_select_optional('UserOrganisation'), // Multi-selection -> UserOrganisation
  tyre_make_ids: multi_select_optional('MasterTyreMake'), // Multi-selection -> MasterTyreMake
});
export type MasterTyreModelQueryDTO = z.infer<
  typeof MasterTyreModelQuerySchema
>;

export const FindCacheSchema = z.object({
  tyre_make_id: stringUUIDMandatory('tyre_make_id'),
});
export type FindCacheDTO = z.infer<typeof FindCacheSchema>;

export const FindCacheMultipleSchema = z.object({
  tyre_make_ids: multi_select_mandatory('MasterTyreMake'),
});
export type FindCacheMultipleDTO = z.infer<typeof FindCacheMultipleSchema>;

// Convert MasterTyreModel Data to API Payload
export const toMasterTyreModelPayload = (row: MasterTyreModel): MasterTyreModelDTO => ({
  organisation_id: row.organisation_id || '',
  tyre_make_id: row.tyre_make_id || '',

  tyre_model: row.tyre_model || '',
  description: row.description || '',

  warranty_months: row.warranty_months || 0,
  warranty_distance_km: row.warranty_distance_km || 0,
  tyre_size: row.tyre_size || '',
  tread_depth_mm: row.tread_depth_mm || 0,
  recommended_min_tread_depth_mm: row.recommended_min_tread_depth_mm || 0,
  recommended_max_distance_km: row.recommended_max_distance_km || 0,

  status: row.status || Status.Active,
});

// Create New MasterTyreModel Payload
export const newMasterTyreModelPayload = (): MasterTyreModelDTO => ({
  organisation_id: '',
  tyre_make_id: '',

  tyre_model: '',
  description: '',

  warranty_months: 0,
  warranty_distance_km: 0,
  tyre_size: '',
  tread_depth_mm: 0,
  recommended_min_tread_depth_mm: 0,
  recommended_max_distance_km: 0,

  status: Status.Active,
});

// MasterTyreModel APIs
export const findMasterTyreModel = async (data: MasterTyreModelQueryDTO): Promise<FBR<MasterTyreModel[]>> => {
  return apiPost<FBR<MasterTyreModel[]>, MasterTyreModelQueryDTO>(ENDPOINTS.find, data);
};

export const createMasterTyreModel = async (data: MasterTyreModelDTO): Promise<SBR> => {
  return apiPost<SBR, MasterTyreModelDTO>(ENDPOINTS.create, data);
};

export const updateMasterTyreModel = async (id: string, data: MasterTyreModelDTO): Promise<SBR> => {
  return apiPatch<SBR, MasterTyreModelDTO>(ENDPOINTS.update(id), data);
};

export const deleteMasterTyreModel = async (id: string): Promise<SBR> => {
  return apiDelete<SBR>(ENDPOINTS.delete(id));
};

// Cache APIs
export const getMasterTyreModelCache = async (organisation_id: string, tyre_make_id: string): Promise<FBR<MasterTyreModel[]>> => {
  return apiGet<FBR<MasterTyreModel[]>>(ENDPOINTS.cache(organisation_id, tyre_make_id));
};

export const getMasterTyreModelCacheCount = async (organisation_id: string, tyre_make_id: string): Promise<FBR<MasterTyreModel[]>> => {
  return apiGet<FBR<MasterTyreModel[]>>(ENDPOINTS.cache_count(organisation_id, tyre_make_id));
};

export const getMasterTyreModelCacheMultiple = async (organisation_id: string, tyre_make_ids: string[]): Promise<FBR<MasterTyreModel[]>> => {
  return apiGet<FBR<MasterTyreModel[]>>(ENDPOINTS.cache_multiple(organisation_id, tyre_make_ids));
};

export const getMasterTyreModelCacheCountMultiple = async (organisation_id: string, tyre_make_ids: string[]): Promise<FBR<MasterTyreModel[]>> => {
  return apiGet<FBR<MasterTyreModel[]>>(ENDPOINTS.cache_count_multiple(organisation_id, tyre_make_ids));
};

