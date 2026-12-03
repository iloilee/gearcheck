export type Locale = 'vi' | 'en';
export type Theme = 'dark' | 'light';

export interface BilingualText {
  vi: string;
  en: string;
}

export interface BilingualText {
  vi: string;
  en: string;
}

export type TestStatus = 'passed' | 'warning' | 'not_tested' | 'not_supported';
export type MeasurementSource = 'automated' | 'manual';

export type DeviceModule = 'display' | 'keyboard' | 'mouse';

export interface TestResultItem {
  id: string;
  label: string;
  status: TestStatus;
  source: MeasurementSource;
  detail?: string;
}

export interface ModuleReportSection {
  module: DeviceModule;
  status: TestStatus;
  items: TestResultItem[];
  anomalies: string[];
}

export interface FullTestReport {
  id: string;
  createdAt: string;
  deviceName: string;
  notes: string;
  userAgent: string;
  sections: ModuleReportSection[];
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  module: DeviceModule | 'full';
  deviceName: string;
  summary: string;
  status: TestStatus;
}
