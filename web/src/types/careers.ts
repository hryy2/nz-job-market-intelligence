export type Occupation = {
  occupation_code: string;        // "T00048"
  title_en: string;
  title_mi: string;
  title_plural_en: string;
  alt_titles_en: string;          // comma separated
  description_en: string;
  kaupapa_en: string;
  detailed_work_activities_en: string;
  life_on_the_job_en: string;
  training_duration: string;      // "0-2 years" — a label, never a number
  entry_summary_en: string;
  entry_in_school_en: string;
  entry_you_need_en: string;
  entry_you_may_need_en: string;
  has_pay: 0 | 1;                 // 837 of 854 are 1
  pay_lower: number | '';
  pay_mid_lower: number | '';
  pay_mid_upper: number | '';
  pay_upper: number | '';
  registration_authority: string;
  registration_url: string;
  last_updated: string;
};

export type Activity = {
  occupation_code: string;
  seq: number;
  activity: string;
};

export type Crosswalk = {
  occupation_code: string;
  tahatu_title: string;
  anzsco_code: string;      // "1419", or "" when none applies
  anzsco_title: string;
  absent_code: string;      // real ANZSCO group when anzsco_code is "" and it is known
  major_group: string;      // one digit, from whichever of the two is set
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  reviewed: 'true' | 'false';
};

export type OccupationChange = {              // demand for one ANZSCO unit group
  period_start: string;
  quarter: string;   // "2026-06-01", "2026Q2"
  anzsco_code: string;
  annual_pct_change: number;
};

export type IndexPoint = {                    // demand for an industry / region / skill level
  period_start: string;
  quarter: string;
  scope: string;        // "National" or a region name
  scope_code: string;
  dim_type: 'region' | 'industry' | 'occupation_group' | 'skill_level' | 'composite';
  dim_value: string;    // "IT", "Hospitality", "Highly-Skilled" ...
  index_value: number;
  yoy_pct: number | null;
};

export type DatasetMeta = {
  data_to_label: string;         // e.g. "Data to Apr–Jun 2026"
  latest_quarter: string;        // e.g. "2026Q2"
  latest_period_start: string;   // e.g. "2026-06-01"
  total_occupations_nz: number;  // 854
  occupations_with_pay: number;  // 837
  index_base_quarter: string;    // "2010Q4"
  sources: {
    demand: string;
    careers: string;
  };
};

export type OccupationFieldMapping = {
  occupation_code: string;
  industry: string;              // Maps an occupation to an IndexPoint industry dim_value when fallback applies
  field_label: string;           // Curatorial browse field label
};

export type DemandResolution =
  | {
      state: 'own';
      anzsco_code: string;
      anzsco_title: string;
      series: OccupationChange[];
      latest: OccupationChange;
    }
  | {
      state: 'industry_fallback';
      suppressed_anzsco_code: string;
      suppressed_anzsco_title: string;
      industry: string;
      priorOwnSeries?: OccupationChange[];
      series: IndexPoint[];
      latest: IndexPoint;
    }
  | {
      state: 'major_group';
      absent_code: string;
      major_group: string;
      major_group_label: string;
      series: IndexPoint[];
      latest: IndexPoint;
    }
  | {
      state: 'no_data';
      reason: string;
    };

export type CorrectionSuggestion = {
  id: string;
  occupation_code: string;
  suggested_anzsco: string;
  note: string;
  submitted_at: string;
};
