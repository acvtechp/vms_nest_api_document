import { apiPost } from "src/core/apiCall";
import { FBR, SBR } from "src/core/BaseResponse";
import { stringMandatory, numberArrayOptional, enumOptional, stringArrayMandatory, numberOptional, dateTimeMandatory, numberArrayMandatory, enumMandatory, dateTimeOptional, stringArrayOptional } from "src/zod_utils/zod_utils";
import z from "zod";

const URL = "dashcam";

const ENDPOINTS = {
  device_status: `${URL}/device_status`,
  live_links: `${URL}/live_links`,
  session_close: `${URL}/session_close`,
  monthly_calendar: `${URL}/monthly_calendar`,
  records: `${URL}/records`,
  playback_links: `${URL}/playback_links`,
  playback_control: `${URL}/playback_control`,
  events: `${URL}/events`,
  event_evidence: `${URL}/event_evidence`,
  event_evidence_request: `${URL}/event_evidence_request`,
  clip_create: `${URL}/clip_create`,
  clip_list: `${URL}/clip_list`,
};

// Enums
export enum StreamaxStreamType {
  MAIN_STREAM = 'MAIN_STREAM',
  SUB_STREAM = 'SUB_STREAM',
}

export enum StreamaxProtocol {
  FLV = 'FLV',
  HLS = 'HLS',
}

export enum StreamaxStorageType {
  MAIN_STORAGE = 'MAIN_STORAGE',
  SUB_STORAGE = 'SUB_STORAGE',
}

export enum PlaybackAction {
  Pause = 'Pause',
  Resume = 'Resume',
  Seek = 'Seek',
}

// Models
export interface DashcamChannel {
  channel: number;
  name: string; // e.g. "CH1 · ADAS"
  type?: string; // Streamax channel type(s), e.g. ADAS, DSC
  enabled: boolean;
}

export interface DashcamDeviceStatus {
  configured: boolean;
  vehicle_id?: string;
  vehicle_number?: string;
  unique_id?: string;
  online_state?: "ONLINE" | "OFFLINE";
  dormant_state?: "AWAKE" | "DORMANT" | "UNKNOWN";
  device_type?: string;
  channels?: DashcamChannel[];
}

export interface DashcamLiveLink {
  channel: number;
  session: string;
  url: string;
}

export interface DashcamCalendarDay {
  date: string; // YYYY-MM-DD
  file_types: string[]; // COMMON | ALARM
}

export interface DashcamRecord {
  channel: number;
  start_date_time: string;
  end_date_time: string;
  storage_type: string;
  stream_type: string;
  file_type: string;
}

export interface DashcamPlaybackLinks {
  play_session: string;
  media_urls: { channel: number; session: string; url: string }[];
}

// DTOs
export const DashcamVehicleSchema = z.object({
  dashcam_device_identifier: stringMandatory('Vehicle'), // Single-Selection -> MasterVehicle
});
export type DashcamVehicleDTO = z.infer<typeof DashcamVehicleSchema>;

// Live
export const DashcamLiveLinksSchema = DashcamVehicleSchema.extend({
  channels: numberArrayOptional('Channels', 0, 16), // empty = all channels
  stream_type: enumOptional(
    'Stream Type',
    StreamaxStreamType,
    StreamaxStreamType.SUB_STREAM,
  ),
  protocol: enumOptional('Protocol', StreamaxProtocol, StreamaxProtocol.FLV),
});
export type DashcamLiveLinksDTO = z.infer<typeof DashcamLiveLinksSchema>;

export const DashcamSessionCloseSchema = DashcamVehicleSchema.extend({
  sessions: stringArrayMandatory('Sessions', 1, 32),
});
export type DashcamSessionCloseDTO = z.infer<typeof DashcamSessionCloseSchema>;

// History
export const DashcamCalendarSchema = DashcamVehicleSchema.extend({
  month: stringMandatory('Month', 7, 7).refine(
    (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v),
    'Month must be in YYYY-MM format.',
  ),
  time_zone_offset_minutes: numberOptional('Time Zone Offset', -720, 720, 330),
});
export type DashcamCalendarDTO = z.infer<typeof DashcamCalendarSchema>;

