// Axios
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../core/apiCall';
import { SBR, FBR, BR, AWSPresignedUrl, BaseCommonFile } from '../../../core/BaseResponse';

//Zod
import { z } from 'zod';
import {
  stringMandatory,
  stringOptional,
  numberOptional,
  enumMandatory,
  enumOptional,
  multi_select_optional,
  single_select_optional,
  single_select_mandatory,
  doubleOptional,
  doubleOptionalAmount,
  dateOptional,
  enumArrayOptional,
  getAllEnums,
  nestedArrayOfObjectsOptional,
  dynamicJsonSchema,
} from '../../../zod_utils/zod_utils';
import { BaseFileSchema, BaseQueryDTO, BaseQuerySchema, FilePresignedUrlDTO } from '../../../zod_utils/zod_base_schema';

//Enums
import {
  Status,
  YesNo,
  GPSSource,
  PurchaseVehicleType,
  PurchaseType,
  LifeExpiry,
  SteeringType,
  WheelDriveType,
  VehicleLifeStatus,
  LoanInterestType,
  OdometerSource,
  FuelTankType,
  GPSVehicleCategory,
} from '../../../core/Enums';

// Drivers
import {
  MasterDriver,
  AssignRemoveDriverHistory,
} from '../../../services/main/drivers/master_driver_service';

// Users
import { UserOrganisation } from '../../../services/main/users/user_organisation_service';
import { User, UserVehicleLink } from '../../../services/main/users/user_service';

// Master - Main
import { MasterMainCountry } from '../../../services/master/main/master_main_country_service';
import { MasterMainTimeZone } from '../../../services/master/main/master_main_timezone_service';
import { MasterMainLandMark } from '../../../services/master/main/master_main_landmark_service';
import { MasterMainSimProvider } from '../../../services/master/main/master_main_sim_provider_service';

// Master - Organisation
import { OrganisationSubsidiary } from '../../../services/master/organisation/organisation_subsidiary_service';
import { OrganisationBranch } from '../../../services/master/organisation/organisation_branch_service';
import { OrganisationColor } from '../../../services/master/organisation/organisation_color_service';
import { OrganisationTag } from '../../../services/master/organisation/organisation_tag_service';
import { VehicleOrganisationGroupLink } from '../../../services/master/organisation/organisation_group_service';

// Master - Vehicle
import { MasterVehicleType } from '../../../services/master/vehicle/master_vehicle_type_service';
import { MasterVehicleMake } from '../../../services/master/vehicle/master_vehicle_make_service';
import { MasterVehicleModel } from '../../../services/master/vehicle/master_vehicle_model_service';
import { MasterVehicleSubModel } from '../../../services/master/vehicle/master_vehicle_sub_model_service';
import { MasterVehicleStatus } from '../../master/vehicle/master_vehicle_status_service';
import { MasterVehicleOwnership } from '../../master/vehicle/master_vehicle_ownership_service';
import { MasterVehicleAssociated } from '../../master/vehicle/master_vehicle_associated_service';
import { MasterVehicleFuelType } from '../../../services/master/vehicle/master_vehicle_fuel_type_service';
import { MasterVehicleFuelUnit } from '../../../services/master/vehicle/master_vehicle_fuel_unit_service';

// Master - Device
import { MasterDeviceManufacturer } from '../../../services/master/device/master_device_manufacturer_service';
import { MasterDeviceModel } from '../../../services/master/device/master_device_model_service';
import { MasterDeviceType } from '../../../services/master/device/master_device_type_service';

// Fleet - Vendor
import { FleetVendor } from '../../../services/fleet/vendor_management/fleet_vendor_service';

// Fleet - Fuel
import { FleetFuelDailySummary } from '../../../services/fleet/fuel_management/fleet_fuel_daily_summary_service';
import { FleetFuelRefill } from '../../../services/fleet/fuel_management/fleet_fuel_refill_service';
import { FleetFuelRemoval } from '../../../services/fleet/fuel_management/fleet_fuel_removal_service';

// Fleet - Inspection
import { FleetInspection } from '../../../services/fleet/inspection_management/fleet_inspection_management_service';
import { FleetInspectionScheduleVehicleLink } from '../../../services/fleet/inspection_management/fleet_inspection_schedule_service';

// Fleet - Service
import { FleetService, FleetServiceReminder } from '../../../services/fleet/service_management/fleet_service_service';
import { FleetServiceScheduleVehicleLink } from '../../../services/fleet/service_management/fleet_service_schedule_service';

// Fleet - Issue & Incident
import { FleetIssue } from '../../../services/fleet/issue_management/issue_management_service';
import { FleetIncident } from '../../../services/fleet/incident_management/incident_management_service';

// Fleet - Bus Management
import { MasterDailySchedule } from '../../../services/bus/educational/transport_management/master_daily_schedule';

// GPS - Geofence
import { GPSGeofenceTransaction } from '../../../services/gps/features/geofence/gps_geofence_transaction_service';
import { GPSGeofenceTransactionSummary } from '../../../services/gps/features/geofence/gps_geofence_transaction_summary_service';
import { TripGeofenceToGeofence } from '../../../services/gps/features/geofence/trip_geofence_to_geofence_service';

// GPS - Share Links
import { GPSLiveTrackShareLink } from '../../../services/gps/features/gps_live_track_share_link_service';
import { GPSTrackHistoryShareLink } from '../../../services/gps/features/gps_track_history_share_link_service';

// Account - Preferences
import { OrganisationNotificationPreferenceVehicleLink } from '../../../services/account/notification_preferences.service';
import {
  OrganisationReportPreferenceVehicleLink,
  OrganisationReportAutomationMailVehicleLink,
} from '../../../services/account/report_preferences.service';
import { OrganisationFleet } from 'src/services/master/organisation/organisation_fleet_service';
import { InstitutionBranch } from 'src/services/bus/educational/institution_management/institution_branch_service';

const URL = 'main/master_vehicle';

const ENDPOINTS = {
  // AWS S3 PRESIGNED
  vehicle_file_presigned_url: `${URL}/vehicle_file_presigned_url`,
  calibration_file_presigned_url: (file_name: string): string => `${URL}/calibration_file_presigned_url/${encodeURIComponent(file_name)}`,

  // File Uploads
  create_vehicle_file: `${URL}/create_vehicle_file`,
  remove_vehicle_file: (id: string): string => `${URL}/remove_vehicle_file/${id}`,
  update_calibration_file: (id: string): string => `${URL}/update_calibration_file/${id}`,
  remove_calibration_file: (id: string): string => `${URL}/remove_calibration_file/${id}`,

  // MasterVehicle APIs
  find: `${URL}/search`,
  find_no_gps_data_vehicles: `${URL}/no_gps_data_vehicles`,
  find_live_dashboard: `${URL}/live_dashboard/search`,
  find_gps_details: `${URL}/gps_details/search`,
  create: `${URL}`,
  update: (id: string): string => `${URL}/${id}`,
  delete: (id: string): string => `${URL}/${id}`,

  // API Updates
  update_details_gps_sensor: (id: string): string => `${URL}/gps_sensor_details/${id}`,
  update_details_trip: (id: string): string => `${URL}/trip_details/${id}`,
  update_details_body: (id: string): string => `${URL}/body_details/${id}`,
  update_details_life_cycle: (id: string): string => `${URL}/life_cycle_details/${id}`,
  update_details_purchase: (id: string): string => `${URL}/purchase_details/${id}`,

  // GPS Device & SIM Details
  update_gps_device_details: (id: string): string => `${URL}/update_gps_device_details/${id}`,
  update_gps_sim_details: (id: string): string => `${URL}/update_gps_sim_details/${id}`,
  find_device_change_history_by_vehicle: `${URL}/device_change_history_by_vehicle/search`,
  find_sim_change_history_by_vehicle: `${URL}/sim_change_history_by_vehicle/search`,

  // Sensor Relay Lock
  update_sensor_relay_lock_status_locked: (vehicle_id: string): string => `${URL}/update_sensor_relay_lock_status_locked/${vehicle_id}`,
  update_sensor_relay_lock_status_unlocked: (vehicle_id: string): string => `${URL}/update_sensor_relay_lock_status_unlocked/${vehicle_id}`,

  // API Vehicle Driver Link
  vehicle_driver_link: `${URL}/vehicle_driver_link`,
  vehicle_driver_unlink: `${URL}/vehicle_driver_unlink`,
  find_vehicle_driver_link_history_by_vehicle: (id: string): string => `${URL}/vehicle_driver_link_history_by_vehicle/${id}`,
  find_vehicle_driver_link_history_by_driver: (id: string): string => `${URL}/vehicle_driver_link_history_by_driver/${id}`,

  // Cache APIs
  find_cache: (organisation_id: string): string => `${URL}/cache/${organisation_id}`,
  find_cache_simple: (organisation_id: string): string => `${URL}/cache_simple/${organisation_id}`,
  find_cache_parent: (organisation_id: string): string => `${URL}/cache_parent/${organisation_id}`,
  find_cache_dropdown: (organisation_id: string): string => `${URL}/cache_dropdown/${organisation_id}`,
  find_cache_dropdown_live_data: (organisation_id: string): string => `${URL}/cache_dropdown_live_data/${organisation_id}`,
  find_cache_vehicles_data_multiple_organisations: `${URL}/cache_vehicles_data_multiple_organisations/search`,
};

// MasterVehicle Interface
export interface MasterVehicle extends Record<string, unknown> {
  // Primary Fields
  vehicle_id: string;

  // Database Details
  db_instance: string;
  db_group: string;

  // Admin Account Details
  is_fleet_active?: YesNo;
  is_gps_active?: YesNo;
  is_trip_active?: YesNo;

  // Main Field Details
  vehicle_number: string;
  vehicle_name?: string;
  service_number?: string;

  // Relations - Odometer
  odometer_reading?: number;
  odometer_last_change_date?: string;
  odometer_last_change_date_f?: string;
  VehicleOdometerHistory?: VehicleOdometerHistory[];

  engine_number?: string;
  chassis_number?: string;
  vehicle_make_year?: number;

  // GPS Device Details
  gps_device_identifier?: string;

  is_device_installed?: YesNo;
  assign_device_date?: string;
  assign_device_date_f?: string;

  device_manufacturer_id?: string;
  MasterDeviceManufacturer?: MasterDeviceManufacturer;
  device_manufacturer_name?: string;
  device_manufacturer_code?: string;

  device_model_id?: string;
  MasterDeviceModel?: MasterDeviceModel;
  device_model_name?: string;
  device_model_code?: string;

  device_type_id?: string;
  MasterDeviceType?: MasterDeviceType;
  device_type_name?: string;
  device_type_code?: string;

  gps_sim_mobile_number?: string;
  gps_sim_serial_number?: string;

  is_sim_installed?: YesNo;
  assign_sim_date?: string;
  assign_sim_date_f?: string;

