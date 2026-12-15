# Crosswalk batch 17 of 29

You are mapping New Zealand Tahatū career occupations onto ANZSCO 4-digit unit
groups, so that each occupation can be joined to MBIE Jobs Online demand data.

## The only question that matters

For each Tahatū occupation below, ask: **a real person doing this job — which
ANZSCO unit group would a statistician count them in?**

Judge by the work performed, not by word similarity in the titles. Two jobs can
share a word and belong in different groups ("Purchasing officer" is not a
General Clerk). Two jobs can share no words and belong in the same group
("Radiation oncologist" is a Specialist Physician).

Notes:
- Seniority matters. A manager of X usually belongs in a manager group, not in
  the group that does X.
- Prefer a specific group over an "Other ..." catch-all group. Use a catch-all
  only when no specific group fits.
- Choose exactly one code from the menu. Do not invent codes.

## The menu is INCOMPLETE — this matters

The 250 codes below are only the ANZSCO unit groups MBIE publishes demand data
for. Real ANZSCO has more groups than this; the missing ones simply have no
data, so they are not on the menu.

So when the group an occupation genuinely belongs to is NOT on the menu:

- answer `"anzsco_code": "NONE"`, and
- put the real four-digit code in `"absent_code"`.

**Do not substitute the next-best group on the menu.** Picking a near-miss
attaches another occupation's demand figures to this one, and nothing downstream
can detect that. An Agricultural inspector filed under Regulatory Inspectors
would show a user the wrong industry's hiring trend. NONE plus `absent_code` is
correct and useful: it lets the app fall back to the ANZSCO major group.

Use NONE for a genuinely unclassifiable occupation too — then omit `absent_code`.

## Confidence

- `high`   — you would defend this to a labour-market statistician
- `medium` — reasonable, but another group could be argued
- `low`    — a guess; a human must check this one

Be honest. `low` entries get reviewed by a person, which is the point. Marking a
guess as `high` is worse than saying `low`.

## Output

Write ONLY a JSON array to `out/llm_results/batch_17.json`. No prose around
it. One object per occupation below, all 30 of them, in order:

```json
[
  {"occupation_code": "T00048", "anzsco_code": "1419", "confidence": "high",
    "reason": "manages an accommodation business; counted with hospitality managers"},
  {"occupation_code": "T00396", "anzsco_code": "NONE", "absent_code": "2111",
    "confidence": "high", "reason": "actors belong in 2111, which MBIE does not publish"}
]
```

`reason` must be one short clause. Do not restate the title.
`absent_code` only when `anzsco_code` is NONE and you know the real group.

## ANZSCO menu — the complete list, choose from these 250 only

