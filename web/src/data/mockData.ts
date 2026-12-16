import type {
  Activity,
  Crosswalk,
  DatasetMeta,
  IndexPoint,
  Occupation,
  OccupationChange,
  OccupationFieldMapping,
} from '../types/careers';

export const DATASET_META: DatasetMeta = {
  data_to_label: 'Data to Apr–Jun 2026',
  latest_quarter: '2026Q2',
  latest_period_start: '2026-06-01',
  total_occupations_nz: 854,
  occupations_with_pay: 837,
  index_base_quarter: '2010Q4',
  sources: {
    demand: 'Jobs Online, Ministry of Business, Innovation and Employment.',
    careers:
      'Tahatū Career Navigator, Tertiary Education Commission, used under CC BY 4.0 and modified in part by this site. TEC has not approved, endorsed or tested these modifications.',
  },
};

export const REAL_OCCUPATION_CODES = new Set<string>(['T00048']);

export function isSampleOccupation(occupationCode: string): boolean {
  return !REAL_OCCUPATION_CODES.has(occupationCode);
}

export const MAJOR_GROUP_LABELS: Record<string, string> = {
  '1': 'Managers (ANZSCO Major Group 1)',
  '2': 'Professionals (ANZSCO Major Group 2)',
  '3': 'Technicians and Trades Workers (ANZSCO Major Group 3)',
  '4': 'Community and Personal Service Workers (ANZSCO Major Group 4)',
  '5': 'Clerical and Administrative Workers (ANZSCO Major Group 5)',
  '6': 'Sales Workers (ANZSCO Major Group 6)',
  '7': 'Machinery Operators and Drivers (ANZSCO Major Group 7)',
  '8': 'Labourers (ANZSCO Major Group 8)',
};