export const DashcamRecordsSchema = DashcamVehicleSchema.extend({
  start_date_time: dateTimeMandatory('Start Date Time'),
  end_date_time: dateTimeMandatory('End Date Time'),
  channels: numberArrayOptional('Channels', 0, 16), // empty = all channels
});
export type DashcamRecordsDTO = z.infer<typeof DashcamRecordsSchema>;

export const DashcamPlaybackLinksSchema = DashcamVehicleSchema.extend({
  channels: numberArrayMandatory('Channels', 1, 16),
  start_date_time: dateTimeMandatory('Start Date Time'),
  end_date_time: dateTimeMandatory('End Date Time'),
  storage_type: enumOptional(
    'Storage Type',
    StreamaxStorageType,
    StreamaxStorageType.MAIN_STORAGE,
  ),
  stream_type: enumOptional(
    'Stream Type',
    StreamaxStreamType,
    StreamaxStreamType.SUB_STREAM,
  ),
  protocol: enumOptional('Protocol', StreamaxProtocol, StreamaxProtocol.FLV),
});
export type DashcamPlaybackLinksDTO = z.infer<
  typeof DashcamPlaybackLinksSchema
>;

export const DashcamPlaybackControlSchema = DashcamVehicleSchema.extend({
  play_session: stringMandatory('Play Session', 1, 200),
  action: enumMandatory('Action', PlaybackAction, PlaybackAction.Pause),
  seek_date_time: dateTimeOptional('Seek Date Time'),
});
export type DashcamPlaybackControlDTO = z.infer<
  typeof DashcamPlaybackControlSchema
>;

// Events (Streamax alarms)
export const DashcamEventsSchema = z.object({
  vehicle_ids: stringArrayMandatory('Vehicles', 1, 50), // Multi-Selection -> MasterVehicle
  start_date_time: dateTimeMandatory('Start Date Time'),
  end_date_time: dateTimeMandatory('End Date Time'), // range <= 7 days
  categories: stringArrayOptional('Categories', 0, 6), // DashcamEventCategory; empty = all
  page: numberOptional('Page', 1, 100000, 1),
  page_size: numberOptional('Page Size', 1, 200, 100),
});
export type DashcamEventsDTO = z.infer<typeof DashcamEventsSchema>;

export const DashcamEventEvidenceSchema = DashcamVehicleSchema.extend({
  alarm_ids: stringArrayMandatory('Alarm IDs', 1, 50),
});
export type DashcamEventEvidenceDTO = z.infer<
  typeof DashcamEventEvidenceSchema
>;

export const DashcamEventEvidenceRequestSchema = DashcamVehicleSchema.extend({
  alarm_id: stringMandatory('Alarm ID', 1, 100),
  channels: numberArrayOptional('Channels', 0, 16), // empty = all channels
  before_seconds: numberOptional('Before Seconds', 0, 30, 10),
  after_seconds: numberOptional('After Seconds', 0, 30, 10),
});
export type DashcamEventEvidenceRequestDTO = z.infer<
  typeof DashcamEventEvidenceRequestSchema
>;

// Clips (download a time range from the device)
export const DashcamClipCreateSchema = DashcamVehicleSchema.extend({
  channels: numberArrayMandatory('Channels', 1, 16),
  start_date_time: dateTimeMandatory('Start Date Time'),
  end_date_time: dateTimeMandatory('End Date Time'), // <= 30 min main, 120 min sub
  stream_type: enumOptional(
    'Stream Type',
    StreamaxStreamType,
    StreamaxStreamType.SUB_STREAM,
  ),
});
export type DashcamClipCreateDTO = z.infer<typeof DashcamClipCreateSchema>;

// API calls
export const dashcam_device_status = async (data: DashcamVehicleDTO): Promise<FBR<DashcamDeviceStatus>> => {
  return apiPost<FBR<DashcamDeviceStatus>, DashcamVehicleDTO>(ENDPOINTS.device_status, data);
};

export const dashcam_live_links = async (data: DashcamLiveLinksDTO): Promise<FBR<DashcamLiveLink[]>> => {
  return apiPost<FBR<DashcamLiveLink[]>, DashcamLiveLinksDTO>(ENDPOINTS.live_links, data);
};