```
1111  Chief Executives and Managing Directors
1112  General Managers
1113  Legislators
1213  Livestock Farmers
1311  Advertising, Public Relations and Sales Managers
1321  Corporate Services Managers
1322  Finance Managers
1323  Human Resource Managers
1324  Policy and Planning Managers
1331  Construction Managers
1332  Engineering Managers
1335  Production Managers
1336  Supply, Distribution and Procurement Managers
1342  Health and Welfare Services Managers
1343  School Principals
1344  Other Education Managers
1351  ICT Managers
1399  Other Specialist Managers
1411  Cafe and Restaurant Managers
1419  Other Accommodation and Hospitality Managers
1421  Retail Managers
1492  Call or Contact Centre and Customer Service Managers
1493  Conference and Event Organisers
1499  Other Hospitality, Retail and Service Managers
2123  Film, Television, Radio and Stage Directors
2124  Journalists and Other Writers
2211  Accountants
2212  Auditors, Company Secretaries and Corporate Treasurers
2221  Financial Brokers
2222  Financial Dealers
2223  Financial Investment Advisers and Managers
2231  Human Resource Professionals
2233  Training and Development Professionals
2241  Actuaries, Mathematicians and Statisticians
2242  Archivists, Curators and Records Managers
2244  Intelligence and Policy Analysts
2246  Librarians
2247  Management and Organisation Analysts
2249  Other Information and Organisation Professionals
2251  Advertising and Marketing Professionals
2252  ICT Sales Professionals
2253  Public Relations Professionals
2254  Technical Sales Representatives
2311  Air Transport Professionals
2312  Marine Transport Professionals
2321  Architects and Landscape Architects
2322  Surveyors and Spatial Scientists
2323  Fashion, Industrial and Jewellery Designers
2324  Graphic and Web Designers, and Illustrators
2326  Urban and Regional Planners
2332  Civil Engineering Professionals
2333  Electrical Engineers
2335  Industrial, Mechanical and Production Engineers
2339  Other Engineering Professionals
2343  Environmental Scientists
2346  Medical Laboratory Scientists
2349  Other Natural and Physical Science Professionals
2411  Early Childhood (Pre-primary School) Teachers
2412  Primary School Teachers
2413  Middle School Teachers or Intermediate School Teachers
2414  Secondary School Teachers
2421  University Lecturers and Tutors
2422  Vocational Education Teachers or Polytechnic Teachers
2491  Education Advisers and Reviewers
2492  Private Tutors and Teachers
2511  Nutrition Professionals
2512  Medical Imaging Professionals
2513  Occupational and Environmental Health Professionals
2515  Pharmacists
2519  Other Health Diagnostic and Promotion Professionals
2522  Complementary Health Therapists
2524  Occupational Therapists
2525  Physiotherapists
2527  Audiologists and Speech Pathologists or Therapists
2531  General Practitioners and Resident Medical Officers
2533  Specialist Physicians
2534  Psychiatrists
2535  Surgeons
2539  Other Medical Practitioners
2541  Midwives
2542  Nurse Educators and Researchers
2543  Nurse Managers
2544  Registered Nurses
2611  ICT Business and Systems Analysts
2612  Multimedia Specialists and Web Developers
2613  Software and Applications Programmers
2621  Database and Systems Administrators, and ICT Security Specialists
2631  Computer Network Professionals
2632  ICT Support and Test Engineers
2712  Judicial and Other Legal Professionals
2713  Solicitors
2721  Counsellors
2723  Psychologists
2724  Social Professionals
2725  Social Workers
2726  Welfare, Recreation and Community Arts Workers
3112  Medical Technicians
3114  Science Technicians
3121  Architectural, Building and Surveying Technicians
3122  Civil Engineering Draftspersons and Technicians
3123  Electrical Engineering Draftspersons and Technicians
3125  Mechanical Engineering Draftspersons and Technicians
3126  Safety Inspectors
3129  Other Building and Engineering Technicians
3131  ICT Support Technicians
3211  Automotive Electricians
3212  Motor Mechanics
3222  Sheetmetal Trades Workers
3223  Structural Steel and Welding Trades Workers
3232  Metal Fitters and Machinists
3241  Panelbeaters
3243  Vehicle Painters
3312  Carpenters and Joiners
3321  Floor Finishers
3322  Painting Trades Workers
3331  Glaziers
3332  Plasterers
3333  Roof Tilers
3341  Plumbers
3411  Electricians
3421  Airconditioning and Refrigeration Mechanics
3422  Electrical Distribution Trades Workers
3423  Electronics Trades Workers
3424  Telecommunications Trades Workers
3511  Bakers and Pastrycooks
3512  Butchers and Smallgoods Makers
3513  Chefs
3514  Cooks
3611  Animal Attendants and Trainers
3613  Veterinary Nurses
3622  Gardeners
3623  Greenkeepers
3911  Hairdressers
3923  Printers
3941  Cabinetmakers
3991  Boat Builders and Shipwrights
3992  Chemical, Gas, Petroleum and Power Generation Plant Operators
3996  Signwriters
3999  Other Miscellaneous Technicians and Trades Workers
4111  Ambulance Officers and Paramedics
4112  Dental Hygienists, Technicians and Therapists
4113  Diversional Therapists
4114  Enrolled and Mothercraft Nurses
4115  Indigenous Health Workers
4116  Massage Therapists
4117  Welfare Support Workers
4211  Child Carers
4221  Education Aides
4231  Aged and Disabled Carers
4232  Dental Assistants
4233  Nursing Support and Personal Care Workers
4234  Special Care Workers
4311  Bar Attendants and Baristas
4312  Cafe Workers
4314  Hotel Service Managers
4315  Waiters
4319  Other Hospitality Workers
4411  Defence Force Members - Other Ranks
4413  Police
4422  Security Officers and Guards
4511  Beauty Therapists
4514  Gallery, Museum and Tour Guides
4516  Tourism and Travel Advisers
4518  Other Personal Service Workers
4521  Fitness Instructors
4523  Sports Coaches, Instructors and Officials
4524  Sportspersons
5111  Contract, Program and Project Administrators
5121  Office Managers
5122  Practice Managers
5211  Personal Assistants
5212  Secretaries
5311  General Clerks
5321  Keyboard Operators
5411  Call or Contact Centre Workers
5412  Information Officers
5421  Receptionists
5511  Accounting Clerks
5513  Payroll Clerks
5522  Credit and Loans Officers (Aus) or Finance Clerks (NZ)
5523  Insurance, Money Market and Statistical Clerks
5612  Couriers and Postal Deliverers
5613  Filing and Registry Clerks
5615  Survey Interviewers
5619  Other Clerical and Office Support Workers
5911  Purchasing and Supply Logistics Clerks
5912  Transport and Despatch Clerks
5991  Conveyancers and Legal Executives
5992  Court and Legal Clerks
5993  Debt Collectors
5994  Human Resource Clerks
5995  Inspectors and Regulatory Officers
5996  Insurance Investigators, Loss Adjusters and Risk Surveyors
5999  Other Miscellaneous Clerical and Administrative Workers
6113  Sales Representatives
6121  Real Estate Sales Agents
6211  Sales Assistants (General)
6213  Motor Vehicle and Vehicle Parts Salespersons
6214  Pharmacy Sales Assistants
6215  Retail Supervisors
6219  Other Sales Assistants and Salespersons
6311  Checkout Operators and Office Cashiers
6391  Models and Sales Demonstrators
6393  Telemarketers
7111  Clay, Concrete, Glass and Stone Processing Machine Operators
7113  Paper and Wood Processing Machine Operators
7119  Other Machine Operators
7121  Crane, Hoist and Lift Operators
7122  Drillers, Miners and Shot Firers
7123  Engineering Production Workers
7129  Other Stationary Plant Operators
7211  Agricultural, Forestry and Horticultural Plant Operators
7212  Earthmoving Plant Operators
7213  Forklift Drivers
7219  Other Mobile Plant Operators
7311  Automobile Drivers
7312  Bus and Coach Drivers
7321  Delivery Drivers
7331  Truck Drivers
7411  Storepersons
8111  Car Detailers
8112  Commercial Cleaners
8113  Domestic Cleaners
8114  Housekeepers
8115  Laundry Workers
8116  Other Cleaners
8211  Building and Plumbing Labourers
8212  Concreters
8214  Insulation and Home Improvement Installers
8217  Structural Steel Construction Workers
8311  Food and Drink Factory Workers
8312  Meat Boners and Slicers, and Slaughterers
8313  Meat, Poultry and Seafood Process Workers
8321  Packers
8322  Product Assemblers
8393  Product Quality Controllers
8394  Timber and Wood Process Workers
8399  Other Factory Process Workers
8412  Crop Farm Workers
8413  Forestry and Logging Workers
8414  Garden and Nursery Labourers
8512  Food Trades Assistants
8513  Kitchenhands
8911  Freight and Furniture Handlers
8912  Shelf Fillers
8991  Caretakers
8992  Deck and Fishing Hands
8993  Handypersons
8994  Motor Vehicle Parts and Accessories Fitters
8999  Other Miscellaneous Labourers
```