  sim_provider_id?: string;
  MasterMainSimProvider?: MasterMainSimProvider;
  provider_name?: string;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - Driver
  is_driver_assigned: YesNo;
  driver_id?: string;
  MasterDriver?: MasterDriver;
  driver_details?: string;
  driver_image_url?: string;
  assign_driver_date?: string;
  assign_driver_date_f?: string;
  AssignRemoveDriverHistory?: AssignRemoveDriverHistory[];

  country_id?: string;
  MasterMainCountry?: MasterMainCountry;
  country_name?: string;

  time_zone_id?: string;
  MasterMainTimeZone?: MasterMainTimeZone;
  time_zone_code?: string;
  time_zone_identifier?: string;
  time_zone_offset?: string;

  // Relations - One to One
  vehicle_details_gps_id?: string;
  VehicleDetailGPS?: VehicleDetailGPS;

  vehicle_details_trip_id?: string;
  VehicleDetailTrip?: VehicleDetailTrip;

  vehicle_details_body_id?: string;
  VehicleDetailBody?: VehicleDetailBody;

  vehicle_details_life_cycle_id?: string;
  VehicleDetailLifeCycle?: VehicleDetailLifeCycle;

  vehicle_details_purchase_id?: string;
  VehicleDetailPurchase?: VehicleDetailPurchase;

  // Relations - Organisation
  organisation_id: string;
  UserOrganisation?: UserOrganisation;
  organisation_name?: string;
  organisation_code?: string;
  organisation_logo_url?: string;
  organisation_status?: string;
  vehicles_count?: number;

  user_id?: string;
  User?: User;
  user_details?: string;
  user_image_url?: string;

  institution_branch_id?: string;
  InstitutionBranch?: InstitutionBranch;
  branch?: string;
  city?: string;

  organisation_subsidiary_id?: string;
  OrganisationSubsidiary?: OrganisationSubsidiary;
  subsidiary_name?: string;
  subsidiary_gstin?: string;

  organisation_branch_id?: string;
  OrganisationBranch?: OrganisationBranch;
  branch_name?: string;
  branch_city?: string;

  organisation_color_id?: string;
  OrganisationColor?: OrganisationColor;
  color_name?: string;
  color_code?: string;

  organisation_fleet_id?: string;
  OrganisationFleet?: OrganisationFleet;
  fleet_name?: string;

  organisation_tag_id?: string;
  OrganisationTag?: OrganisationTag;
  tag_name?: string;

  // Relations - MasterVehicle
  vehicle_type_id?: string;
  MasterVehicleType?: MasterVehicleType;
  vehicle_type?: string;

  vehicle_make_id?: string;
  MasterVehicleMake?: MasterVehicleMake;
  vehicle_make?: string;

  vehicle_model_id?: string;
  MasterVehicleModel?: MasterVehicleModel;
  vehicle_model?: string;

  vehicle_sub_model_id?: string;
  MasterVehicleSubModel?: MasterVehicleSubModel;
  vehicle_sub_model?: string;

  vehicle_status_id?: string;
  MasterVehicleStatus?: MasterVehicleStatus;
  vehicle_status?: string;

  vehicle_ownership_id?: string;
  MasterVehicleOwnership?: MasterVehicleOwnership;
  vehicle_ownership?: string;

  vehicle_associated_id?: string;
  MasterVehicleAssociated?: MasterVehicleAssociated;
  vehicle_associated?: string;

  // Relations - Fuel Details
  vehicle_fuel_type_id?: string;
  MasterVehicleFuelType?: MasterVehicleFuelType;
  fuel_type?: string;

  vehicle_fuel_unit_id?: string;
  MasterVehicleFuelUnit?: MasterVehicleFuelUnit;
  fuel_unit?: string;

  secondary_vehicle_fuel_type_id?: string;
  SecondaryMasterVehicleFuelType?: MasterVehicleFuelType;
  secondary_fuel_type?: string;

  secondary_vehicle_fuel_unit_id?: string;
  SecondaryMasterVehicleFuelUnit?: MasterVehicleFuelUnit;
  secondary_fuel_unit?: string;

  fuel_tank_type: FuelTankType;
  fuel_tank_size?: number;
  fuel_tank_1_size?: number;
  fuel_tank_2_size?: number;
  fuel_tank_total_size?: number;
  over_speed_kmph?: number;

  // Bus management
  vehicle_passenger_capacity?: number;
  standing_passenger_capacity?: number;

  // Relations - Child
  // Child - Main
  MasterVehicleFile?: MasterVehicleFile[];
  MasterVehicleDeviceChange?: MasterVehicleDeviceChange[];
  MasterVehicleSimChange?: MasterVehicleSimChange[];

  // Child - Master
  VehicleOrganisationGroupLink?: VehicleOrganisationGroupLink[];

  // Child - Fleet
  FleetFuelRefill?: FleetFuelRefill[];
  FleetFuelRemoval?: FleetFuelRemoval[];

  FleetInspection?: FleetInspection[];
  FleetInspectionScheduleVehicleLink?: FleetInspectionScheduleVehicleLink[];

  FleetIncident?: FleetIncident[];

  FleetIssue?: FleetIssue[];

  FleetService?: FleetService[];
  FleetServiceScheduleVehicleLink?: FleetServiceScheduleVehicleLink[];
  FleetServiceReminder?: FleetServiceReminder[];

  MasterDailySchedule?: MasterDailySchedule[];

  // Child - GPS
  TripGeofenceToGeofence?: TripGeofenceToGeofence[];
  GPSGeofenceTransaction?: GPSGeofenceTransaction[];
  FleetFuelDailySummary?: FleetFuelDailySummary[];
  GPSLiveTrackShareLink?: GPSLiveTrackShareLink[];
  GPSTrackHistoryShareLink?: GPSTrackHistoryShareLink[];
  GPSGeofenceTransactionSummary?: GPSGeofenceTransactionSummary[];

  // Child - Account
  UserVehicleLink?: UserVehicleLink[];
  OrganisationNotificationPreferenceVehicleLink?: OrganisationNotificationPreferenceVehicleLink[];
  OrganisationReportPreferenceVehicleLink?: OrganisationReportPreferenceVehicleLink[];
  OrganisationReportAutomationMailVehicleLink?: OrganisationReportAutomationMailVehicleLink[];

  // Relations - Child Count
  _count?: {
    AssignRemoveDriverHistory?: number;
    VehicleOdometerHistory?: number;
    MasterVehicleFile?: number;
    MasterVehicleDeviceChange?: number;
    MasterVehicleSimChange?: number;

    VehicleOrganisationGroupLink?: number;

    FleetFuelRefill?: number;
    FleetFuelRemoval?: number;

    FleetInspection?: number;
    FleetInspectionScheduleVehicleLink?: number;

    FleetIncident?: number;
    FleetIssue?: number;

    FleetService?: number;
    FleetServiceScheduleVehicleLink?: number;
    FleetServiceReminder?: number;

    MasterDailySchedule?: number;

    TripGeofenceToGeofence?: number;
    GPSGeofenceTransaction?: number;
    FleetFuelDailySummary?: number;
    GPSLiveTrackShareLink?: number;
    GPSTrackHistoryShareLink?: number;
    GPSGeofenceTransactionSummary?: number;

    UserVehicleLink?: number;
    OrganisationNotificationPreferenceVehicleLink?: number;
    OrganisationReportPreferenceVehicleLink?: number;
  };
}

// MasterVehicleDropdown Interface
export interface MasterVehicleDropdown extends Record<string, unknown> {
  v_id: string;
  vn: string;
  vnn: string;
  sn: string;
  vt: string;

  dr_id: string;
  dr_f?: string;
  dr_url?: string;

  dv_id: string;
  imei: string;

  temperature: YesNo;
  dual_temperature: YesNo;
  fuel: YesNo;
  fuel_bluetooth: YesNo;
  fuel_analog: YesNo;
  fuel_tank_size: number;
  fuel_tank_1_size: number;
  fuel_tank_2_size: number;
  fuel_tank_total_size: number;
  over_speed_kmph: number;
  is_obd: YesNo;
  gps_lock_relay: YesNo;
  gps_door_locker: YesNo;
  door_sensor: YesNo;
  genset_sensor: YesNo;
  dashcam_sensor: YesNo;
  is_rear_cam: YesNo;
  is_front_cam: YesNo;
  camera_extra_count: number;
  dashcam_device_identifier: string;

  vehicle_passenger_capacity: number;
  standing_passenger_capacity: number;

  vehicle_fuel_type_id: string;
  vehicle_fuel_unit_id: string;

  latitude: number;
  longitude: number;

  institution_branch_id: string
}

export interface MasterVehicleMultiOrgDropdown extends Record<string, unknown> {
  v_id: string;
  vn: string;
  vnn: string;
  vt: string;
  sn: string;
  organisation_id: string;
  organisation_name: string;
}

// MasterVehicleFile Interface
export interface MasterVehicleFile extends BaseCommonFile {
  // Primary Field
  vehicle_file_id: string;

  // Relations - Parent
  organisation_id: string;
  UserOrganisation?: UserOrganisation;
  organisation_name?: string;
  organisation_code?: string;
  organisation_logo_url?: string;
  organisation_status?: string;

  user_id?: string;
  User?: User;
  user_details?: string;
  user_image_url?: string;

  vehicle_id: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;

  // Usage Type -> Number Plate, Front Image, Full Image, Side Image
}

// MasterVehicleDeviceChange Interface
export interface MasterVehicleDeviceChange extends Record<string, unknown> {
  // Primary Field
  device_change_id: string;

  // Main Fields
  gps_device_identifier?: string;

  // History Range
  from_date?: string;
  from_date_f?: string;
  to_date?: string;
  to_date_f?: string;

  // Relations - Parent
  vehicle_id: string;
  MasterVehicle?: MasterVehicle;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;
}

// MasterVehicleSimChange Interface
export interface MasterVehicleSimChange extends Record<string, unknown> {
  // Primary Field
  sim_change_id: string;

  // Main Fields
  gps_sim_mobile_number?: string;

  // History Range
  from_date?: string;
  from_date_f?: string;
  to_date?: string;
  to_date_f?: string;

  // Relations - Parent
  vehicle_id: string;
  MasterVehicle?: MasterVehicle;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;
}

// VehicleDetailGPS Interface
export interface VehicleDetailGPS extends Record<string, unknown> {
  // Primary Fields
  vehicle_details_gps_id: string;

  // Database Details
  db_instance?: string;
  db_group?: string;

  // GPS Device Details
  gps_device_identifier?: string;
  gps_sim_mobile_number?: string;

  // Sensor configuration
  temperature?: YesNo;
  dual_temperature?: YesNo;
  fuel?: YesNo;
  fuel_bluetooth?: YesNo;
  fuel_analog?: YesNo;
  fuel_tank_type?: FuelTankType;
  fuel_tank_size?: number;
  fuel_tank_1_size?: number;
  fuel_tank_2_size?: number;
  fuel_tank_total_size?: number;
  over_speed_kmph?: number;
  is_obd?: YesNo;
  gps_lock_relay?: YesNo;
  gps_door_locker?: YesNo;
  door_sensor?: YesNo;
  genset_sensor?: YesNo;
  dashcam_sensor?: YesNo;
  is_rear_cam?: YesNo;
  is_front_cam?: YesNo;
  camera_extra_count?: number;
  dashcam_device_identifier?: string;