export const OCCUPATIONS: Occupation[] = [
  // REAL SEED RECORD (only Accommodation manager carries verified figures)
  {
    occupation_code: 'T00048',
    title_en: 'Accommodation manager',
    title_mi: 'Kaiwhakahaere nohonga',
    title_plural_en: 'Accommodation managers',
    alt_titles_en: 'Hotel manager, Motel manager',
    description_en:
      'Accommodation managers plan, organise, and oversee the daily operations of hotels, motels, lodges, holiday parks, and serviced apartments.',
    kaupapa_en:
      'Manaakitanga sits at the heart of hosting visitors well — ensuring guests are welcomed safely, staff are supported across shifts, and local hospitality operations run smoothly.',
    detailed_work_activities_en:
      'manage accommodation bookings; supervise reception, room service and housekeeping activities; supervise bars and restaurants; enforce alcohol and gaming laws; plan events for bars and restaurants',
    life_on_the_job_en:
      'Work takes place on site across front-of-house desks, back-of-house offices, dining areas, and guest facilities. Hours commonly cover early mornings, evenings, weekends, and peak seasonal travel periods.',
    training_duration: '0-2 years',
    entry_summary_en: 'to load (from dim_tahatu_occupation.csv)',
    entry_in_school_en: 'to load (from dim_tahatu_occupation.csv)',
    entry_you_need_en: 'to load (from dim_tahatu_occupation.csv)',
    entry_you_may_need_en: 'to load (from dim_tahatu_occupation.csv)',
    has_pay: 1,
    pay_lower: 50000,
    pay_mid_lower: 62000,
    pay_mid_upper: 95000,
    pay_upper: 144000,
    registration_authority: '',
    registration_url: '',
    last_updated: '2026-06-01',
  },

  // 11 PLACEHOLDER / SAMPLE RECORDS (pay & training honestly marked 'to load', never invented)
  {
    occupation_code: 'T00412',
    title_en: 'Software developer',
    title_mi: 'Kaiwhakawhanake pūmanawa',
    title_plural_en: 'Software developers',
    alt_titles_en: 'Software engineer, Application developer',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'analyse user requirements; write and test software code; review code with team members; fix defects and performance issues',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00189',
    title_en: 'Carpenter',
    title_mi: 'Kāmura',
    title_plural_en: 'Carpenters',
    alt_titles_en: 'Builder, Joiner',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'read architectural plans and building specifications; measure, cut, and assemble timber framing; install roofing, cladding, doors, and windows; check structural levels',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00084',
    title_en: 'Chef',
    title_mi: 'Ringawera matua',
    title_plural_en: 'Chefs',
    alt_titles_en: 'Head chef, Sous chef',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'plan menus and calculate dish costs; prepare ingredients and cook meals to order; supervise kitchen staff; monitor food hygiene and stock rotation',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00231',
    title_en: 'Cybersecurity analyst',
    title_mi: 'Kaitātari haumaru ipurangi',
    title_plural_en: 'Cybersecurity analysts',
    alt_titles_en: 'Information security analyst, Security specialist',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'monitor network logs for suspicious activity; investigate security incidents; run vulnerability assessments; review system access controls',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00315',
    title_en: 'Accountant',
    title_mi: 'Kaikaute',
    title_plural_en: 'Accountants',
    alt_titles_en: 'Chartered accountant, Management accountant',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'prepare financial statements and budgets; audit accounts and tax returns; advise organisations on financial compliance',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00105',
    title_en: 'Café or restaurant manager',
    title_mi: 'Kaiwhakahaere wharekai',
    title_plural_en: 'Café or restaurant managers',
    alt_titles_en: 'Restaurant manager, Café manager',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'roster and train front-of-house staff; manage table bookings and guest service; supervise bars and dining rooms; enforce alcohol licensing and food safety laws',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00504',
    title_en: 'Data analyst',
    title_mi: 'Kaitātari raraunga',
    title_plural_en: 'Data analysts',
    alt_titles_en: 'Business intelligence analyst, Insights analyst',
    description_en:
      'Sample placeholder record. Demonstrates ANZSCO absent_code major-group fallback while full Tahatū text and pay figures await loading.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'extract and clean datasets using SQL; audit data quality; analyse trends over time; build charts and recurring reports',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00618',
    title_en: 'Architectural technician',
    title_mi: 'Kaimahi hoahoa whare',
    title_plural_en: 'Architectural technicians',
    alt_titles_en: 'CAD technician, Architectural draughtsperson',
    description_en:
      'Sample placeholder record. Demonstrates ANZSCO absent_code major-group fallback while full Tahatū text and pay figures await loading.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'produce CAD and BIM construction drawings; check designs against the Building Code; prepare building consent packages',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00742',
    title_en: 'Animator',
    title_mi: 'Kaiwhakakorikori',
    title_plural_en: 'Animators',
    alt_titles_en: '3D animator, Motion designer',
    description_en:
      'Sample placeholder record. Demonstrates an occupation not covered by Jobs Online statistics while full Tahatū text and pay figures await loading.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'create storyboards and character rigs; animate scenes and sequences; collaborate with directors and designers',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00801',
    title_en: 'Marae coordinator',
    title_mi: 'Kairuruku marae',
    title_plural_en: 'Marae coordinators',
    alt_titles_en: 'Marae administrator, Kaitiaki marae',
    description_en:
      'Sample placeholder record. Demonstrates an occupation not covered by Jobs Online statistics while full Tahatū text and pay figures await loading.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'manage marae bookings and pōwhiri schedules; coordinate catering and kitchen readiness; supervise cleaning and wharepuni preparation; plan community events',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
  {
    occupation_code: 'T00277',
    title_en: 'Architect',
    title_mi: 'Kaihoahoa whare',
    title_plural_en: 'Architects',
    alt_titles_en: 'Registered architect, Project architect',
    description_en:
      'Sample placeholder record. Full Tahatū description, entry pathways, and four-point pay figures fill in once dim_tahatu_occupation.csv is loaded.',
    kaupapa_en: 'to load',
    detailed_work_activities_en:
      'prepare architectural concept designs; consult with clients and engineers; inspect construction sites for design compliance',
    life_on_the_job_en: 'to load',
    training_duration: 'to load',
    entry_summary_en: 'to load',
    entry_in_school_en: 'to load',
    entry_you_need_en: 'to load',
    entry_you_may_need_en: 'to load',
    has_pay: 0,
    pay_lower: '',
    pay_mid_lower: '',
    pay_mid_upper: '',
    pay_upper: '',
    registration_authority: '',
    registration_url: '',
    last_updated: 'to load',
  },
];

export const ACTIVITIES: Activity[] = [
  // T00048 Accommodation manager (exact real seed)
  { occupation_code: 'T00048', seq: 1, activity: 'manage accommodation bookings' },
  { occupation_code: 'T00048', seq: 2, activity: 'supervise reception, room service and housekeeping activities' },
  { occupation_code: 'T00048', seq: 3, activity: 'supervise bars and restaurants' },
  { occupation_code: 'T00048', seq: 4, activity: 'enforce alcohol and gaming laws' },
  { occupation_code: 'T00048', seq: 5, activity: 'plan events for bars and restaurants' },

  // Sample activities for remaining occupations (so Match my skills can compare overlaps)
  { occupation_code: 'T00412', seq: 1, activity: 'analyse user and system requirements' },
  { occupation_code: 'T00412', seq: 2, activity: 'write, test, and maintain software code' },
  { occupation_code: 'T00412', seq: 3, activity: 'review code and technical designs with team members' },
  { occupation_code: 'T00412', seq: 4, activity: 'diagnose software defects and performance bottlenecks' },
  { occupation_code: 'T00412', seq: 5, activity: 'deploy and monitor live systems' },

  { occupation_code: 'T00189', seq: 1, activity: 'read architectural plans and building specifications' },
  { occupation_code: 'T00189', seq: 2, activity: 'measure, cut, and assemble timber framing' },
  { occupation_code: 'T00189', seq: 3, activity: 'install roofing, cladding, doors, and windows' },
  { occupation_code: 'T00189', seq: 4, activity: 'check building levels and code compliance' },
  { occupation_code: 'T00189', seq: 5, activity: 'maintain site safety and train apprentice carpenters' },

  { occupation_code: 'T00084', seq: 1, activity: 'plan menus and calculate dish costs' },
  { occupation_code: 'T00084', seq: 2, activity: 'prepare fresh ingredients and cook meals to order' },
  { occupation_code: 'T00084', seq: 3, activity: 'supervise kitchen staff and train new starters' },
  { occupation_code: 'T00084', seq: 4, activity: 'monitor food safety logs and hygiene' },
  { occupation_code: 'T00084', seq: 5, activity: 'plan catering for events and functions' },

  { occupation_code: 'T00231', seq: 1, activity: 'monitor network logs for suspicious activity' },
  { occupation_code: 'T00231', seq: 2, activity: 'investigate security incidents and contain breaches' },
  { occupation_code: 'T00231', seq: 3, activity: 'run vulnerability assessments and review access controls' },
  { occupation_code: 'T00231', seq: 4, activity: 'brief technical teams on security risks' },

  { occupation_code: 'T00315', seq: 1, activity: 'prepare financial budgets and cost spreadsheets' },
  { occupation_code: 'T00315', seq: 2, activity: 'reconcile accounts and tax compliance records' },
  { occupation_code: 'T00315', seq: 3, activity: 'audit financial statements and variance reports' },
  { occupation_code: 'T00315', seq: 4, activity: 'advise managers on budgets and cashflow' },

  { occupation_code: 'T00105', seq: 1, activity: 'roster and schedule front-of-house staff' },
  { occupation_code: 'T00105', seq: 2, activity: 'manage table bookings and handle customer complaints' },
  { occupation_code: 'T00105', seq: 3, activity: 'supervise bars, coffee service, and dining rooms' },
  { occupation_code: 'T00105', seq: 4, activity: 'train new starters and enforce alcohol licensing laws' },
  { occupation_code: 'T00105', seq: 5, activity: 'plan private dining and hospitality events' },

  { occupation_code: 'T00504', seq: 1, activity: 'extract and clean datasets using SQL' },
  { occupation_code: 'T00504', seq: 2, activity: 'audit data quality and document definitions' },
  { occupation_code: 'T00504', seq: 3, activity: 'analyse trends and patterns over time' },
  { occupation_code: 'T00504', seq: 4, activity: 'build clear charts and recurring cost or performance reports' },

  { occupation_code: 'T00618', seq: 1, activity: 'produce detailed CAD and BIM construction drawings' },
  { occupation_code: 'T00618', seq: 2, activity: 'check designs against the New Zealand Building Code' },
  { occupation_code: 'T00618', seq: 3, activity: 'prepare building consent documentation' },
  { occupation_code: 'T00618', seq: 4, activity: 'coordinate structural and services drawings' },

  { occupation_code: 'T00742', seq: 1, activity: 'create storyboards and visual concepts' },
  { occupation_code: 'T00742', seq: 2, activity: 'animate digital characters and sequences' },
  { occupation_code: 'T00742', seq: 3, activity: 'review visual timing with directors and editors' },

  { occupation_code: 'T00801', seq: 1, activity: 'manage marae bookings and pōwhiri schedules' },
  { occupation_code: 'T00801', seq: 2, activity: 'coordinate catering and dining room readiness' },
  { occupation_code: 'T00801', seq: 3, activity: 'supervise cleaning and wharepuni housekeeping' },
  { occupation_code: 'T00801', seq: 4, activity: 'plan community events and wānanga' },

  { occupation_code: 'T00277', seq: 1, activity: 'prepare architectural designs and site plans' },
  { occupation_code: 'T00277', seq: 2, activity: 'consult clients and coordinate engineering specifications' },
  { occupation_code: 'T00277', seq: 3, activity: 'inspect building sites for design compliance' },
];

export const CROSSWALKS: Crosswalk[] = [
  {
    occupation_code: 'T00048',
    tahatu_title: 'Accommodation manager',
    anzsco_code: '1419',
    anzsco_title: 'Other Accommodation and Hospitality Managers',
    absent_code: '',
    major_group: '1',
    confidence: 'high',
    reason:
      'Mapped to ANZSCO 1419 (Other Accommodation and Hospitality Managers). Unit series carried too few ads to publish after June 2023, so demand falls back to Hospitality.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00412',
    tahatu_title: 'Software developer',
    anzsco_code: '2613',
    anzsco_title: 'Software and Applications Programmers',
    absent_code: '',
    major_group: '2',
    confidence: 'high',
    reason: 'Sample crosswalk: unit-level series to load; falls back to IT industry index.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00189',
    tahatu_title: 'Carpenter',
    anzsco_code: '3312',
    anzsco_title: 'Carpenters and Joiners',
    absent_code: '',
    major_group: '3',
    confidence: 'high',
    reason: 'Sample crosswalk showing own-series demand state; real ANZSCO series to load.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00084',
    tahatu_title: 'Chef',
    anzsco_code: '3513',
    anzsco_title: 'Chefs',
    absent_code: '',
    major_group: '3',
    confidence: 'high',
    reason: 'Sample crosswalk: unit series suppressed in sample; falls back to Hospitality.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00231',
    tahatu_title: 'Cybersecurity analyst',
    anzsco_code: '2621',
    anzsco_title: 'Database and Systems Administrators, and ICT Security Specialists',
    absent_code: '',
    major_group: '2',
    confidence: 'medium',
    reason: 'Sample crosswalk: ANZSCO 2621 suppressed this quarter; falls back to IT industry.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00315',
    tahatu_title: 'Accountant',
    anzsco_code: '2211',
    anzsco_title: 'Accountants',
    absent_code: '',
    major_group: '2',
    confidence: 'high',
    reason: 'Sample crosswalk: unit series to load; falls back to Business services.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00105',
    tahatu_title: 'Café or restaurant manager',
    anzsco_code: '1411',
    anzsco_title: 'Cafe and Restaurant Managers',
    absent_code: '',
    major_group: '1',
    confidence: 'high',
    reason: 'Sample crosswalk: unit series suppressed; falls back to Hospitality.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00504',
    tahatu_title: 'Data analyst',
    anzsco_code: '',
    anzsco_title: '',
    absent_code: '2241',
    major_group: '2',
    confidence: 'low',
    reason:
      'No single ANZSCO unit code applies (closest reference group: 2241). Shows ANZSCO Major Group 2 trend.',
    reviewed: 'false',
  },
  {
    occupation_code: 'T00618',
    tahatu_title: 'Architectural technician',
    anzsco_code: '',
    anzsco_title: '',
    absent_code: '3121',
    major_group: '3',
    confidence: 'medium',
    reason:
      'ANZSCO 3121 spans three Tahatū profiles and is not published at unit level here. Shows ANZSCO Major Group 3 trend.',
    reviewed: 'true',
  },
  {
    occupation_code: 'T00742',
    tahatu_title: 'Animator',
    anzsco_code: '',
    anzsco_title: '',
    absent_code: '',
    major_group: '',
    confidence: 'low',
    reason:
      'No ANZSCO unit match applies in Jobs Online; employment demand statistics do not publish a series for this occupation.',
    reviewed: 'false',
  },
  {
    occupation_code: 'T00801',
    tahatu_title: 'Marae coordinator',
    anzsco_code: '',
    anzsco_title: '',
    absent_code: '',
    major_group: '',
    confidence: 'low',
    reason:
      'No ANZSCO classification covers marae coordination; vacancies are largely community- and iwi-advertised outside commercial job boards.',
    reviewed: 'false',
  },
  {
    occupation_code: 'T00277',
    tahatu_title: 'Architect',
    anzsco_code: '2321',
    anzsco_title: 'Architects and Landscape Architects',
    absent_code: '',
    major_group: '2',
    confidence: 'high',
    reason: 'Sample crosswalk: unit series to load; falls back to Construction.',
    reviewed: 'true',
  },
];

export const OCCUPATION_FIELD_MAP: OccupationFieldMapping[] = [
  { occupation_code: 'T00048', industry: 'Hospitality', field_label: 'Sales, hospitality and tourism' },
  { occupation_code: 'T00412', industry: 'IT', field_label: 'Business and IT' },
  { occupation_code: 'T00189', industry: 'Construction', field_label: 'Construction and infrastructure' },
  { occupation_code: 'T00084', industry: 'Hospitality', field_label: 'Sales, hospitality and tourism' },
  { occupation_code: 'T00231', industry: 'IT', field_label: 'Business and IT' },
  { occupation_code: 'T00315', industry: 'Business services', field_label: 'Business and IT' },
  { occupation_code: 'T00105', industry: 'Hospitality', field_label: 'Sales, hospitality and tourism' },
  { occupation_code: 'T00504', industry: 'IT', field_label: 'Business and IT' },
  { occupation_code: 'T00618', industry: 'Construction', field_label: 'Construction and infrastructure' },
  { occupation_code: 'T00742', industry: 'Arts', field_label: 'Arts, media and design' },
  { occupation_code: 'T00801', industry: 'Community', field_label: 'Community and education' },
  { occupation_code: 'T00277', industry: 'Construction', field_label: 'Construction and infrastructure' },
];

const QUARTERS_14: Array<{ period_start: string; quarter: string }> = [
  { period_start: '2023-03-01', quarter: '2023Q1' },
  { period_start: '2023-06-01', quarter: '2023Q2' },
  { period_start: '2023-09-01', quarter: '2023Q3' },
  { period_start: '2023-12-01', quarter: '2023Q4' },
  { period_start: '2024-03-01', quarter: '2024Q1' },
  { period_start: '2024-06-01', quarter: '2024Q2' },
  { period_start: '2024-09-01', quarter: '2024Q3' },
  { period_start: '2024-12-01', quarter: '2024Q4' },
  { period_start: '2025-03-01', quarter: '2025Q1' },
  { period_start: '2025-06-01', quarter: '2025Q2' },
  { period_start: '2025-09-01', quarter: '2025Q3' },
  { period_start: '2025-12-01', quarter: '2025Q4' },
  { period_start: '2026-03-01', quarter: '2026Q1' },
  { period_start: '2026-06-01', quarter: '2026Q2' },
];

export const OCCUPATION_CHANGES: OccupationChange[] = [
  // ANZSCO 1419 (Accommodation Managers): published to Jun 2023, then suppressed due to too few ads
  { period_start: '2023-03-01', quarter: '2023Q1', anzsco_code: '1419', annual_pct_change: -30.5 },
  { period_start: '2023-06-01', quarter: '2023Q2', anzsco_code: '1419', annual_pct_change: -20.6 },

  // ANZSCO 3312 (Carpenters - sample own series demonstrating State 1)
  ...QUARTERS_14.map((q, idx) => ({
    period_start: q.period_start,
    quarter: q.quarter,
    anzsco_code: '3312',
    annual_pct_change: [
      12.4, 2.1, -9.8, -14.2, -16.5, -13.1, -8.4, -4.0, 0.8, 4.2, 7.6, 10.1, 12.2, 13.9,
    ][idx],
  })),
];

function buildIndustrySeries14(
  dim_value: string,
  indexValues: number[],
  yoyValues: number[]
): IndexPoint[] {
  return QUARTERS_14.map((q, idx) => ({
    period_start: q.period_start,
    quarter: q.quarter,
    scope: 'National',
    scope_code: 'NZ',
    dim_type: 'industry',
    dim_value,
    index_value: indexValues[idx],
    yoy_pct: yoyValues[idx],
  }));
}

export const INDEX_POINTS: IndexPoint[] = [
  // Hospitality (exact series matching reference chart trough -45.2% in Sep 2023 and -8.6% in Jun 2026)
  ...buildIndustrySeries14(
    'Hospitality',
    [168, 129, 108, 114, 119, 117, 124, 129, 127, 134, 144, 140, 142, 135],
    [23.5, -37.5, -45.2, -38.3, -32.4, -35.3, -23.7, -17.7, -19.9, -8.8, 6.8, -0.3, 2.0, -8.6]
  ),
  // IT
  ...buildIndustrySeries14(
    'IT',
    [190, 165, 145, 132, 124, 120, 121, 123, 125, 128, 131, 134, 136, 138],
    [-12.0, -22.4, -28.7, -24.1, -18.5, -12.6, -6.2, -1.8, 1.4, 3.8, 5.1, 6.2, 7.0, 7.6]
  ),
  // Construction
  ...buildIndustrySeries14(
    'Construction',
    [172, 158, 144, 134, 126, 122, 123, 126, 129, 134, 139, 144, 148, 152],
    [-6.5, -12.8, -17.2, -16.8, -13.4, -9.2, -4.1, 0.5, 3.8, 6.9, 9.4, 11.2, 12.8, 13.9]
  ),
  // Business services
  ...buildIndustrySeries14(
    'Business services',
    [164, 152, 141, 134, 129, 127, 128, 129, 130, 131, 132, 133, 134, 135],
    [-8.4, -14.1, -18.0, -15.5, -12.0, -8.3, -4.8, -2.0, -0.4, 0.6, 1.1, 1.4, 1.6, 1.8]
  ),

  // ANZSCO Major Occupation Groups (for State 3a absent_code fallback)
  ...QUARTERS_14.map((q, idx) => ({
    period_start: q.period_start,
    quarter: q.quarter,
    scope: 'National',
    scope_code: 'NZ',
    dim_type: 'occupation_group' as const,
    dim_value: '2',
    index_value: [178, 162, 149, 140, 135, 133, 134, 136, 138, 141, 144, 146, 148, 150][idx],
    yoy_pct: [-10.2, -17.4, -21.2, -19.0, -14.5, -9.8, -5.1, -1.9, 0.6, 2.5, 3.8, 4.4, 4.9, 5.2][idx],
  })),
  ...QUARTERS_14.map((q, idx) => ({
    period_start: q.period_start,
    quarter: q.quarter,
    scope: 'National',
    scope_code: 'NZ',
    dim_type: 'occupation_group' as const,
    dim_value: '3',
    index_value: [164, 151, 139, 131, 126, 124, 125, 127, 129, 131, 134, 136, 138, 140][idx],
    yoy_pct: [-7.1, -13.0, -16.8, -15.2, -11.4, -7.2, -3.5, -0.8, 1.2, 2.9, 4.3, 5.5, 6.3, 7.0][idx],
  })),
];

export const HOME_INDUSTRY_BARS: Array<{ name: string; pct: number }> = [
  { name: 'Manufacturing', pct: 19.1 },
  { name: 'Construction', pct: 13.9 },
  { name: 'Primary industries', pct: 9.1 },
  { name: 'Other', pct: 9.0 },
  { name: 'Sales', pct: 8.2 },
  { name: 'IT', pct: 7.6 },
  { name: 'Health care', pct: 2.7 },
  { name: 'Business services', pct: 1.8 },
  { name: 'Education', pct: -6.8 },
  { name: 'Hospitality', pct: -8.6 },
];

export const BROWSE_DOMAINS: Array<{ name: string; sub: string; fieldMatch?: string }> = [
  { name: 'Business and IT', sub: 'Analysts, developers, managers', fieldMatch: 'Business and IT' },
  { name: 'Community and education', sub: 'Teaching, social services', fieldMatch: 'Community and education' },
  { name: 'Science', sub: 'Research, lab, environmental' },
  { name: 'Health', sub: 'Nursing, allied health, medicine' },
  { name: 'Sales, hospitality and tourism', sub: 'Retail, accommodation, travel', fieldMatch: 'Sales, hospitality and tourism' },
  { name: 'Transport and supply', sub: 'Driving, logistics, warehousing' },
  { name: 'Engineering and maintenance', sub: 'Mechanical, electrical trades' },
  { name: 'Government, law and safety', sub: 'Policy, legal, emergency' },
  { name: 'Factories and manufacturing', sub: 'Production, assembly' },
  { name: 'Construction and infrastructure', sub: 'Building, civil works', fieldMatch: 'Construction and infrastructure' },
  { name: 'Arts, media and design', sub: 'Design, writing, production', fieldMatch: 'Arts, media and design' },
  { name: 'Primary industries', sub: 'Farming, fishing, forestry' },
];

export const INDUSTRIES_CHART_LIST = ['Hospitality', 'IT', 'Construction'] as const;