## Tahatū occupations in this batch (30)

### T00237 — Materials scientist
Also called: Polymer scientist | materials engineer | metals scientist | polymer chemist
Description: Materials scientists study the structural and chemical properties of materials to develop new or improved products.
Work activities: study structural and chemical properties; develop products and methods; test materials and products; plan experiments and research; develop theories and models; help people use materials and technology; prepare reports and presentations; talk to clients
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2333 Electrical Engineers | 2346 Medical Laboratory Scientists

### T00147 — Mathematician
Also called: Quantitative analyst | computational modeller | applied maths scientist | mathematician and statistician
Description: Mathematicians use mathematical theories and techniques to solve problems for organisations and clients. They may also do research.
Work activities: solve problems using mathematical theory and techniques; develop mathematical algorithms; design computer modelling programs; create scientific and mathematical models; use mathematical theory to analyse data; prepare data analysis reports; simplify and teach complex mathematical concepts; research new technology
Lexical hints (may be wrong, ignore if they are): 2241 Actuaries, Mathematicians and Statisticians | 2343 Environmental Scientists | 2247 Management and Organisation Analysts

### T00863 — Meat and seafood process worker
Also called: Knifehand | deboner | slicer | freezing worker | process worker
Description: Meat and seafood process workers use knives, grinders or meat saws to prepare red meat, poultry and seafood products.
Work activities: cut and prepare meat and seafood; inspect and sort food products; weigh and mark food products for identification; store meat and seafood safely; follow hygiene and quality assurance rules; clean equipment and preparation areas; manage stock and distribute supplies; use knives safely and efficiently
Lexical hints (may be wrong, ignore if they are): 8313 Meat, Poultry and Seafood Process Workers | 8399 Other Factory Process Workers | 8394 Timber and Wood Process Workers