  // Calibration File
  calibration_file_url?: string;
  calibration_file_key?: string;
  calibration_file_name?: string;
  calibration_file_updated_date_time?: string;
  calibration_file_updated_date_time_f?: string;

  // GPS Data
  gps_source?: GPSSource;
  protocol?: string;
  api_code?: string;
  attributes?: object;
  raw?: string;
  fuel_mapping?: object;
  fuel_values?: object;
  geofence_transactions?: object;

  // Time Fields (server / device / fix)
  st?: string; // server time
  dt?: string; // device time
  ft?: string; // fix time
  sts?: number;
  dts?: number;
  fts?: number;

  // Location & Movement
  la?: number;
  lo?: number;
  al?: number;
  s?: number;
  c?: number;
  i?: boolean;
  m?: boolean;
  os?: boolean;
  p?: boolean;
  v?: boolean;
  b?: number;
  b_r?: string;

  // Fuel
  f1_r?: string;
  f2_r?: string;
  f1?: number;
  f2?: number;
  f1_f?: string;

  // Temperature
  t1_r?: string;
  t2_r?: string;
  t1?: number;
  t2?: number;
  t_f?: string;

  // Additional Sensors
  s_r_l?: boolean; // relay lock
  s_d_l?: boolean; // digital door lock
  s_d?: boolean;   // door sensor
  s_g?: boolean;   // genset sensor

  // OverSpeed Data
  f_dt_os?: string;
  f_dts_os?: number;
  s_la_os?: number;
  s_lo_os?: number;
  s_gl_os?: string;
  s_lid_os?: string;
  s_ll_os?: string;
  s_ld_os?: number;

  // Stoppage Data
  f_dt_s?: string;
  f_dts_s?: number;
  s_la_s?: number;
  s_lo_s?: number;
  s_gl_s?: string;
  s_lid_s?: string;
  s_ll_s?: string;
  s_ld_s?: number;

  // Ignition Data
  f_dt_i?: string;
  f_dts_i?: number;
  s_la_i?: number;
  s_lo_i?: number;
  s_gl_i?: string;
  s_lid_i?: string;
  s_ll_i?: string;
  s_ld_i?: number;

  // Genset Data
  f_dt_g?: string;
  f_dts_g?: number;
  s_la_g?: number;
  s_lo_g?: number;
  s_gl_g?: string;
  s_lid_g?: string;
  s_ll_g?: string;
  s_ld_g?: number;

  // Door Sensor Data
  f_dt_d?: string;
  f_dts_d?: number;
  s_la_d?: number;
  s_lo_d?: number;
  s_gl_d?: string;
  s_lid_d?: string;
  s_ll_d?: string;
  s_ld_d?: number;

  // Location (current)
  gl?: string;
  lid?: string;
  ll?: string;
  ld?: number;

  // OBD details (raw)
  obd_battery?: string;
  obd_gear?: string;
  obd_coolant_temp?: string;
  obd_ad_def_temp?: string;
  obd_ad_def_level?: string;
  obd_engine_oil_level?: string;
  obd_engine_oil_temp?: string;
  obd_engine_oil_pressure?: string;
  obd_fuel_level?: string;
  obd_inst_fuel_economy?: string;

  // OBD details (formatted)
  obd_battery_f?: string;
  obd_gear_f?: string;
  obd_coolant_temp_f?: string;
  obd_ad_def_temp_f?: string;
  obd_ad_def_level_f?: string;
  obd_engine_oil_level_f?: string;
  obd_engine_oil_temp_f?: string;
  obd_engine_oil_pressure_f?: string;
  obd_fuel_level_f?: string;
  obd_inst_fuel_economy_f?: string;

  // Kilometer Analytics – last 24 hours
  km_last_24?: number;
  t_s_last_24_moving_on?: number;
  t_s_last_24_moving_off?: number;
  t_s_last_24_ignition_on?: number;
  t_s_last_24_ignition_off?: number;
  max_speed_last_24?: number;
  avg_speed_last_24?: number;

  t_s_last_24_moving_on_f?: string;
  t_s_last_24_moving_off_f?: string;
  t_s_last_24_ignition_on_f?: string;
  t_s_last_24_ignition_off_f?: string;

  // Kilometer Analytics – today
  km_today?: number;
  t_s_today_moving_on?: number;
  t_s_today_moving_off?: number;
  t_s_today_ignition_on?: number;
  t_s_today_ignition_off?: number;
  max_speed_today?: number;
  avg_speed_today?: number;

  t_s_today_moving_on_f?: string;
  t_s_today_moving_off_f?: string;
  t_s_today_ignition_on_f?: string;
  t_s_today_ignition_off_f?: string;

  // Aggregated KM
  km_this_week_sunday?: number;
  km_this_week_monday?: number;
  km_this_month?: number;
  km_this_year?: number;
  km_this_financial_year?: number;

  // Slotted KM
  km_slotted_today?: number;
  km_slotted_this_week_sunday?: number;
  km_slotted_this_week_monday?: number;
  km_slotted_this_month?: number;
  km_slotted_this_year?: number;
  km_slotted_this_financial_year?: number;

  // Derived flags (not in Prisma, set in API)
  is_valid?: boolean;
  is_live?: boolean;
  is_recent?: boolean;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - One To One
  vehicle_id?: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;

  // Relations - Parent
  organisation_id?: string;
  UserOrganisation?: UserOrganisation;
  organisation_name?: string;
  organisation_code?: string;
  organisation_logo_url?: string;
  organisation_status?: string;

  time_zone_id?: string;
  MasterMainTimeZone?: MasterMainTimeZone;
  time_zone_code?: string;
  time_zone_identifier?: string;
  time_zone_offset?: string;

  driver_id?: string;
  MasterDriver?: MasterDriver;
  driver_details?: string;
  driver_image_url?: string;

  landmark_id?: string;
  MasterMainLandMark?: MasterMainLandMark;
  landmark_name?: string;
  landmark_location?: string;
  landmark_distance?: number;
}

// VehicleDetailTrip Interface
export interface VehicleDetailTrip extends Record<string, unknown> {
  // Primary Fields
  vehicle_details_trip_id: string;

  // Main Field Details
  trip_no?: string;
  route_name?: string;
  trip_from?: string;
  trip_to?: string;
  trip_driver_name?: string;
  trip_driver_mobile?: string;

  eway_bill_data?: object;

  trip_start_date?: string;
  trip_start_date_f?: string;
  trip_end_date?: string;
  trip_end_date_f?: string;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - Parent
  vehicle_id?: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;
}

// VehicleDetailBody Interface
export interface VehicleDetailBody extends Record<string, unknown> {
  // Primary Fields
  vehicle_details_body_id: string;

  // Main Field Details
  vehicle_body_details?: string;
  vehicle_height?: number;
  vehicle_width?: number;
  vehicle_length?: number;
  wheel_base?: number;
  number_of_doors?: number;

  // Passenger Configuration (Cars/Buses)
  vehicle_passenger_capacity?: number;
  standing_passenger_capacity?: number;
  seat_configuration?: string;
  has_air_conditioning: YesNo;
  has_heating_system: YesNo;
  has_reclining_seats: YesNo;
  has_safety_belts: YesNo;
  has_headrests: YesNo;
  has_armrests: YesNo;
  has_infotainment_system: YesNo;
  infotainment_type?: string;
  has_individual_lighting: YesNo;
  has_overhead_luggage_storage: YesNo;
  wheelchair_accessible: YesNo;

  // Cargo Configuration (Trucks/Vans)
  vehicle_cargo_volume?: number;
  vehicle_maximum_weight_capacity?: number;
  cargo_area_type?: string;
  has_lift_gate: YesNo;
  has_refrigeration_unit: YesNo;
  refrigeration_temperature_range?: string;
  cargo_bed_length?: number;
  cargo_bed_width?: number;
  cargo_bed_height?: number;
  cargo_floor_material?: string;
  has_side_doors: YesNo;
  has_roof_hatch: YesNo;
  cargo_tie_down_hooks_count?: number;
  is_custom_body_built: YesNo;

  // Wheel & Suspension
  number_of_axles?: number;
  axle_configuration?: string;
  has_dual_rear_wheels: YesNo;
  suspension_type?: string;
  suspension_adjustability: YesNo;
  ground_clearance_mm?: number;
  tire_size?: string;
  has_spare_tire: YesNo;
  has_all_terrain_tires: YesNo;
  has_run_flat_tires: YesNo;
  steering_type: SteeringType
  wheel_drive_type: WheelDriveType;

  // Safety Features
  has_abs: YesNo;
  has_airbags: YesNo;
  has_speed_limiter: YesNo;
  has_gps_tracker: YesNo;
  has_parking_sensors: YesNo;
  has_rear_camera: YesNo;
  has_lane_assist: YesNo;
  has_automatic_emergency_brake: YesNo;
  has_tire_pressure_monitoring: YesNo;
  has_blind_spot_monitoring: YesNo;
  has_collision_warning_system: YesNo;
  has_immobilizer: YesNo;
  has_dashcam: YesNo;
  has_emergency_exit: YesNo;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - Parent
  vehicle_id?: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;
}

// VehicleDetailLifeCycle Interface
export interface VehicleDetailLifeCycle extends Record<string, unknown> {
  // Primary Fields
  vehicle_details_life_cycle_id: string;

  // Lifecycle Start
  service_start_date?: string;
  service_start_date_f?: string;
  service_start_odometer_reading?: number;

  // Lifecycle End
  service_end_date?: string;
  service_end_date_f?: string;
  service_end_odometer_reading?: number;

  // Estimated Life
  life_estimate_max_month_year?: string;
  life_estimate_max_month_year_f?: string;
  life_estimate_max_odometer_reading?: number;

  // Lifecycle Status
  life_expiry: LifeExpiry;
  is_extended_life_approved: YesNo;
  life_status: VehicleLifeStatus;
  life_expiry_message?: string;
  life_expiry_note?: string;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - One To One
  vehicle_id?: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;
}

// VehicleDetailPurchase Interface
export interface VehicleDetailPurchase extends Record<string, unknown> {
  // Primary Fields
  vehicle_details_purchase_id: string;

  // Main Field Details
  purchase_date?: string;
  purchase_date_f?: string;
  purchase_notes?: string;
  purchase_vehicle_type: PurchaseVehicleType;
  purchase_type: PurchaseType;
  purchase_total_amount?: number;

  // Loan Details
  loan_amount?: number;
  loan_down_payment?: number;
  loan_interest_rate?: number;
  loan_interest_type?: LoanInterestType;
  loan_no_of_installments?: number;
  loan_first_payment_date?: string;
  loan_first_payment_date_f?: string;
  loan_last_payment_date?: string;
  loan_last_payment_date_f?: string;
  loan_monthly_emi?: number;
  loan_emi_date?: number;

