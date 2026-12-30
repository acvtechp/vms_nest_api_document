// Axios
import { apiPost } from '../../../../core/apiCall';
import { FBR } from '../../../../core/BaseResponse';

// Zod
import { z } from 'zod';
import { numberOptional, single_select_mandatory } from '../../../../zod_utils/zod_utils';

// Enums
import { BusLeg } from '../../../../core/Enums';

const URL = 'bus/educational/transport_management/bus_dashboard';

const ENDPOINTS = {
  // BusDashboard APIs
  live: `${URL}/live`,
  summary: `${URL}/summary`,
  trend: `${URL}/trend`,
};

// BusDashboardRuns Interface (daily + special)
export interface BusDashboardRuns {
  total: number;
  daily: number;
  special: number;

  planned: number;
  in_progress: number;
  delayed: number; // Part of in_progress
  completed: number;
  cancelled: number;
  completed_percentage: number;

  first_start_date_time: string | null; // UTC
  first_start_time_f: string; // 08:00 AM, empty when there is no run
  last_end_date_time: string | null; // UTC
  last_end_time_f: string;
}

// BusDashboardStudents Interface (daily + special, students of cancelled runs are not counted)
export interface BusDashboardStudents {
  total: number;
  expected: number; // Total without planned absent
  done: number; // Pickup -> boarded, Drop -> handovered
  done_percentage: number;

  planned: number;
  planned_absent: number;
  unplanned_absent: number;
  boarded: number;
  handovered: number;
}

// BusDashboardLeg Interface
export interface BusDashboardLeg {
  schedule_type: BusLeg;
  runs: BusDashboardRuns;
  students: BusDashboardStudents;
}

// BusDashboardAlert Interface
export type BusDashboardAlertType =
  | 'StudentsNotMarked' // Run completed, driver did not mark the student
  | 'RunsDelayed'
  | 'RunsLateToStart'
  | 'UnplannedAbsent'
  | 'RunsCancelled';

export interface BusDashboardAlertRun {
  run_id: string;
  run_type: 'Daily' | 'Special';
  schedule_name: string;
  service_number: string;
  running_delay_seconds: number;
  start_planned_date_time: string | null; // UTC
  start_planned_time_f: string; // 08:00 AM
}

export interface BusDashboardAlert {
  type: BusDashboardAlertType;
  severity: 'High' | 'Medium';
  schedule_type: BusLeg;

  count: number; // Students or runs, based on type
  runs_count: number;

  // Runs of this alert, to filter the runs pages
  daily_schedule_day_run_ids: string[];
  special_schedule_day_run_ids: string[];

  // The run to show in the alert text (longest delay, earliest start, most students)
  top_run: BusDashboardAlertRun;
}

// BusDashboardLive Interface
export interface BusDashboardLive {
  date: string; // YYYY-MM-DD
  pickup: BusDashboardLeg;
  drop: BusDashboardLeg;
  alerts: BusDashboardAlert[]; // Most serious first
}

// BusDashboardSummary Interface
export interface BusDashboardLeaveCount {
  total: number;
  full_day: number;
  pickup_only: number;
  drop_only: number;
}

export interface BusDashboardScheduleCount {
  total: number;
  without_driver: number;
  over_capacity: number;
  ending_soon: number; // Within 7 days
}

export interface BusDashboardSummary {
  date: string; // YYYY-MM-DD

  requests: {
    leave_today: BusDashboardLeaveCount;
    leave_tomorrow: BusDashboardLeaveCount;
    route_changes_pending: {
      total: number;
      permanent: number;
      temporary: number;
      oldest_days: number;
    };
  };

  counts: {
    students: {
      total: number;
      using_transport: number;
      without_schedule: number;
    };
    drivers: {
      total: number;
      drivers: number;
      helpers: number;
    };
    users: { total: number };
    bus_stops: {
      total: number;
      not_on_route: number;
    };
    bus_routes: {
      total: number;
      without_pickup_plan: number;
      without_return_plan: number;
    };
    bus_daily_schedules: BusDashboardScheduleCount;
    bus_special_schedules: BusDashboardScheduleCount;
    bus_daily_runs: { today: number };
    bus_special_runs: { today: number };
  };
}

// BusDashboardTrend Interface
export interface BusDashboardTrendLeg {
  completed: number;
  on_time: number;
  on_time_percentage: number | null; // null when there was no completed run
}

export interface BusDashboardTrend {
  date: string; // YYYY-MM-DD
  date_f: string; // Tue 29
  pickup: BusDashboardTrendLeg;
  drop: BusDashboardTrendLeg;
}

// BusDashboard Query Schema
export const BusDashboardQuerySchema = z.object({
  organisation_id: single_select_mandatory('UserOrganisation'), // Single-Selection -> UserOrganisation
  institution_branch_id: single_select_mandatory('InstitutionBranch'), // Single-Selection -> InstitutionBranch
  time_zone_id: single_select_mandatory('MasterMainTimeZone'), // Single-Selection -> MasterMainTimeZone, decides what "today" is
});
export type BusDashboardQueryDTO = z.infer<typeof BusDashboardQuerySchema>;

// BusDashboard Trend Query Schema
export const BusDashboardTrendQuerySchema = BusDashboardQuerySchema.extend({
  days_count: numberOptional('Days Count', 1, 31, 6), // Last days with completed runs, today is not included
});
export type BusDashboardTrendQueryDTO = z.infer<typeof BusDashboardTrendQuerySchema>;

// BusDashboard APIs
// Today's runs, students and alerts (daily + special)
export const findBusDashboardLive = async (data: BusDashboardQueryDTO): Promise<FBR<BusDashboardLive>> => {
  return apiPost<FBR<BusDashboardLive>, BusDashboardQueryDTO>(ENDPOINTS.live, data);
};

// Requests and counts of the manage cards
export const findBusDashboardSummary = async (data: BusDashboardQueryDTO): Promise<FBR<BusDashboardSummary>> => {
  return apiPost<FBR<BusDashboardSummary>, BusDashboardQueryDTO>(ENDPOINTS.summary, data);
};

// Runs on time (%) of the last days
export const findBusDashboardTrend = async (data: BusDashboardTrendQueryDTO): Promise<FBR<BusDashboardTrend[]>> => {
  return apiPost<FBR<BusDashboardTrend[]>, BusDashboardTrendQueryDTO>(ENDPOINTS.trend, data);
};