### T01110 — Meat process worker
Also called: Butcher | boner | knifehand | process worker | slicer | meat labourer | freezing worker
Description: Meat process workers use knives, grinders and meat saws to prepare red meat and poultry products. They may pack and label meat products.
Work activities: bone and trim carcasses; prepare meat cuts; inspect and sort meat products; weigh and mark meat products; store meat safely; pack and label meat products; follow hygiene and food safety standards; clean equipment and preparation areas
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 8312 Meat Boners and Slicers, and Slaughterers | 8313 Meat, Poultry and Seafood Process Workers

### T00198 — Mechanical draughter
Also called: Mechanical draughtsperson | mechanical drafter | CAD technician | CAD technical officer | CAD drawer | mechanical engineering draughtsperson | manufacturing...
Description: Mechanical draughters create technical drawings and production plans for the manufacture of specialised mechanical tools, machinery and equipment.
Work activities: create drawings of tools, machinery and equipment; create designs of tools, machinery and equipment; check details of drawings and designs; check calculations for accuracy; discuss projects with clients; work with staff to plan projects; supervise staff working on projects
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 3125 Mechanical Engineering Draftspersons and Technicians | 1332 Engineering Managers

### T00181 — Mechanical engineer
Also called: Building services engineer | industrial engineer | production engineer | heating | ventilation and air-conditioning engineer | product development engineer |...
Description: Mechanical engineers oversee the design, creation and maintenance of machinery like electric generators, internal combustion engines, and steam and gas turbines.
Work activities: oversee design, creation and maintenance of machinery; advise about building and repairing machines; investigate systems and prepare reports; research energy sources and materials; study environmental and safety aspects of machinery; prepare plans and drawings; use specialised software (CAD) to design plans; prepare cost estimates for jobs
Lexical hints (may be wrong, ignore if they are): 2335 Industrial, Mechanical and Production Engineers | 1335 Production Managers | 2333 Electrical Engineers