  // Lease Details
  lease_start_date?: string;
  lease_start_date_f?: string;
  lease_end_date?: string;
  lease_end_date_f?: string;
  lease_security_deposit_amount?: number;
  lease_monthly_emi_amount?: number;
  lease_emi_date?: number;

  // Warranty Info
  warranty_expiration_date?: string;
  warranty_expiration_date_f?: string;
  warranty_max_odometer_reading?: number;
  warranty_exchange_date?: string;
  warranty_exchange_date_f?: string;

  // Metadata
  status: Status;
  added_date_time: string;
  modified_date_time: string;

  // Relations - Parent
  purchase_vendor_id?: string;
  PurchaseVendor?: FleetVendor;
  purchase_vendor_logo_url?: string;
  purchase_vendor_name?: string;
  purchase_vendor_code?: string;

  loan_vendor_id?: string;
  LoanVendor?: FleetVendor;
  loan_vendor_logo_url?: string;
  loan_vendor_name?: string;
  loan_vendor_code?: string;

  lease_vendor_id?: string;
  LeaseVendor?: FleetVendor;
  lease_vendor_logo_url?: string;
  lease_vendor_name?: string;
  lease_vendor_code?: string;

  // Relations - One To One
  vehicle_id?: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;
}

// VehicleOdometerHistory Interface
export interface VehicleOdometerHistory extends Record<string, unknown> {
  // Primary Fields
  vehicle_odometer_history_id: string;

  // Main Field Details
  odometer_reading: number;
  odometer_date: string;
  odometer_date_f?: string;
  odometer_source: OdometerSource;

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

  vehicle_id: string;
  MasterVehicle?: MasterVehicle;
  vehicle_number?: string;
  vehicle_type?: string;
}

// MasterVehicleFile Schema
export const MasterVehicleFileSchema = BaseFileSchema.extend({
  organisation_id: single_select_optional('UserOrganisation'), // Single-Selection -> UserOrganisation
  user_id: single_select_optional('User'), // Single-Selection -> User
  vehicle_id: single_select_optional('MasterVehicle'), // Single-Selection -> MasterVehicle
});
export type MasterVehicleFileDTO = z.infer<typeof MasterVehicleFileSchema>;

// CalibrationFile Schema
export const CalibrationFileSchema = z.object({
  // Profile Image/Logo
  calibration_file_url: stringOptional('Calibration File URL', 0, 300),
  calibration_file_key: stringOptional('Calibration File Key', 0, 300),
  calibration_file_name: stringOptional('Calibration File Name', 0, 300),
});
export type CalibrationFileDTO = z.infer<typeof CalibrationFileSchema>;

// Vehicle Create/Update Schema
export const VehicleSchema = z.object({
  // Relations - Parent
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation
  country_id: single_select_optional('MasterMainCountry'), // Single-Selection -> MasterMainCountry
  time_zone_id: single_select_optional('MasterMainTimeZone'), // Single-Selection -> MasterMainTimeZone

  user_id: single_select_optional('User'), // Single-Selection -> User

  organisation_subsidiary_id: single_select_optional('OrganisationSubsidiary'), // Single-Selection -> OrganisationSubsidiary
  organisation_branch_id: single_select_optional('OrganisationBranch'), // Single-Selection -> OrganisationBranch
  organisation_tag_id: single_select_optional('OrganisationTag'), // Single-Selection -> OrganisationTag
  organisation_color_id: single_select_optional('OrganisationColor'), // Single-Selection -> OrganisationColor
  organisation_group_ids: multi_select_optional('OrganisationGroup'), // Multi selection -> OrganisationGroup

  institution_branch_id: single_select_optional('InstitutionBranch'), // Single-Selection -> InstitutionBranch

  vehicle_type_id: single_select_mandatory('MasterVehicleType'), // Single-Selection -> MasterVehicleType
  vehicle_make_id: single_select_optional('MasterVehicleMake'), // Single-Selection -> MasterVehicleMake
  vehicle_model_id: single_select_optional('MasterVehicleModel'), // Single-Selection -> MasterVehicleModel
  vehicle_sub_model_id: single_select_optional('MasterVehicleSubModel'), // Single-Selection -> MasterVehicleSubModel
  vehicle_status_id: single_select_optional('MasterVehicleStatus'), // Single-Selection -> MasterVehicleStatus
  vehicle_ownership_id: single_select_optional('MasterVehicleOwnership'), // Single-Selection -> MasterVehicleOwnership
  vehicle_associated_id: single_select_optional('MasterVehicleAssociated'), // Single-Selection -> MasterVehicleAssociated

  // Fuel
  vehicle_fuel_type_id: single_select_optional('MasterVehicleFuelType'), // Single-Selection -> MasterVehicleFuelType
  vehicle_fuel_unit_id: single_select_optional('MasterVehicleFuelUnit'), // Single-Selection -> MasterVehicleFuelUnit
  secondary_vehicle_fuel_type_id: single_select_optional(
    'Vehicle Secondary Fuel Type ID',
  ), // Single-Selection -> MasterVehicleFuelType
  secondary_vehicle_fuel_unit_id: single_select_optional(
    'Vehicle Secondary Fuel Unit ID',
  ), // Single-Selection -> MasterVehicleFuelUnit
  fuel_tank_type: enumOptional(
    'Fuel Tank Type',
    FuelTankType,
    FuelTankType.SingleTank,
  ),
  fuel_tank_size: numberOptional('Fuel Tank Quantity'),
  fuel_tank_1_size: numberOptional('Tank 1 Fuel Quantity'),
  fuel_tank_2_size: numberOptional('Tank 2 Fuel Quantity'),
  fuel_tank_total_size: numberOptional('Fuel Tank Full Quantity'),
  over_speed_kmph: numberOptional('Over Speed KMPH'),

  // Main Field Details
  vehicle_number: stringMandatory('Vehicle Number', 2, 50),
  vehicle_name: stringOptional('Vehicle Name', 0, 50),
  service_number: stringOptional('Vehicle Name', 0, 50),
  odometer_reading: numberOptional('Odometer Reading'),

  engine_number: stringOptional('Engine Number', 0, 20),
  chassis_number: stringOptional('Chassis Number', 0, 20),
  vehicle_make_year: numberOptional('Vehicle Make Year'),

  is_fleet_active: enumMandatory('Is Fleet Active', YesNo, YesNo.Yes),
  is_gps_active: enumMandatory('Is GPS Active', YesNo, YesNo.No),
  is_trip_active: enumMandatory('Is Trip Active', YesNo, YesNo.No),

  // Bus Seats
  vehicle_passenger_capacity: numberOptional('Vehicle Passenger Capacity'),
  standing_passenger_capacity: numberOptional('Standing Passenger Capacity'),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),

  // Files
  MasterVehicleFileSchema: nestedArrayOfObjectsOptional(
    'MasterVehicleFileSchema',
    MasterVehicleFileSchema,
    [],
  ),
});
export type VehicleDTO = z.infer<typeof VehicleSchema>;

// Vehicle Driver Link Schema
export const VehicleDriverLinkSchema = z.object({
  // Relations - Parent
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation
  institution_branch_id: single_select_optional('InstitutionBranch'), // Single-Selection -> InstitutionBranch
  vehicle_id: single_select_mandatory('MasterVehicle'), // Single-Selection -> MasterVehicle
  driver_id: single_select_mandatory('MasterDriver'), // Single-Selection -> MasterDriver
});
export type VehicleDriverLinkDTO = z.infer<typeof VehicleDriverLinkSchema>;

// VehicleDetailGPSSensor Schema
export const VehicleDetailGPSSensorSchema = z.object({
  // Main Field Details
  temperature: enumOptional('Temperature', YesNo, YesNo.No),
  dual_temperature: enumOptional('Dual Temperature', YesNo, YesNo.No),
  fuel: enumOptional('Fuel', YesNo, YesNo.No),
  fuel_bluetooth: enumOptional('Fuel Bluetooth', YesNo, YesNo.No),
  fuel_analog: enumOptional('Fuel Analog', YesNo, YesNo.No),
  fuel_tank_type: enumOptional(
    'Fuel Tank Type',
    FuelTankType,
    FuelTankType.SingleTank,
  ),
  fuel_tank_size: numberOptional('Fuel Tank Quantity'),
  fuel_tank_1_size: numberOptional('Tank 1 Fuel Quantity'),
  fuel_tank_2_size: numberOptional('Tank 2 Fuel Quantity'),
  fuel_tank_total_size: numberOptional('Fuel Tank Full Quantity'),
  over_speed_kmph: numberOptional('Over Speed KMPH'),
  is_obd: enumOptional('Is OBD', YesNo, YesNo.No),
  gps_lock_relay: enumOptional('GPS Lock Relay', YesNo, YesNo.No),
  gps_door_locker: enumOptional('GPS Door Locker', YesNo, YesNo.No),
  door_sensor: enumOptional('Door Sensor', YesNo, YesNo.No),
  genset_sensor: enumOptional('Genset Sensor', YesNo, YesNo.No),
  dashcam_sensor: enumOptional('Dashcam Sensor', YesNo, YesNo.No),
  is_rear_cam: enumOptional('Is Rear Cam', YesNo, YesNo.No),
  is_front_cam: enumOptional('Is Front Cam', YesNo, YesNo.No),
  camera_extra_count: numberOptional('Camera Extra Count'),
  fuel_mapping: dynamicJsonSchema('Fuel Mapping'),
  dashcam_device_identifier: stringOptional(
    'Dashcam Device Identifier',
    0,
    100,
  ),

  // Profile Image/Logo
  calibration_file_url: stringOptional('Calibration File URL', 0, 300),
  calibration_file_key: stringOptional('Calibration File Key', 0, 300),
  calibration_file_name: stringOptional('Calibration File Name', 0, 300),
});
export type VehicleDetailGPSSensorDTO = z.infer<
  typeof VehicleDetailGPSSensorSchema
>;

export const EWayBillDataSchema = z.object({
  eway_bill_number: stringOptional('E-Way Bill Number'),
  eway_bill_create_date_time: stringOptional('E-Way Bill Create Date Time'),
  eway_bill_valid_till_date_time: stringOptional(
    'E-Way Bill Valid Till Date Time',
  ),
});
export type EWayBillDataDTO = z.infer<typeof EWayBillDataSchema>;

// VehicleDetailTrip Schema
export const VehicleDetailTripSchema = z.object({
  // Main Field Details
  trip_no: stringOptional('Trip No', 0, 100),
  route_name: stringOptional('Route Name', 0, 100),
  trip_start_date: dateOptional('Trip Start Date'),
  trip_end_date: dateOptional('Trip End Date'),

  trip_from: stringOptional('Trip From', 0, 100),
  trip_to: stringOptional('Trip To', 0, 100),
  trip_driver_name: stringOptional('Trip Driver Name', 0, 100),
  trip_driver_mobile: stringOptional('Trip Driver Mobile', 0, 100),

  eway_bill_data: nestedArrayOfObjectsOptional(
    'E-Way Bill Data',
    EWayBillDataSchema,
    [],
  ),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),

  // Other
  time_zone_id: single_select_mandatory('MasterMainTimeZone'),
});
export type VehicleDetailTripDTO = z.infer<typeof VehicleDetailTripSchema>;

