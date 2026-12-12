// Axios
import { apiPost, apiPatch, apiDelete } from '../../../../core/apiCall';
import { SBR, FBR } from '../../../../core/BaseResponse';

// Zod
import { z } from 'zod';
import {
  stringMandatory,
  stringOptional,
  single_select_mandatory,
  multi_select_optional,
  enumMandatory,
  enumArrayOptional,
  getAllEnums,
  dateMandatory,
} from '../../../../zod_utils/zod_utils';
import { BaseQuerySchema } from '../../../../zod_utils/zod_base_schema';

// Enums
import { HolidayType, Status } from '../../../../core/Enums';

// Other Models
import { UserOrganisation } from '../../../main/users/user_organisation_service';
import { InstitutionBranch } from './institution_branch_service';

const URL = 'bus/educational/institution_management/holiday';

const ENDPOINTS = {
  // OrganisationHoliday APIs
  find: `${URL}/search`,
  create: URL,
  update: (id: string): string => `${URL}/${id}`,
  remove: (id: string): string => `${URL}/${id}`,
};

// OrganisationHoliday Interface
export interface OrganisationHoliday extends Record<string, unknown> {
  // Primary Fields
  holiday_id: string;

  // Basic Info
  holiday_date: string;
  holiday_date_f: string;
  holiday_type: HolidayType;
  title: string;
  notes?: string;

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

  institution_branch_id: string;
  InstitutionBranch?: InstitutionBranch;
  branch?: string;
  city?: string;

  // Relations - Child Count
  _count?: {};
}

// OrganisationHoliday Create/Update Schema
export const OrganisationHolidaySchema = z.object({
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation
  institution_branch_id: single_select_mandatory('InstitutionBranch'), // Single-Selection -> InstitutionBranch

  holiday_date: dateMandatory('Holiday Date'),
  holiday_type: enumMandatory('Holiday Type', HolidayType, HolidayType.FullDay),

  title: stringMandatory('Title', 3, 100),
  notes: stringOptional('Notes', 0, 500),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),

  // Other
  time_zone_id: single_select_mandatory('MasterMainTimeZone'),
});
export type OrganisationHolidayDTO = z.infer<typeof OrganisationHolidaySchema>;

// OrganisationHoliday Query Schema
export const OrganisationHolidayQuerySchema = BaseQuerySchema.extend({
  holiday_ids: multi_select_optional('OrganisationHoliday'), // Multi-selection -> OrganisationHoliday

  organisation_ids: multi_select_optional('UserOrganisation'), // Multi-selection -> UserOrganisation
  institution_branch_ids: multi_select_optional('InstitutionBranch'), // Multi-selection -> InstitutionBranch

  holiday_type: enumArrayOptional(
    'Holiday Type',
    HolidayType,
    getAllEnums(HolidayType),
  ),
  from_date: dateMandatory('From Date'),
  to_date: dateMandatory('To Date'),
});
export type OrganisationHolidayQueryDTO = z.infer<
  typeof OrganisationHolidayQuerySchema
>;

// Convert OrganisationHoliday Data to API Payload
export const toOrganisationHolidayPayload = (row: OrganisationHoliday): OrganisationHolidayDTO => ({
  organisation_id: row.organisation_id || '',
  institution_branch_id: row.institution_branch_id || '',

  holiday_date: row.holiday_date || '',
  holiday_type: row.holiday_type || HolidayType.FullDay,

  title: row.title || '',
  notes: row.notes || '',
  status: row.status || Status.Active,
  time_zone_id: '', // Needs to be provided manually
});

// Create New OrganisationHoliday Payload
export const newOrganisationHolidayPayload = (): OrganisationHolidayDTO => ({
  organisation_id: '',
  institution_branch_id: '',

  holiday_date: '',
  holiday_type: HolidayType.FullDay,

  title: '',
  notes: '',

  status: Status.Active,
  time_zone_id: '', // Needs to be provided manually
});

// OrganisationHoliday APIs
export const findOrganisationHoliday = async (data: OrganisationHolidayQueryDTO): Promise<FBR<OrganisationHoliday[]>> => {
  return apiPost<FBR<OrganisationHoliday[]>, OrganisationHolidayQueryDTO>(ENDPOINTS.find, data);
};

export const createOrganisationHoliday = async (data: OrganisationHolidayDTO): Promise<SBR> => {
  return apiPost<SBR, OrganisationHolidayDTO>(ENDPOINTS.create, data);
};

export const updateOrganisationHoliday = async (id: string, data: OrganisationHolidayDTO): Promise<SBR> => {
  return apiPatch<SBR, OrganisationHolidayDTO>(ENDPOINTS.update(id), data);
};

export const deleteOrganisationHoliday = async (id: string): Promise<SBR> => {
  return apiDelete<SBR>(ENDPOINTS.remove(id));
};