### T00208 — Mechanical engineering technician
Also called: Aeronautical engineering technician | aeronautical technician | building and engineering technician | general mechanical engineering trades worker | hydraulic...
Description: Mechanical engineering technicians test, modify, make and adjust machinery and equipment. They assemble and install mechanical devices like tools, engines and machines.
Work activities: test machinery and equipment; repair machinery and equipment; help engineers with design work; create drawings of machines and equipment; check designs to make sure they work; work out resource needs for projects; decide how projects are built; read technical documents to plan work
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 3129 Other Building and Engineering Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00189 — Mechatronics engineer
Also called: Control systems engineer | calibration engineer | robotics engineer | mechanical systems engineer | automation engineer | instrument engineer (NZDF) |...
Description: Mechatronics engineers design and develop machinery, smart devices and robotic equipment by combining mechanical, electrical and electronic systems.
Work activities: design machinery, smart devices and robotic equipment; design control systems for machines; build prototypes of machines and systems; test how machines and systems perform; make improvements to machines and systems; calculate running costs of systems; keep records on system performance
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers | 3125 Mechanical Engineering Draftspersons and Technicians

### T00401 — Media technical director
Also called: Technical director | television floor manager | technical producer | lighting director | production director | studio director | location director
Description: Media technical directors oversee the technical aspects of radio, television and other media productions. They may supervise staff and make sure industry standards are met.
Work activities: direct technical parts of broadcasts or shows; operate control consoles for sound, lighting or video; plan technical needs for projects; manage content for broadcasts or shows; lead work of production team; create graphics and animations for media; monitor broadcasts; inspect and test recording equipment
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 1112 General Managers | 1399 Other Specialist Managers

### T00302 — Mediator
Also called: Arbitrator | conciliator | workplace relations adviser | dispute resolution professional | industrial adviser | change manager
Description: Mediators help resolve conflict and disputes between people through negotiation and discussion outside of the court system.
Work activities: mediate personal and workplace conflicts; make decisions in legal cases; conduct hearings to investigate legal issues; meet with people involved in legal disputes; research legal materials to help decision making; interview people to understand their problems; maintain communication between two parties in dispute; authorise payments to settle disputes
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2253 Public Relations Professionals

### T00049 — Medical and health services manager
Also called: Clinical services manager | clinical practice group manager | hospital manager | care and protection manager | practice manager | care home manager | ambulance...
Description: Medical and health services managers run organisations that provide medical and health-related services like hospitals, clinics and care homes. They oversee staff and administration.
Work activities: manage medical suppliers of health services; plan and review budgets and costs; hire, train and support staff; create and update health service plans; manage staff performance; work with other health providers; prepare reports for the board of directors; apply for funding for health services
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5122 Practice Managers

### T00501 — Medical imaging technologist
Also called: Medical diagnostic radiographer | radiographer | x-ray technician | medical radiation technologist | mammography specialist
Description: Medical imaging technologists use x-ray and other imaging equipment to take pictures of injuries and diseases to help diagnose, research and treat medical conditions.
Work activities: take images of patients for diagnosis; use x-ray and medical imaging equipment; explain examination findings to patients; prepare patients and equipment for examinations; identify injuries or diseases from images; use dye on patients to identify health problems; make sure images are high quality; write reports on examination findings
Lexical hints (may be wrong, ignore if they are): 2512 Medical Imaging Professionals | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00543 — Medical laboratory pre-analytical technician
Also called: Phlebotomist | donor technician | specimen services technician | specimen collector
Description: Medical laboratory pre-analytical technicians collect blood from patients and donors and prepare specimens for tests.
Work activities: collect blood and biological specimens from patients; prepare samples for testing; maintain a sanitary testing environment; communicate medical information to patients; do data entry and medical paperwork; make sure samples are transported safely; follow laboratory health and safety protocol; maintain medical equipment and instruments
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2346 Medical Laboratory Scientists | 2539 Other Medical Practitioners

### T00492 — Medical laboratory scientist
Also called: Embryologist
Description: Medical laboratory scientists collect, test and analyse human biological material to support patient diagnosis, management and treatment. They interpret laboratory results and report findings to clinicians.
Work activities: test biological samples; analyse test results; use laboratory equipment and machinery; collect biological samples from patients; ensure biological sample quality; enter and organise data; follow health and safety rules; present test findings to physicians and patients
Lexical hints (may be wrong, ignore if they are): 2346 Medical Laboratory Scientists | 3112 Medical Technicians | 2343 Environmental Scientists