// VehicleDetailBody Schema
export const VehicleDetailBodySchema = z.object({
  // 📦 Body & Dimension (Common)
  vehicle_body_details: stringOptional('Vehicle Body Details', 0, 300),
  vehicle_height: doubleOptional('Vehicle Height'),
  vehicle_width: doubleOptional('Vehicle Width'),
  vehicle_length: doubleOptional('Vehicle Length'),
  wheel_base: doubleOptional('Wheel Base'),
  number_of_doors: numberOptional('Number Of Doors'),

  // Passenger Configuration (Cars/Buses)
  vehicle_passenger_capacity: numberOptional('Vehicle Passenger Capacity'),
  standing_passenger_capacity: numberOptional('Standing Passenger Capacity'),
  seat_configuration: stringOptional('Seat Configuration', 0, 100),
  has_air_conditioning: enumMandatory('Has Air Conditioning', YesNo, YesNo.No),
  has_heating_system: enumMandatory('Has Heating System', YesNo, YesNo.No),
  has_reclining_seats: enumMandatory('Has Reclining Seats', YesNo, YesNo.No),
  has_safety_belts: enumMandatory('Has Safety Belts', YesNo, YesNo.No),
  has_headrests: enumMandatory('Has Headrests', YesNo, YesNo.No),
  has_armrests: enumMandatory('Has Armrests', YesNo, YesNo.No),
  has_infotainment_system: enumMandatory(
    'Has Infotainment System',
    YesNo,
    YesNo.No,
  ),
  infotainment_type: stringOptional('Infotainment Type', 0, 100),
  has_individual_lighting: enumMandatory(
    'Has Individual Lighting',
    YesNo,
    YesNo.No,
  ),
  has_overhead_luggage_storage: enumMandatory(
    'Has Overhead Luggage Storage',
    YesNo,
    YesNo.No,
  ),
  wheelchair_accessible: enumMandatory(
    'Wheelchair Accessible',
    YesNo,
    YesNo.No,
  ),

  // Cargo Configuration (Trucks/Vans)
  vehicle_cargo_volume: doubleOptional('Vehicle Cargo Volume'),
  vehicle_maximum_weight_capacity: doubleOptional(
    'Vehicle Maximum Weight Capacity',
  ),
  cargo_area_type: stringOptional('Cargo Area Type', 0, 100),
  has_lift_gate: enumMandatory('Has Lift Gate', YesNo, YesNo.No),
  has_refrigeration_unit: enumMandatory(
    'Has Refrigeration Unit',
    YesNo,
    YesNo.No,
  ),
  refrigeration_temperature_range: stringOptional(
    'Refrigeration Temperature Range',
    0,
    100,
  ),
  cargo_bed_length: doubleOptional('Cargo Bed Length'),
  cargo_bed_width: doubleOptional('Cargo Bed Width'),
  cargo_bed_height: doubleOptional('Cargo Bed Height'),
  cargo_floor_material: stringOptional('Cargo Floor Material', 0, 100),
  has_side_doors: enumMandatory('Has Side Doors', YesNo, YesNo.No),
  has_roof_hatch: enumMandatory('Has Roof Hatch', YesNo, YesNo.No),
  cargo_tie_down_hooks_count: numberOptional('Cargo Tie Down Hooks Count'),
  is_custom_body_built: enumMandatory('Is Custom Body Built', YesNo, YesNo.No),

  number_of_axles: numberOptional('Number Of Axles'),
  axle_configuration: stringOptional('Axle Configuration', 0, 50),
  has_dual_rear_wheels: enumMandatory('Has Dual Rear Wheels', YesNo, YesNo.No),
  suspension_type: stringOptional('Suspension Type', 0, 100),
  suspension_adjustability: enumMandatory(
    'Suspension Adjustability',
    YesNo,
    YesNo.No,
  ),
  ground_clearance_mm: doubleOptional('Ground Clearance MM'),
  tire_size: stringOptional('Tire Size', 0, 50),
  has_spare_tire: enumMandatory('Has Spare Tire', YesNo, YesNo.Yes),
  has_all_terrain_tires: enumMandatory(
    'Has All Terrain Tires',
    YesNo,
    YesNo.No,
  ),
  has_run_flat_tires: enumMandatory('Has Run Flat Tires', YesNo, YesNo.No),
  steering_type: enumMandatory(
    'Steering Type',
    SteeringType,
    SteeringType.Power,
  ),
  wheel_drive_type: enumMandatory(
    'Wheel Drive Type',
    WheelDriveType,
    WheelDriveType.FWD,
  ),

  // 🛡️ Safety Features
  has_abs: enumMandatory('Has ABS', YesNo, YesNo.No),
  has_airbags: enumMandatory('Has Airbags', YesNo, YesNo.No),
  has_speed_limiter: enumMandatory('Has Speed Limiter', YesNo, YesNo.No),
  has_gps_tracker: enumMandatory('Has GPS Tracker', YesNo, YesNo.No),
  has_parking_sensors: enumMandatory('Has Parking Sensors', YesNo, YesNo.No),
  has_rear_camera: enumMandatory('Has Rear Camera', YesNo, YesNo.No),
  has_lane_assist: enumMandatory('Has Lane Assist', YesNo, YesNo.No),
  has_automatic_emergency_brake: enumMandatory(
    'Has Automatic Emergency Brake',
    YesNo,
    YesNo.No,
  ),
  has_tire_pressure_monitoring: enumMandatory(
    'Has Tire Pressure Monitoring',
    YesNo,
    YesNo.No,
  ),
  has_blind_spot_monitoring: enumMandatory(
    'Has Blind Spot Monitoring',
    YesNo,
    YesNo.No,
  ),
  has_collision_warning_system: enumMandatory(
    'Has Collision Warning System',
    YesNo,
    YesNo.No,
  ),
  has_immobilizer: enumMandatory('Has Immobilizer', YesNo, YesNo.No),
  has_dashcam: enumMandatory('Has DashCam', YesNo, YesNo.No),
  has_emergency_exit: enumMandatory('Has Emergency Exit', YesNo, YesNo.No),

  status: enumMandatory('Status', Status, Status.Active),
});
export type VehicleDetailBodyDTO = z.infer<typeof VehicleDetailBodySchema>;

// VehicleDetailLifeCycle Schema
export const VehicleDetailLifeCycleSchema = z.object({
  // Lifecycle Start
  service_start_date: dateOptional('Service Start Date'),
  service_start_odometer_reading: numberOptional(
    'Service Start Odometer Reading',
  ),

  // Lifecycle End
  service_end_date: dateOptional('Service End Date'),
  service_end_odometer_reading: numberOptional('Service End Odometer Reading'),

  // Estimated Life
  life_estimate_max_month_year: dateOptional('Life Estimate Max Month/Year'),
  life_estimate_max_odometer_reading: numberOptional(
    'Life Estimate Max Odometer Reading',
  ),

  // Lifecycle Status
  life_expiry: enumMandatory('Life Expiry', LifeExpiry, LifeExpiry.No),
  is_extended_life_approved: enumMandatory(
    'Is Extended Life Approved',
    YesNo,
    YesNo.No,
  ),
  life_status: enumMandatory(
    'Life Status',
    VehicleLifeStatus,
    VehicleLifeStatus.Active,
  ),
  life_expiry_message: stringOptional('Life Expiry Message', 0, 300),
  life_expiry_note: stringOptional('Life Expiry Note', 0, 2000),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),

  // Other
  time_zone_id: single_select_mandatory('MasterMainTimeZone'),
});
export type VehicleDetailLifeCycleDTO = z.infer<
  typeof VehicleDetailLifeCycleSchema
>;

// VehicleDetailPurchase Schema
export const VehicleDetailPurchaseSchema = z.object({
  // Basic Purchase Info
  purchase_date: dateOptional('Purchase Date'),
  purchase_notes: stringOptional('Purchase Notes', 0, 300),
  purchase_vehicle_type: enumMandatory(
    'Purchase Vehicle Type',
    PurchaseVehicleType,
    PurchaseVehicleType.New,
  ),
  purchase_type: enumMandatory(
    'Purchase Type',
    PurchaseType,
    PurchaseType.NoFinance,
  ),
  purchase_total_amount: doubleOptionalAmount('Purchase Total Amount', 2),

  // Loan Details
  loan_amount: doubleOptionalAmount('Loan Amount', 2),
  loan_down_payment: doubleOptionalAmount('Loan Down Payment', 2),
  loan_interest_rate: doubleOptionalAmount('Loan Interest Rate', 2),
  loan_interest_type: enumOptional(
    'Loan Interest Type',
    LoanInterestType,
    LoanInterestType.Simple,
  ),
  loan_no_of_installments: numberOptional('Loan No of Installments'),
  loan_first_payment_date: dateOptional('Loan First Payment Date'),
  loan_last_payment_date: dateOptional('Loan Last Payment Date'),
  loan_monthly_emi: doubleOptionalAmount('Loan Monthly EMI'),
  loan_emi_date: numberOptional('Loan EMI Date'),

  // Lease Details
  lease_start_date: dateOptional('Lease Start Date'),
  lease_end_date: dateOptional('Lease End Date'),
  lease_security_deposit_amount: doubleOptionalAmount(
    'Lease Security Deposit Amount',
    2,
  ),
  lease_monthly_emi_amount: doubleOptionalAmount('Lease Monthly EMI Amount', 2),
  lease_emi_date: numberOptional('Lease EMI Date'),

  // Warranty Info
  warranty_expiration_date: dateOptional('Warranty Expiration Date'),
  warranty_max_odometer_reading: numberOptional(
    'Warranty Max Odometer Reading',
  ),
  warranty_exchange_date: dateOptional('Warranty Exchange Date'),

  purchase_vendor_id: single_select_optional('Purchase Vendor ID'),
  loan_vendor_id: single_select_optional('Loan Vendor ID'),
  lease_vendor_id: single_select_optional('Lease Vendor ID'),

  // Metadata
  status: enumMandatory('Status', Status, Status.Active),

  // Other
  time_zone_id: single_select_mandatory('MasterMainTimeZone'),
});
export type VehicleDetailPurchaseDTO = z.infer<
  typeof VehicleDetailPurchaseSchema
>;