export const dashcam_session_close = async (data: DashcamSessionCloseDTO): Promise<SBR> => {
  return apiPost<SBR, DashcamSessionCloseDTO>(ENDPOINTS.session_close, data);
};

export const dashcam_monthly_calendar = async (data: DashcamCalendarDTO): Promise<FBR<DashcamCalendarDay[]>> => {
  return apiPost<FBR<DashcamCalendarDay[]>, DashcamCalendarDTO>(ENDPOINTS.monthly_calendar, data);
};

export const dashcam_records = async (data: DashcamRecordsDTO): Promise<FBR<DashcamRecord[]>> => {
  return apiPost<FBR<DashcamRecord[]>, DashcamRecordsDTO>(ENDPOINTS.records, data);
};

export const dashcam_playback_links = async (data: DashcamPlaybackLinksDTO): Promise<FBR<DashcamPlaybackLinks>> => {
  return apiPost<FBR<DashcamPlaybackLinks>, DashcamPlaybackLinksDTO>(ENDPOINTS.playback_links, data);
};

export const dashcam_playback_control = async (data: DashcamPlaybackControlDTO): Promise<SBR> => {
  return apiPost<SBR, DashcamPlaybackControlDTO>(ENDPOINTS.playback_control, data);
};

// ---------------------------------------------------------------------------
// Events (Streamax alarms) and clips
// ---------------------------------------------------------------------------

export enum DashcamEventCategory {
  DRIVER = "DRIVER",
  ROAD = "ROAD",
  DRIVING = "DRIVING",
  VEHICLE = "VEHICLE",
  GEOFENCE = "GEOFENCE",
  DEVICE = "DEVICE",
}

// NOTCONFIGURED | WAITING | DOWNLOADING | FAILURE | COMPLETED | DELETE
export type DashcamDownloadStatus = string;

export interface DashcamEvent {
  alarm_id: string;
  vehicle_id: string;
  vehicle_number: string;
  unique_id: string;
  alarm_type: number;
  alarm_type_name: string;
  category: DashcamEventCategory | string;
  start_date_time: string;
  end_date_time: string;
  latitude: number | null;
  longitude: number | null;
  speed: number | null;
  driver_name: string;
  process_status: string;
  process_result: string;
}

export interface DashcamEventsPage {
  list: DashcamEvent[];
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface DashcamEvidenceFile {
  channel: number;
  file_type: string; // VIDEO | PICTURE
  file_size: number;
  start_date_time: string;
  end_date_time: string;
  url: string; // valid ~1 hour
}

export interface DashcamEventEvidence {
  alarm_id: string;
  download_status: DashcamDownloadStatus;
  error: string;
  files: DashcamEvidenceFile[];
}

export interface DashcamClip {
  video_id: string;
  channels: number[];
  start_date_time: string;
  end_date_time: string;
  stream_type: string;
  created_at: string;
  download_status: DashcamDownloadStatus;
  download_percent: number; // 0..1
  error: string;
  files: DashcamEvidenceFile[];
}

export const dashcam_events = async (data: DashcamEventsDTO): Promise<FBR<DashcamEventsPage>> => {
  return apiPost<FBR<DashcamEventsPage>, DashcamEventsDTO>(ENDPOINTS.events, data);
};

export const dashcam_event_evidence = async (data: DashcamEventEvidenceDTO): Promise<FBR<DashcamEventEvidence[]>> => {
  return apiPost<FBR<DashcamEventEvidence[]>, DashcamEventEvidenceDTO>(ENDPOINTS.event_evidence, data);
};

export const dashcam_event_evidence_request = async (data: DashcamEventEvidenceRequestDTO): Promise<SBR> => {
  return apiPost<SBR, DashcamEventEvidenceRequestDTO>(ENDPOINTS.event_evidence_request, data);
};

export const dashcam_clip_create = async (data: DashcamClipCreateDTO): Promise<FBR<DashcamClip>> => {
  return apiPost<FBR<DashcamClip>, DashcamClipCreateDTO>(ENDPOINTS.clip_create, data);
};

export const dashcam_clip_list = async (data: DashcamVehicleDTO): Promise<FBR<DashcamClip[]>> => {
  return apiPost<FBR<DashcamClip[]>, DashcamVehicleDTO>(ENDPOINTS.clip_list, data);
};