### T00496 — Medical laboratory technician
Also called: Histology technician | haematology technician | cytopathology technician
Description: Medical laboratory technicians collect, prepare, test and analyse biological samples using laboratory equipment and testing rules to support patient diagnosis, management and treatment.
Work activities: test biological samples; use laboratory equipment and machinery; collect and organise data; analyse test results; prepare samples for testing; prepare medical supplies and equipment; collect biological samples from patients; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2346 Medical Laboratory Scientists | 2539 Other Medical Practitioners

### T01138 — Medical physicist
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00513 — Medical records specialist
Also called: Clinical coder | clinical coder healthcare | medical records administrator | medical records clerk | clinical records administrator
Description: Medical records specialists manage hospital and health centre patients' information. They may code, organise and maintain medical databases.
Work activities: gather patient information; organise, classify and update patient information; maintain records systems; ensure data quality; perform reception and clerical duties; follow security and privacy rules; give information to medical professionals; combine paper and electronic records
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00231 — Medical scientist
Also called: Medical research scientist | clinical research scientist | biomedical scientist
Description: Medical scientists study human diseases and develop ways to prevent and treat them. They research ways to improve human health through clinical trials and laboratory testing.
Work activities: research diseases; analyse biological samples; make sure work is done safely; lead medical science or health care programmes; teach science students; create medical standards; prepare scientific reports and presentations; write funding applications
Lexical hints (may be wrong, ignore if they are): 2346 Medical Laboratory Scientists | 3112 Medical Technicians | 2343 Environmental Scientists

### T00704 — Medical secretary
Also called: Medical administrator | medical receptionist | doctor's receptionist | hospital admissions clerk | hospital ward clerk
Description: Medical secretaries do administrative and clinical tasks in doctors' offices, hospitals and other health care facilities.
Work activities: schedule patient appointments; maintain patient medical records; greet patients and visitors; answer phone calls and questions; direct patients to the right person; send medical information and documents; share information between healthcare staff; prepare medical forms and paperwork
Lexical hints (may be wrong, ignore if they are): 5212 Secretaries | 5311 General Clerks | 5421 Receptionists

### T00540 — Medical transcriptionist
Also called: Clinical transcriptionist | clinical typist
Description: Medical transcriptionists turn the audio recordings of doctors and other health care workers into written medical reports.
Work activities: transcribe medical reports; prepare medical reports and documents; maintain medical records; do medical clerical work; record health information for patients; schedule patient appointments and procedures
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00284 — Mental health counsellor
Also called: Psychotherapist | psychologist | counselling psychologist | mental health therapist
Description: Mental health counsellors use therapeutic techniques to help individuals, couples, families and groups deal with issues that affect their mental health and wellbeing.
Work activities: counsel clients in personal issues; teach techniques for managing mental health; monitor changes in client mood and behaviour; teach life skills to clients and families; counsel clients with substance abuse issues; write reports and evaluations; develop treatment plans for clients; help in crisis situations
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 2723 Psychologists | 2522 Complementary Health Therapists

### T00289 — Mental health support worker
Also called: Mental health worker | child and adolescent mental health worker | mental welfare worker | mental health and substance abuse worker
Description: Mental health support workers assess and treat individuals with mental health or substance abuse problems with drugs or alcohol.
Work activities: help people with personal issues; advise people about substance abuse issues; help people get the right help and treatment; interview clients to understand their background; assist people with day-to-day issues; adjust treatment plans to suit people's needs; monitor people’s treatment progress; maintain records
Lexical hints (may be wrong, ignore if they are): 1342 Health and Welfare Services Managers | 4117 Welfare Support Workers | 4115 Indigenous Health Workers