// Vehicle Query Schema
export const VehicleQuerySchema = BaseQuerySchema.extend({
  // Self Table
  vehicle_ids: multi_select_optional('MasterVehicle'), // Multi-Selection -> MasterVehicle

  // Relations - Parent
  organisation_ids: multi_select_optional('UserOrganisation'), // Multi-Selection -> UserOrganisation
  user_ids: multi_select_optional('User'), // Multi-Selection -> User
  driver_ids: multi_select_optional('MasterDriver'), // Multi-Selection -> MasterDriver

  organisation_fleet_ids: multi_select_optional('OrganisationFleet'), // Multi-Selection -> OrganisationFleet
  organisation_subsidiary_ids: multi_select_optional('OrganisationSubsidiary'), // Multi-Selection -> OrganisationSubsidiary
  organisation_branch_ids: multi_select_optional('OrganisationBranch'), // Multi-Selection -> OrganisationBranch
  organisation_tag_ids: multi_select_optional('OrganisationTag'), // Multi-Selection -> OrganisationTag
  organisation_color_ids: multi_select_optional('OrganisationColor'), // Multi-Selection -> OrganisationColor

  institution_branch_ids: multi_select_optional('InstitutionBranch'), // Multi-Selection -> InstitutionBranch

  vehicle_type_ids: multi_select_optional('MasterVehicleType'), // Multi-Selection -> MasterVehicleType
  vehicle_make_ids: multi_select_optional('MasterVehicleMake'), // Multi-Selection -> MasterVehicleMake
  vehicle_model_ids: multi_select_optional('MasterVehicleModel'), // Multi-Selection -> MasterVehicleModel
  vehicle_sub_model_ids: multi_select_optional('MasterVehicleSubModel'), // Multi-Selection -> MasterVehicleSubModel
  vehicle_status_ids: multi_select_optional('MasterVehicleStatus'), // Multi-Selection -> MasterVehicleStatus
  vehicle_ownership_ids: multi_select_optional('MasterVehicleOwnership'), // Multi-Selection -> MasterVehicleOwnership
  vehicle_associated_ids: multi_select_optional('MasterVehicleAssociated'), // Multi-Selection -> MasterVehicleAssociated
  vehicle_fuel_type_ids: multi_select_optional('MasterVehicleFuelType'), // Multi-Selection -> MasterVehicleFuelType
  vehicle_fuel_unit_ids: multi_select_optional('MasterVehicleFuelUnit'), // Multi-Selection -> MasterVehicleFuelUnit

  device_manufacturer_ids: multi_select_optional('MasterDeviceManufacturer'), // Multi-Selection -> MasterDeviceManufacturer
  device_model_ids: multi_select_optional('MasterDeviceModel'), // Multi-Selection -> MasterDeviceModel
  device_type_ids: multi_select_optional('MasterDeviceType'), // Multi-Selection -> MasterDeviceType
  sim_provider_ids: multi_select_optional('MasterMainSimProvider'), // Multi-Selection -> MasterMainSimProvider

  // Enums
  is_device_installed: enumArrayOptional(
    'Is Device Installed',
    YesNo,
    getAllEnums(YesNo),
  ),
  is_sim_installed: enumArrayOptional(
    'Is SIM Installed',
    YesNo,
    getAllEnums(YesNo),
  ),
  is_driver_assigned: enumArrayOptional(
    'Is Driver Assigned',
    YesNo,
    getAllEnums(YesNo),
  ),
  gps_vehicle_category: enumOptional(
    'GPS Vehicle Category',
    GPSVehicleCategory,
    GPSVehicleCategory.ALL,
  ),
});
export type VehicleQueryDTO = z.infer<typeof VehicleQuerySchema>;

// No GPS Data Vehicles Query Schema
export const NoGPSDataVehiclesQuerySchema = BaseQuerySchema.extend({
  selected_time_zone_id: single_select_mandatory('MasterMainTimeZone'), // Single-Selection -> MasterMainTimeZone
});
export type NoGPSDataVehiclesQueryDTO = z.infer<
  typeof NoGPSDataVehiclesQuerySchema
>;

// Vehicle GPS Query Schema
export const VehicleGPSQuerySchema = BaseQuerySchema.extend({
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation
  vehicle_id: single_select_mandatory('MasterVehicle'), // Single-selection -> MasterVehicle
});
export type VehicleGPSQueryDTO = z.infer<typeof VehicleGPSQuerySchema>;

// GPS Device Details Schema
export const UpdateGPSDeviceDetailsSchema = z.object({
  gps_device_identifier: stringOptional('GPS Device Identifier', 0, 100),

  device_manufacturer_id: single_select_optional('MasterDeviceManufacturer'),
  device_model_id: single_select_optional('MasterDeviceModel'),
  device_type_id: single_select_optional('MasterDeviceType'),
});
export type UpdateGPSDeviceDetailsDTO = z.infer<
  typeof UpdateGPSDeviceDetailsSchema
>;

// GPS SIM Details Schema
export const UpdateGPSSimDetailsSchema = z.object({
  gps_sim_mobile_number: stringOptional('GPS SIM Mobile Number', 0, 100),
  gps_sim_serial_number: stringOptional('GPS SIM Serial Number', 0, 100),

  sim_provider_id: single_select_optional('MasterMainSimProvider'),
});
export type UpdateGPSSimDetailsDTO = z.infer<typeof UpdateGPSSimDetailsSchema>;

// MasterVehicleDeviceChange Query Schema
export const MasterVehicleDeviceChangeQuerySchema = BaseQuerySchema.extend({
  // Self Table
  device_change_ids: multi_select_optional('MasterVehicleDeviceChange'), // Multi-selection -> MasterVehicleDeviceChange

  // Relations - Parent
  vehicle_ids: multi_select_optional('MasterVehicle'), // Multi-selection -> MasterVehicle
});
export type MasterVehicleDeviceChangeQueryDTO = z.infer<
  typeof MasterVehicleDeviceChangeQuerySchema
>;

// MasterVehicleSimChange Query Schema
export const MasterVehicleSimChangeQuerySchema = BaseQuerySchema.extend({
  // Self Table
  sim_change_ids: multi_select_optional('MasterVehicleSimChange'), // Multi-selection -> MasterVehicleSimChange

  // Relations - Parent
  vehicle_ids: multi_select_optional('MasterVehicle'), // Multi-selection -> MasterVehicle
});
export type MasterVehicleSimChangeQueryDTO = z.infer<
  typeof MasterVehicleSimChangeQuerySchema
>;

// VehicleCaheMultiOrganisation Query Schema
export const VehicleCaheMultiOrganisationQuerySchema = BaseQuerySchema.extend({
  // Relations - Parent
  organisation_ids: multi_select_optional('UserOrganisation'), // Multi selection -> UserOrganisation
});
export type VehicleCaheMultiOrganisationQueryDTO = z.infer<
  typeof VehicleCaheMultiOrganisationQuerySchema
>;

// Convert Vehicle Data to API Payload
export const toVehiclePayload = (row: MasterVehicle): VehicleDTO => ({
  organisation_id: row.organisation_id || '',
  country_id: row.country_id || '',
  time_zone_id: row.time_zone_id || '',
  user_id: row.user_id || '',

  vehicle_number: row.vehicle_number || '',
  vehicle_name: row.vehicle_name || '',
  service_number: row.service_number || '',

  engine_number: row.engine_number || '',
  chassis_number: row.chassis_number || '',
  vehicle_make_year: row.vehicle_make_year || 0,

  is_fleet_active: row.is_fleet_active || YesNo.No,
  is_gps_active: row.is_gps_active || YesNo.No,
  is_trip_active: row.is_trip_active || YesNo.No,

  institution_branch_id: row.institution_branch_id || '',
  organisation_subsidiary_id: row.organisation_subsidiary_id || '',
  organisation_branch_id: row.organisation_branch_id || '',
  organisation_tag_id: row.organisation_tag_id || '',
  organisation_color_id: row.organisation_color_id || '',
  organisation_group_ids: row.VehicleOrganisationGroupLink?.map((v) => v.organisation_group_id) || [],

  vehicle_type_id: row.vehicle_type_id || '',
  vehicle_make_id: row.vehicle_make_id || '',
  vehicle_model_id: row.vehicle_model_id || '',
  vehicle_sub_model_id: row.vehicle_sub_model_id || '',
  vehicle_status_id: row.vehicle_status_id || '',
  vehicle_ownership_id: row.vehicle_ownership_id || '',
  vehicle_associated_id: row.vehicle_associated_id || '',

  vehicle_fuel_type_id: row.vehicle_fuel_type_id || '',
  vehicle_fuel_unit_id: row.vehicle_fuel_unit_id || '',

  secondary_vehicle_fuel_type_id: row.secondary_vehicle_fuel_type_id || '',
  secondary_vehicle_fuel_unit_id: row.secondary_vehicle_fuel_unit_id || '',

  odometer_reading: row.odometer_reading || 0,

  fuel_tank_type: row.fuel_tank_type || FuelTankType.SingleTank,
  fuel_tank_size: row.fuel_tank_size || 0,
  fuel_tank_1_size: row.fuel_tank_1_size || 0,
  fuel_tank_2_size: row.fuel_tank_2_size || 0,
  fuel_tank_total_size: row.fuel_tank_total_size || 0,
  over_speed_kmph: row.over_speed_kmph || 0,

  vehicle_passenger_capacity: row.vehicle_passenger_capacity || 0,
  standing_passenger_capacity: row.standing_passenger_capacity || 0,

  status: row.status || Status.Active,

  MasterVehicleFileSchema: row.MasterVehicleFile?.map((file) => ({
    vehicle_file_id: file.vehicle_file_id || '',

    usage_type: file.usage_type,

    file_type: file.file_type,
    file_url: file.file_url || '',
    file_key: file.file_key || '',
    file_name: file.file_name || '',
    file_description: file.file_description || '',
    file_size: file.file_size || 0,
    file_metadata: file.file_metadata || {},

    status: file.status,
    added_date_time: file.added_date_time,
    modified_date_time: file.modified_date_time,

    organisation_id: file.organisation_id ?? '',
    user_id: file.user_id ?? '',
    vehicle_id: file.vehicle_id ?? '',
  })) ?? [],
});

// Create New Vehicle Payload
export const newVehiclePayload = (): VehicleDTO => ({
  organisation_id: '',
  country_id: '',
  time_zone_id: '',
  user_id: '',

  vehicle_number: '',
  vehicle_name: '',
  service_number: '',

  engine_number: '',
  chassis_number: '',
  vehicle_make_year: 0,

  is_fleet_active: YesNo.No,
  is_gps_active: YesNo.No,
  is_trip_active: YesNo.No,

  institution_branch_id: '',
  organisation_subsidiary_id: '',
  organisation_branch_id: '',
  organisation_tag_id: '',
  organisation_color_id: '',
  organisation_group_ids: [],

  vehicle_type_id: '',
  vehicle_make_id: '',
  vehicle_model_id: '',
  vehicle_sub_model_id: '',
  vehicle_status_id: '',
  vehicle_ownership_id: '',
  vehicle_associated_id: '',

  vehicle_fuel_type_id: '',
  vehicle_fuel_unit_id: '',
  secondary_vehicle_fuel_type_id: '',
  secondary_vehicle_fuel_unit_id: '',

  odometer_reading: 0,

  fuel_tank_type: FuelTankType.SingleTank,
  fuel_tank_size: 0,
  fuel_tank_1_size: 0,
  fuel_tank_2_size: 0,
  fuel_tank_total_size: 0,
  over_speed_kmph: 0,

  vehicle_passenger_capacity: 0,
  standing_passenger_capacity: 0,

  status: Status.Active,

  MasterVehicleFileSchema: [],

});

