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
} from '../../../zod_utils/zod_utils';
import { BaseQuerySchema } from '../../../zod_utils/zod_base_schema';

// Enums
import { Status } from '../../../core/Enums';

// Other Models
import { UserOrganisation } from '../../main/users/user_organisation_service';
import { FleetDocument, FleetDocumentExpiry } from 'src/services/fleet/document_management/document_management_service';

const URL = 'master/expense/vehicle_document_type';

const ENDPOINTS = {
  // MasterVehicleDocumentType APIs
  find: `${URL}/search`,
  create: URL,
  update: (id: string): string => `${URL}/${id}`,
  delete: (id: string): string => `${URL}/${id}`,

  // Cache APIs
  cache: (organisation_id: string): string => `${URL}/cache/${organisation_id}`,
};

//  MasterVehicleDocumentType Interface
export interface MasterVehicleDocumentType extends Record<string, unknown> {
  // Primary Fields
  vehicle_document_type_id: string;

  // Main Field Details
  vehicle_document_type: string;
  description: string;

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

  // Relations - Child
  FleetDocument?: FleetDocument[];
  FleetDocumentExpiry?: FleetDocumentExpiry[];

  // Relations - Child Count
  _count?: {
    FleetDocument?: number;
    FleetDocumentExpiry?: number;
  };
}

// MasterVehicleDocumentType Create/Update Schema
export const MasterVehicleDocumentTypeSchema = z.object({
  // Relations - Parent
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation

  // Main Field Details
  vehicle_document_type: stringMandatory('Vehicle Document Type', 3, 100),
  description: stringOptional('Description', 0, 300),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),
});
export type MasterVehicleDocumentTypeDTO = z.infer<
  typeof MasterVehicleDocumentTypeSchema
>;

// MasterVehicleDocumentType Query Schema
export const MasterVehicleDocumentTypeQuerySchema = BaseQuerySchema.extend({
  // Self Table
  vehicle_document_type_ids: multi_select_optional('MasterVehicleDocumentType'), // Multi-selection -> MasterVehicleDocumentType

  // Relations - Parent
  organisation_ids: multi_select_optional('UserOrganisation'), // Multi-selection -> UserOrganisation
});
export type MasterVehicleDocumentTypeQueryDTO = z.infer<
  typeof MasterVehicleDocumentTypeQuerySchema
>;

// Convert MasterVehicleDocumentType Data to API Payload
export const toMasterVehicleDocumentTypePayload = (row: MasterVehicleDocumentType): MasterVehicleDocumentTypeDTO => ({
  organisation_id: row.organisation_id || '',

  vehicle_document_type: row.vehicle_document_type || '',
  description: row.description || '',

  status: row.status || Status.Active,
});

// Create New MasterVehicleDocumentType Payload
export const newMasterVehicleDocumentTypePayload = (): MasterVehicleDocumentTypeDTO => ({
  organisation_id: '',

  vehicle_document_type: '',
  description: '',

  status: Status.Active,
});

// MasterVehicleDocumentType APIs
export const findMasterVehicleDocumentType = async (data: MasterVehicleDocumentTypeQueryDTO): Promise<FBR<MasterVehicleDocumentType[]>> => {
  return apiPost<FBR<MasterVehicleDocumentType[]>, MasterVehicleDocumentTypeQueryDTO>(ENDPOINTS.find, data);
};

export const createMasterVehicleDocumentType = async (data: MasterVehicleDocumentTypeDTO): Promise<SBR> => {
  return apiPost<SBR, MasterVehicleDocumentTypeDTO>(ENDPOINTS.create, data);
};

export const updateMasterVehicleDocumentType = async (id: string, data: MasterVehicleDocumentTypeDTO): Promise<SBR> => {
  return apiPatch<SBR, MasterVehicleDocumentTypeDTO>(ENDPOINTS.update(id), data);
};

export const deleteMasterVehicleDocumentType = async (id: string): Promise<SBR> => {
  return apiDelete<SBR>(ENDPOINTS.delete(id));
};

// Cache APIs
export const getMasterVehicleDocumentTypeCache = async (organisation_id: string): Promise<FBR<MasterVehicleDocumentType[]>> => {
  return apiGet<FBR<MasterVehicleDocumentType[]>>(ENDPOINTS.cache(organisation_id));
};