### T00879 — Metal caster
Also called: Metal pourer | foundry worker | casting operator | steel pourer | metal casting trades worker | ingot operator | steel caster
Description: Metal casters operate furnaces and casting machinery to heat and pour molten metal into moulds and casts to make ingots or components.
Work activities: operate furnaces and casting machines; heat metal to melting temperatures; pour molten metal into moulds; prepare moulds with release coatings; load metal into casting equipment; adjust controls to manage metal flow; adjust temperatures; monitor gauges
Lexical hints (may be wrong, ignore if they are): 3999 Other Miscellaneous Technicians and Trades Workers | 7119 Other Machine Operators | 8512 Food Trades Assistants

### T00882 — Metal casting trades worker
Also called: Foundry worker | metal moulder | foundry moulder | metal mould maker | coremaker
Description: Metal casting trades workers make or form moulds used to produce metal castings.
Work activities: operate extrusion machines to shape materials; heat materials so they can be formed; feed materials into machines; cut extruded products; remove finished products from machines; smooth edges of finished products; lift materials using cranes and hoists; communicate with workers to coordinate work
Lexical hints (may be wrong, ignore if they are): 3999 Other Miscellaneous Technicians and Trades Workers | 8512 Food Trades Assistants | 3423 Electronics Trades Workers

### T00878 — Metal furnace operator
Also called: Melter tapper | tapper | furnace tapper | melting operator
Description: Metal furnace operators use furnaces to melt and refine metal before casting or to produce certain types of steel.
Work activities: use furnaces to melt metal; monitor gauges to keep conditions safe; adjust temperature controls; adjust gas and electricity flow; adjust coolant flow; prepare materials for melting; measure materials; collect samples for quality testing
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 3232 Metal Fitters and Machinists

### T00877 — Metal machinist
Also called: Fitter and turner | CNC operator | toolmaker | machining engineer
Description: Metal machinists use lathes, milling machines and grinders to produce precision metal parts and instruments.
Work activities: produce metal parts and instruments; use lathes, machines and grinders; programme machines for tasks; monitor machines; calculate part sizes and measurements; measure finished parts; assemble machine parts; maintain machines and equipment
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 7119 Other Machine Operators | 2333 Electrical Engineers

### T00235 — Meteorologist
Also called: Climatologist | atmospheric scientist | weather forecaster | climate scientist | meteorological observer | meteorological technician | operational meteorologist
Description: Meteorologists study and report on atmospheric conditions and meteorological data. They prepare and provide weather and climate forecasts and reports for public and government use.
Work activities: study atmospheric conditions and data; prepare weather and climate reports; share weather information; interpret research or operational data; develop physical theories and models; lead weather teams; work with scientists and staff; prepare presentations
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00695 — Meter reader
Also called: Metering technician
Description: Meter readers check gas, water and electricity meters in homes and businesses and record the usage for utilities companies.
Work activities: read gas, water and power meters; record meter readings accurately; enter meter readings into computer systems; check readings for accuracy and mistakes; report damaged meters or equipment; talk with customers about meter readings; direct customers to the right service; drive between homes and businesses
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00219 — Microbiologist
Also called: Bacteriologist | environmental microbiologist | medical microbiologist | parasitologist | virologist | microbiology researcher | nematologist
Description: Microbiologists study the characteristics and development of microscopic organisms like bacteria, viruses and fungi and their effects on plants, animals and humans. They may research the relationship between microorganisms and disease.
Work activities: study bacteria, viruses and fungi; grow bacteria, viruses and fungi; analyse biological samples; sort microorganisms into groups; study diseases and parasites; check the health of soil and water; monitor environmental impacts; prepare reports
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00526 — Midwife
Also called: Community midwife | core midwife | lead maternity carer
Description: Midwives provide care and support to pregnant people, their partners and family during pregnancy and after childbirth. They help to deliver babies and may assist surgeons during caesarean births.
Work activities: give pregnancy care and advice; monitor the health of mothers and babies; care for women during pregnancy and childbirth; support and assist with childbirth; identify problems before and during childbirth; refer women to specialists; teach newborn care skills; care for mothers and babies after birth
Lexical hints (may be wrong, ignore if they are): 4211 Child Carers | 4231 Aged and Disabled Carers | 2726 Welfare, Recreation and Community Arts Workers