// Convert VehicleDetailGPS Data to API Payload
export const toVehicleDetailsGPSPayload = (vehicleGPS?: VehicleDetailGPS): VehicleDetailGPSSensorDTO => ({
  temperature: vehicleGPS?.temperature || YesNo.No,
  dual_temperature: vehicleGPS?.dual_temperature || YesNo.No,
  fuel: vehicleGPS?.fuel || YesNo.No,
  fuel_bluetooth: vehicleGPS?.fuel_bluetooth || YesNo.No,
  fuel_analog: vehicleGPS?.fuel_analog || YesNo.No,
  fuel_tank_type: vehicleGPS?.fuel_tank_type || FuelTankType.SingleTank,
  fuel_tank_size: vehicleGPS?.fuel_tank_size || 0,
  fuel_tank_1_size: vehicleGPS?.fuel_tank_1_size || 0,
  fuel_tank_2_size: vehicleGPS?.fuel_tank_2_size || 0,
  fuel_tank_total_size: vehicleGPS?.fuel_tank_total_size || 0,
  over_speed_kmph: vehicleGPS?.over_speed_kmph || 0,
  is_obd: vehicleGPS?.is_obd || YesNo.No,
  gps_lock_relay: vehicleGPS?.gps_lock_relay || YesNo.No,
  gps_door_locker: vehicleGPS?.gps_door_locker || YesNo.No,
  door_sensor: vehicleGPS?.door_sensor || YesNo.No,
  genset_sensor: vehicleGPS?.genset_sensor || YesNo.No,
  dashcam_sensor: vehicleGPS?.dashcam_sensor || YesNo.No,
  is_rear_cam: vehicleGPS?.is_rear_cam || YesNo.No,
  is_front_cam: vehicleGPS?.is_front_cam || YesNo.No,
  camera_extra_count: vehicleGPS?.camera_extra_count || 0,
  dashcam_device_identifier:  vehicleGPS?.dashcam_device_identifier || "",

  fuel_mapping: vehicleGPS?.fuel_mapping || {},
  calibration_file_url: vehicleGPS?.calibration_file_url || '',
  calibration_file_key: vehicleGPS?.calibration_file_key || '',
  calibration_file_name: vehicleGPS?.calibration_file_name || '',
});

// Convert VehicleDetailTrip Data to API Payload
export const toVehicleDetailsTripPayload = (trip?: VehicleDetailTrip): VehicleDetailTripDTO => ({
  trip_no: trip?.trip_no || '',
  route_name: trip?.route_name || '',

  trip_from: trip?.trip_from || '',
  trip_to: trip?.trip_to || '',
  trip_driver_name: trip?.trip_driver_name || '',
  trip_driver_mobile: trip?.trip_driver_mobile || '',

  trip_start_date: trip?.trip_start_date || '',
  trip_end_date: trip?.trip_end_date || '',

  eway_bill_data: [],

  status: trip ? trip.status : Status.Active,
  time_zone_id: '',
});

// Convert VehicleDetailBody Data to API Payload
export const toVehicleDetailsBodyPayload = (vehicleBody?: VehicleDetailBody): VehicleDetailBodyDTO => ({
  // 📦 Body & Dimension (Common)
  vehicle_body_details: vehicleBody?.vehicle_body_details || '',

  vehicle_height: vehicleBody?.vehicle_height || 0,
  vehicle_width: vehicleBody?.vehicle_width || 0,
  vehicle_length: vehicleBody?.vehicle_length || 0,
  wheel_base: vehicleBody?.wheel_base || 0,
  number_of_doors: vehicleBody?.number_of_doors || 0,

  // Passenger Configuration (Cars/Buses)
  vehicle_passenger_capacity: vehicleBody?.vehicle_passenger_capacity || 0,
  standing_passenger_capacity: vehicleBody?.standing_passenger_capacity || 0,
  seat_configuration: vehicleBody?.seat_configuration || '',
  has_air_conditioning: vehicleBody?.has_air_conditioning || YesNo.No,
  has_heating_system: vehicleBody?.has_heating_system || YesNo.No,
  has_reclining_seats: vehicleBody?.has_reclining_seats || YesNo.No,
  has_safety_belts: vehicleBody?.has_safety_belts || YesNo.No,
  has_headrests: vehicleBody?.has_headrests || YesNo.No,
  has_armrests: vehicleBody?.has_armrests || YesNo.No,
  has_infotainment_system: vehicleBody?.has_infotainment_system || YesNo.No,
  infotainment_type: vehicleBody?.infotainment_type || '',
  has_individual_lighting: vehicleBody?.has_individual_lighting || YesNo.No,
  has_overhead_luggage_storage: vehicleBody?.has_overhead_luggage_storage || YesNo.No,
  wheelchair_accessible: vehicleBody?.wheelchair_accessible || YesNo.No,

  // Cargo Configuration (Trucks/Vans)
  vehicle_cargo_volume: vehicleBody?.vehicle_cargo_volume || 0,
  vehicle_maximum_weight_capacity: vehicleBody?.vehicle_maximum_weight_capacity || 0,
  cargo_area_type: vehicleBody?.cargo_area_type || '',
  has_lift_gate: vehicleBody?.has_lift_gate || YesNo.No,
  has_refrigeration_unit: vehicleBody?.has_refrigeration_unit || YesNo.No,
  refrigeration_temperature_range: vehicleBody?.refrigeration_temperature_range || '',
  cargo_bed_length: vehicleBody?.cargo_bed_length || 0,
  cargo_bed_width: vehicleBody?.cargo_bed_width || 0,
  cargo_bed_height: vehicleBody?.cargo_bed_height || 0,
  cargo_floor_material: vehicleBody?.cargo_floor_material || '',
  has_side_doors: vehicleBody?.has_side_doors || YesNo.No,
  has_roof_hatch: vehicleBody?.has_roof_hatch || YesNo.No,
  cargo_tie_down_hooks_count: vehicleBody?.cargo_tie_down_hooks_count || 0,
  is_custom_body_built: vehicleBody?.is_custom_body_built || YesNo.No,

  // 🛞 Wheel & Suspension
  number_of_axles: vehicleBody?.number_of_axles || 0,
  axle_configuration: vehicleBody?.axle_configuration || '',
  has_dual_rear_wheels: vehicleBody?.has_dual_rear_wheels || YesNo.No,
  suspension_type: vehicleBody?.suspension_type || '',
  suspension_adjustability: vehicleBody?.suspension_adjustability || YesNo.No,
  ground_clearance_mm: vehicleBody?.ground_clearance_mm || 0,
  tire_size: vehicleBody?.tire_size || '',
  has_spare_tire: vehicleBody?.has_spare_tire || YesNo.No,
  has_all_terrain_tires: vehicleBody?.has_all_terrain_tires || YesNo.No,
  has_run_flat_tires: vehicleBody?.has_run_flat_tires || YesNo.No,
  steering_type: vehicleBody?.steering_type || SteeringType.Manual,
  wheel_drive_type: vehicleBody?.wheel_drive_type || WheelDriveType.FWD,

  // 🛡️ Safety Features
  has_abs: vehicleBody?.has_abs || YesNo.No,
  has_airbags: vehicleBody?.has_airbags || YesNo.No,
  has_speed_limiter: vehicleBody?.has_speed_limiter || YesNo.No,
  has_gps_tracker: vehicleBody?.has_gps_tracker || YesNo.No,
  has_parking_sensors: vehicleBody?.has_parking_sensors || YesNo.No,
  has_rear_camera: vehicleBody?.has_rear_camera || YesNo.No,
  has_lane_assist: vehicleBody?.has_lane_assist || YesNo.No,
  has_automatic_emergency_brake: vehicleBody?.has_automatic_emergency_brake || YesNo.No,
  has_tire_pressure_monitoring: vehicleBody?.has_tire_pressure_monitoring || YesNo.No,
  has_blind_spot_monitoring: vehicleBody?.has_blind_spot_monitoring || YesNo.No,
  has_collision_warning_system: vehicleBody?.has_collision_warning_system || YesNo.No,
  has_immobilizer: vehicleBody?.has_immobilizer || YesNo.No,
  has_dashcam: vehicleBody?.has_dashcam || YesNo.No,
  has_emergency_exit: vehicleBody?.has_emergency_exit || YesNo.No,

  status: vehicleBody ? vehicleBody?.status : Status.Active,
});

// Convert VehicleDetailLifeCycle Data to API Payload
export const toVehicleDetailLifeCyclePayload = (vehicleLifeCycle?: VehicleDetailLifeCycle): VehicleDetailLifeCycleDTO => ({
  // Lifecycle Start
  service_start_date: vehicleLifeCycle?.service_start_date || '',
  service_start_odometer_reading: vehicleLifeCycle?.service_start_odometer_reading || 0,

  // Lifecycle End
  service_end_date: vehicleLifeCycle?.service_end_date || '',
  service_end_odometer_reading: vehicleLifeCycle?.service_end_odometer_reading || 0,

  // Estimated Life
  life_estimate_max_month_year: vehicleLifeCycle?.life_estimate_max_month_year || '',
  life_estimate_max_odometer_reading: vehicleLifeCycle?.life_estimate_max_odometer_reading || 0,

  // Lifecycle Status
  life_expiry: vehicleLifeCycle?.life_expiry || LifeExpiry.No,
  is_extended_life_approved: vehicleLifeCycle?.is_extended_life_approved || YesNo.No,
  life_status: vehicleLifeCycle?.life_status || VehicleLifeStatus.Active,
  life_expiry_message: vehicleLifeCycle?.life_expiry_message || '',
  life_expiry_note: vehicleLifeCycle?.life_expiry_note || '',

  status: vehicleLifeCycle ? vehicleLifeCycle.status : Status.Active,
  time_zone_id: '',
});

// Convert VehicleDetailPurchase Data to API Payload
export const toVehicleDetailPurchasePayload = (vehiclePurchase?: VehicleDetailPurchase): VehicleDetailPurchaseDTO => ({
  // Basic Purchase Info
  purchase_date: vehiclePurchase?.purchase_date || '',
  purchase_notes: vehiclePurchase?.purchase_notes || '',
  purchase_vehicle_type: vehiclePurchase?.purchase_vehicle_type || PurchaseVehicleType.New,
  purchase_type: vehiclePurchase?.purchase_type || PurchaseType.NoFinance,
  purchase_total_amount: vehiclePurchase?.purchase_total_amount || 0,

  // Loan Details
  loan_amount: vehiclePurchase?.loan_amount || 0,
  loan_down_payment: vehiclePurchase?.loan_down_payment || 0,
  loan_interest_rate: vehiclePurchase?.loan_interest_rate || 0,
  loan_interest_type: vehiclePurchase?.loan_interest_type || LoanInterestType.Simple,
  loan_no_of_installments: vehiclePurchase?.loan_no_of_installments || 0,
  loan_first_payment_date: vehiclePurchase?.loan_first_payment_date || '',
  loan_last_payment_date: vehiclePurchase?.loan_last_payment_date || '',
  loan_monthly_emi: vehiclePurchase?.loan_monthly_emi || 0,
  loan_emi_date: vehiclePurchase?.loan_emi_date || 0,

  // Lease Details
  lease_start_date: vehiclePurchase?.lease_start_date || '',
  lease_end_date: vehiclePurchase?.lease_end_date || '',
  lease_security_deposit_amount: vehiclePurchase?.lease_security_deposit_amount || 0,
  lease_monthly_emi_amount: vehiclePurchase?.lease_monthly_emi_amount || 0,
  lease_emi_date: vehiclePurchase?.lease_emi_date || 0,

  // Warranty Info
  warranty_expiration_date: vehiclePurchase?.warranty_expiration_date || '',
  warranty_max_odometer_reading: vehiclePurchase?.warranty_max_odometer_reading || 0,
  warranty_exchange_date: vehiclePurchase?.warranty_exchange_date || '',

  status: vehiclePurchase ? vehiclePurchase.status : Status.Active,

  // Relations
  purchase_vendor_id: vehiclePurchase?.purchase_vendor_id || '',

  loan_vendor_id: vehiclePurchase?.loan_vendor_id || '',

  lease_vendor_id: vehiclePurchase?.lease_vendor_id || '',

  time_zone_id: '',
});

// Convert GPS Device Details to API Payload
export const toGPSDeviceDetailsPayload = (row?: MasterVehicle): UpdateGPSDeviceDetailsDTO => ({
  gps_device_identifier: row?.gps_device_identifier || '',
  device_manufacturer_id: row?.device_manufacturer_id || '',
  device_model_id: row?.device_model_id || '',
  device_type_id: row?.device_type_id || '',
});

// Convert GPS SIM Details to API Payload
export const toGPSSimDetailsPayload = (row?: MasterVehicle): UpdateGPSSimDetailsDTO => ({
  gps_sim_mobile_number: row?.gps_sim_mobile_number || '',
  gps_sim_serial_number: row?.gps_sim_serial_number || '',
  sim_provider_id: row?.sim_provider_id || '',
});

// AWS S3 PRESIGNED
export const get_vehicle_file_presigned_url = async (data: FilePresignedUrlDTO): Promise<BR<AWSPresignedUrl>> => {
  return apiPost<BR<AWSPresignedUrl>, FilePresignedUrlDTO>(ENDPOINTS.vehicle_file_presigned_url, data);
};

export const get_calibration_file_presigned_url = async (file_name: string): Promise<BR<AWSPresignedUrl>> => {
  return apiGet<BR<AWSPresignedUrl>>(ENDPOINTS.calibration_file_presigned_url(file_name));
};

// File Uploads
export const create_vehicle_file = async (payload: MasterVehicleFileDTO): Promise<SBR> => {
  return apiPost<SBR, MasterVehicleFileDTO>(ENDPOINTS.create_vehicle_file, payload);
};

export const remove_vehicle_file = async (id: string): Promise<SBR> => {
  return apiDelete<SBR>(ENDPOINTS.remove_vehicle_file(id));
};

export const update_calibration_file = async (id: string, data: CalibrationFileDTO): Promise<SBR> => {
  return apiPatch<SBR, CalibrationFileDTO>(ENDPOINTS.update_calibration_file(id), data);
};

export const remove_calibration_file = async (id: string): Promise<SBR> => {
  return apiDelete<SBR>(ENDPOINTS.remove_calibration_file(id));
};

// Vehicle APIs
export const findVehicles = async (payload: VehicleQueryDTO): Promise<FBR<MasterVehicle[]>> => {
  return apiPost<FBR<MasterVehicle[]>, VehicleQueryDTO>(ENDPOINTS.find, payload);
};

export const find_no_gps_data_vehicles = async (payload: NoGPSDataVehiclesQueryDTO): Promise<FBR<MasterVehicle[]>> => {
  return apiPost<FBR<MasterVehicle[]>, NoGPSDataVehiclesQueryDTO>(ENDPOINTS.find_no_gps_data_vehicles, payload);
};

export const findVehiclesLiveDashboard = async (payload: VehicleQueryDTO): Promise<FBR<MasterVehicle[]>> => {
  return apiPost<FBR<MasterVehicle[]>, VehicleQueryDTO>(ENDPOINTS.find_live_dashboard, payload);
};

export const findVehicleGPSDetails = async (payload: VehicleGPSQueryDTO): Promise<BR<VehicleDetailGPS>> => {
  return apiPost<BR<VehicleDetailGPS>, VehicleGPSQueryDTO>(ENDPOINTS.find_gps_details, payload);
};

export const createVehicle = async (payload: VehicleDTO): Promise<SBR> => {
  return apiPost<SBR, VehicleDTO>(ENDPOINTS.create, payload);
};

export const updateVehicle = async (id: string, payload: VehicleDTO): Promise<SBR> => {
  return apiPatch<SBR, VehicleDTO>(ENDPOINTS.update(id), payload);
};

export const deleteVehicle = async (id: string): Promise<SBR> => {
  return apiDelete<SBR>(ENDPOINTS.delete(id));
};

// API Updates
export const updateDetailsGpsSensor = async (id: string, payload: VehicleDetailGPSSensorDTO): Promise<SBR> => {
  return apiPatch<SBR, VehicleDetailGPSSensorDTO>(ENDPOINTS.update_details_gps_sensor(id), payload);
};

export const updateDetailsTrip = async (id: string, payload: VehicleDetailTripDTO): Promise<SBR> => {
  return apiPatch<SBR, VehicleDetailTripDTO>(ENDPOINTS.update_details_trip(id), payload);
};

export const updateVehicleBodyDetails = async (id: string, payload: VehicleDetailBodyDTO): Promise<SBR> => {
  return apiPatch<SBR, VehicleDetailBodyDTO>(ENDPOINTS.update_details_body(id), payload);
};

export const updateVehicleLifeCycleDetails = async (id: string, payload: VehicleDetailLifeCycleDTO): Promise<SBR> => {
  return apiPatch<SBR, VehicleDetailLifeCycleDTO>(ENDPOINTS.update_details_life_cycle(id), payload);
};

export const updateVehiclePurchaseDetails = async (id: string, payload: VehicleDetailPurchaseDTO): Promise<SBR> => {
  return apiPatch<SBR, VehicleDetailPurchaseDTO>(ENDPOINTS.update_details_purchase(id), payload);
};

// GPS Device & SIM Details
export const updateGPSDeviceDetails = async (id: string, payload: UpdateGPSDeviceDetailsDTO): Promise<SBR> => {
  return apiPatch<SBR, UpdateGPSDeviceDetailsDTO>(ENDPOINTS.update_gps_device_details(id), payload);
};

export const updateGPSSimDetails = async (id: string, payload: UpdateGPSSimDetailsDTO): Promise<SBR> => {
  return apiPatch<SBR, UpdateGPSSimDetailsDTO>(ENDPOINTS.update_gps_sim_details(id), payload);
};

export const getDeviceChangeHistoryByVehicle = async (payload: MasterVehicleDeviceChangeQueryDTO,): Promise<FBR<MasterVehicleDeviceChange[]>> => {
  return apiPost<FBR<MasterVehicleDeviceChange[]>, MasterVehicleDeviceChangeQueryDTO>(ENDPOINTS.find_device_change_history_by_vehicle, payload,);
};

export const getSimChangeHistoryByVehicle = async (payload: MasterVehicleSimChangeQueryDTO,): Promise<FBR<MasterVehicleSimChange[]>> => {
  return apiPost<FBR<MasterVehicleSimChange[]>, MasterVehicleSimChangeQueryDTO>(ENDPOINTS.find_sim_change_history_by_vehicle, payload,);
};

// Sensor Relay Lock
export const updateSensorRelayLockStatusLocked = async (vehicle_id: string,): Promise<SBR> => {
  return apiPatch<SBR, {}>(ENDPOINTS.update_sensor_relay_lock_status_locked(vehicle_id), {});
};

export const updateSensorRelayLockStatusUnlocked = async (vehicle_id: string,): Promise<SBR> => {
  return apiPatch<SBR, {}>(ENDPOINTS.update_sensor_relay_lock_status_unlocked(vehicle_id), {});
};

// API Vehicle Driver Link
export const linkDriverToVehicle = async (payload: VehicleDriverLinkDTO): Promise<SBR> => {
  return apiPost<SBR, VehicleDriverLinkDTO>(ENDPOINTS.vehicle_driver_link, payload);
};

export const unlinkDriverFromVehicle = async (payload: VehicleDriverLinkDTO): Promise<SBR> => {
  return apiPost<SBR, VehicleDriverLinkDTO>(ENDPOINTS.vehicle_driver_unlink, payload);
};

export const getDriverLinkHistoryByVehicle = async (id: string, params: BaseQueryDTO): Promise<FBR<AssignRemoveDriverHistory[]>> => {
  return apiGet<FBR<AssignRemoveDriverHistory[]>>(ENDPOINTS.find_vehicle_driver_link_history_by_vehicle(id), params);
};

export const getDriverLinkHistoryByDriver = async (id: string, params: BaseQueryDTO): Promise<FBR<AssignRemoveDriverHistory[]>> => {
  return apiGet<FBR<AssignRemoveDriverHistory[]>>(ENDPOINTS.find_vehicle_driver_link_history_by_driver(id), params);
};

// Cache APIs
export const getVehicleCache = async (organisationId: string): Promise<FBR<MasterVehicle[]>> => {
  return apiGet<FBR<MasterVehicle[]>>(ENDPOINTS.find_cache(organisationId));
};

export const getVehicleSimpleCache = async (organisationId: string): Promise<FBR<MasterVehicle[]>> => {
  return apiGet<FBR<MasterVehicle[]>>(ENDPOINTS.find_cache_simple(organisationId));
};

export const getVehicleParentCache = async (organisationId: string): Promise<FBR<MasterVehicle[]>> => {
  return apiGet<FBR<MasterVehicle[]>>(ENDPOINTS.find_cache_parent(organisationId));
};

export const getVehicleSimpleDropdownCustom = async (organisationId: string): Promise<FBR<MasterVehicleDropdown[]>> => {
  return apiGet<FBR<MasterVehicleDropdown[]>>(ENDPOINTS.find_cache_dropdown(organisationId));
};

export const getVehicleSimpleDropdownCacheLiveData = async (organisationId: string): Promise<FBR<MasterVehicleDropdown[]>> => {
  return apiGet<FBR<MasterVehicleDropdown[]>>(ENDPOINTS.find_cache_dropdown_live_data(organisationId));
};

export const getVehicleSimpleDropdownMultipleOrganiations = async (payload: VehicleCaheMultiOrganisationQueryDTO,): Promise<FBR<MasterVehicleMultiOrgDropdown[]>> => {
  return apiPost<FBR<MasterVehicleMultiOrgDropdown[]>, VehicleCaheMultiOrganisationQueryDTO>(ENDPOINTS.find_cache_vehicles_data_multiple_organisations, payload,);
};
