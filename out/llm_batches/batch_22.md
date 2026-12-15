# Crosswalk batch 22 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_22.json`. No prose around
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

### T01094 — Product development manager
Also called: Product manager | product innovation manager | product development consultant | product development specialist
Description: Product development managers oversee the development of products that improve businesses. They manage product design and production, and delivery of new products or improvement of existing ones.
Work activities: identify new product ideas; research how people use products; research how products work; lead teams through product development; manage prototype and testing phases; improve products to meet customer needs; manage budgets; work with marketing and sales teams
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2233 Training and Development Professionals

### T00699 — Production coordinator
Also called: Manufacturing coordinator | production and operations coordinator
Description: Production coordinators manage the flow of work and materials in a business according to a production schedule.
Work activities: coordinate daily production activities; schedule work and production tasks; order materials, supplies and equipment; read work instructions; coordinate deliveries; inspect products for damage and defects; record production information
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 2335 Industrial, Mechanical and Production Engineers

### T00850 — Production supervisor
Also called: Production line supervisor | shift manager | production assistant manager | process supervisor | mechanical supervisor | production team leader
Description: Production supervisors manage production and operating staff who work in manufacturing or production plants and factories.
Work activities: supervise staff; plan and schedule work; direct production work; make sure safety rules are followed; train workers; monitor machines; inspect equipment; check worker performance
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 1112 General Managers | 1399 Other Specialist Managers

### T00087 — Project manager
Also called: ICT project manager | construction project manager | engineering project manager | joinery manager
Description: Project managers oversee projects and project teams. They manage the planning, resources, schedule, administration and budget of projects.
Work activities: estimate costs for projects; manage project budgets; make sure projects stays on schedule; manage resources, buying and supply for projects; talk to clients and suppliers; manage relationships with clients and suppliers; lead project planning and review meetings; manage project teams
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00713 — Proofreader
Also called: Editor | copy editor | sub-editor
Description: Proofreaders read text to find, mark and correct errors in spelling, grammar and structure.
Work activities: check documents for spelling mistakes; check documents for grammar errors; make sure information is accurate; prepare documents for publication; find information in files and databases; check facts using reference sources; work with others on publications; organise documents correctly
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2249 Other Information and Organisation Professionals

### T00054 — Property manager
Also called: Body corporate manager | commercial property manager | residential property manager. asset manager | portfolio manager | property adviser | real estate manager
Description: Property managers oversee the selling, buying and leasing of commercial, industrial and residential property.
Work activities: manage rental properties and tenants; arrange property maintenance and repairs; set and manage property budgets; prepare financial reports and records; deal with lease and rental agreements; check and approve property expenses; supervise property staff and contractors; review staff performance and support training
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1321 Corporate Services Managers

### T00434 — Prosthodontist
Description: Prosthodontists replace or restore missing or damaged teeth and correct mouth and jaw issues using prosthetics.
Work activities: measure and take impressions of patients' jaws and teeth; adjust dental devices or appliances to ensure fit; design dental devices or appliances; adjust prostheses or other assistive devices; collaborate with health care professionals to plan or provide treatment; treat dental problems or diseases
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 4234 Special Care Workers | 4115 Indigenous Health Workers

### T00531 — Psychiatric assistant
Also called: Mental health support worker | mental health assistant | addiction support worker | psychiatric aide
Description: Psychiatric assistants support psychiatric nurses and medical staff. They help patients with tasks and accompany them to and from treatments.
Work activities: care for patients with psychiatric conditions; assist with activities for patients; help patients with personal care and hygiene; support patient rights and dignity; supervise patients; communicate with whānau and caregivers; maintain clean and tidy wards; work with other healthcare professionals
Lexical hints (may be wrong, ignore if they are): 4221 Education Aides | 4117 Welfare Support Workers | 4115 Indigenous Health Workers

### T00474 — Psychiatrist
Also called: Child psychiatrist | adolescent psychiatrist | forensic psychiatrist | geriatric psychiatrist | psychiatric registrar | consultant psychiatrist | addiction...
Description: Psychiatrists are doctors that diagnose, treat and help prevent mental illness. They may prescribe or administer psychotherapeutic treatments and medications.
Work activities: diagnose psychological disorders and mental illnesses; treat patients with psychological and cognitive disorders; use psychological therapies; help patients manage emotions; prescribe medicine; attend mental health emergencies; work with other health care professionals; educate communities about mental health
Lexical hints (may be wrong, ignore if they are): 2534 Psychiatrists | 4211 Child Carers | 4234 Special Care Workers

### T00481 — Public health medicine specialist
Also called: Public health physician | medical officer of health | epidemiologist
Description: Public health medicine specialists aim to prevent or reduce risks of disease, injury, disability or death at a population level.
Work activities: direct health care delivery programmes; develop health policies and strategy; manage health care operations; assess health and health care needs; communicate health information to communities; design health programmes; conduct research into medical issues; develop health assessment programmes
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 3112 Medical Technicians | 2253 Public Relations Professionals

### T00009 — Public relations manager
Also called: External relations manager | public affairs manager | communications manager | external communications manager | chief communications adviser | community...
Description: Public relations managers plan and coordinate activities that create or maintain the public image and awareness of an organisation or client. They may manage staff.
Work activities: manage press releases; fit communication plans with company purpose; build and develop public image; communicate across digital and print media; help with company relationships and build trust; provide trusted advice about public relations; do research to support communication plans; follow ethical rules to represent an organisation
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2253 Public Relations Professionals

### T00934 — Pulp and paper mill operator
Also called: paper and pulp mill operator | dryerman | paper maker | paper making machine operator | paper mill machinist | pulp and paper tester | pulp mill worker
Description: Pulp and paper mill operators operate, maintain and repair machines that make pulp and paper.
Work activities: operate machines to make pulp and paper; monitor machine gauges; adjust controls to manage material flow; load materials into production machines; use pumps and mixing equipment; inspect equipment for faults and wear; test materials for quality; ensure safety rules are followed
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7113 Paper and Wood Processing Machine Operators | 5321 Keyboard Operators

### T01019 — Pump operator
Also called: Boom pump operator | line pump operator | concrete boom operator | concrete pump operator | concrete pipe machine operator
Description: Pump operators maintain and operate power-driven pumps to transfer gases, oil, liquids or powdered materials to and from vessels and refineries.
Work activities: operate pumps to transfer fluids and materials; measure how much material is pumped; read equipment gauges and screens; check pipes and equipment for problems; set up tools and equipment; plan work operations; fix broken equipment; keep work areas safe and clean
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators

### T00071 — Purchasing agent
Also called: Buyer | purchasing officer
Description: Purchasing agents find and order products for organisations to use or resell.
Work activities: find and order products and services for businesses; research and choose new suppliers; negotiate prices and contracts with suppliers; buy goods and services for companies; monitor stock levels and needs; manage payment and delivery records; work with staff to define needs; analyse financial data and adjust plans
Lexical hints (may be wrong, ignore if they are): 5911 Purchasing and Supply Logistics Clerks | 6121 Real Estate Sales Agents | 2249 Other Information and Organisation Professionals

### T00025 — Purchasing manager
Also called: Procurement manager | sourcing manager | buying manager | supply chain manager | purchasing officer | inventory and purchasing manager
Description: Purchasing managers plan, direct or coordinate the activities of staff involved in buying materials, products and services.
Work activities: manage buying activities of staff; research and identify new suppliers; build relationships and negotiate with suppliers; order and purchase goods and services; keep accurate records of payments; review and assess staff performance; prepare financial reports and budgets; stay up to date with market trends
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1336 Supply, Distribution and Procurement Managers

### T00670 — Purchasing officer
Also called: Purchasing coordinator | purchasing clerk | stock buyer | stock officer
Description: Purchasing officers buy goods and services for an organisation. They may prepare purchase orders, get quotes from suppliers and make sure deliveries and orders are on schedule.
Work activities: order supplies, materials and equipment; check stock levels and inventory; compare prices and product costs; process payments; inspect deliveries to ensure correct orders; check invoices and payment information; prepare purchasing forms and documents; analyse financial information
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5911 Purchasing and Supply Logistics Clerks | 5513 Payroll Clerks

### T00019 — Quality assurance manager
Also called: Quality assurance consultant | quality manager | quality improvement manager | risk and quality manager | QA manager | quality systems manager
Description: Quality assurance managers make sure a company's products and services meet and uphold industry standards.
Work activities: make sure products meet industry standards; monitor success of processes; evaluate quality of materials and products; use data to improve products; lead and manage quality teams; develop and maintain quality management systems; prepare reports on progress and issues; train and mentor staff
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00277 — Quality control analyst
Also called: Quality controller | quality assurance assessor | quality inspector | quality specialist
Description: Quality control analysts test raw materials and products to make sure they meet production standards.
Work activities: test raw materials and products; record research test results; analyse test results data; apply scientific principles to solve problems; maintain and test laboratory equipment; prepare reports; make sure the laboratory is kept clean
Lexical hints (may be wrong, ignore if they are): 8393 Product Quality Controllers | 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers

### T00942 — Quality control technician
Also called: Quality assurance technician | quality control analyst | quality control assessor | quality assurance assistant | manufacturing quality technician | quality...
Description: Quality control technicians inspect raw materials and manufactured products to make sure they meet specifications and quality standards.
Work activities: inspect materials and products; measure products; test products for quality; record inspection results; read work orders for quality requirements; mark products; adjust testing tools; monitor equipment
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 3112 Medical Technicians

### T00116 — Quantitative analyst
Also called: Quantitative researcher | financial quantitative analyst | pricing analyst | funding analyst | sales analyst | labour market analyst
Description: Quantitative analysts design models and create strategies for businesses to make informed investment decisions and valuations of financial assets.
Work activities: help businesses decide on investments; analyse data to find financial patterns; check risks before giving investment advice; research market trends; design and test financial models; follow financial rules and laws; create investment strategies for businesses; review investment opportunities
Lexical hints (may be wrong, ignore if they are): 6211 Sales Assistants (General) | 2221 Financial Brokers | 2222 Financial Dealers

### T01067 — Quantity surveyor
Also called: Estimator | cost manager
Description: Quantity surveyors manage finances for construction projects.
Work activities: calculate costs and materials for building projects; manage budgets for building projects; keep building projects to schedule; study building plans; resolve client disputes; prepare reports for building projects; visit building sites to monitor progress; compare costs of buildings
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1331 Construction Managers

### T01070 — Quarantine officer
Also called: Biosecurity officer | border protection officer | primary products inspector | detector dog handler | canine operations officer | quarantine inspector
Description: Quarantine officers identify and control biosecurity risks at New Zealand’s borders by inspecting goods and vessels arriving into the country.
Work activities: inspect arrivals for illegal goods and pests; check luggage for illegal items; review materials for compliance; verify official documents; report biosecurity issues; monitor biosecurity processes; prepare operational reports
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 8322 Product Assemblers | 5995 Inspectors and Regulatory Officers

### T00794 — Quarry operator
Also called: Quarry machine operator | plant operator | quarry worker | mining support worker
Description: Quarry operators use drills and related machinery to extract and process minerals, rocks, gravel and sand from quarries. They may crush and screen rocks, and drive excavators and dump trucks.
Work activities: use drills and machinery to extract materials; break rock using quarry machinery; drive trucks and other heavy vehicles; move rock and quarry materials safely; operate blasting and detonation equipment; cut stone and masonry materials; inspect stone for quality and faults; guide workers during quarry operations
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators

### T01137 — Radiation oncologist

### T00445 — Radiation therapist
Also called: Medical radiation therapist
Description: Radiation therapists treat cancer and other diseases in patients with radiation therapy. They may also manage patient records and treatment plans.
Work activities: operate diagnostic or therapeutic medical instruments or equipment; position patients for treatment or examination; administer cancer treatments; protect patients or staff members using safety equipment; verify accuracy of patient information; adjust settings or positions of medical equipment; enter patient or treatment data into computers; examine medical instruments or equipment to ensure proper operation
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2524 Occupational Therapists | 4113 Diversional Therapists

### T00411 — Radio and TV presenter
Also called: TV and radio broadcaster | talkback host | TV presenter | TV news reader | radio announcer | broadcaster
Description: Radio and TV presenters read news, interview people, play recorded music and host programmes on radio and television.
Work activities: operate control consoles for sound, lighting or video; perform for recordings; inform viewers, listeners, or audiences; gather information for news stories; report news to the public; edit written materials; determine presentation subjects or content; write material for artistic or entertainment purposes
Lexical hints (may be wrong, ignore if they are): 2123 Film, Television, Radio and Stage Directors | 5412 Information Officers | 1335 Production Managers

### T00399 — Radio and TV programming director
Also called: Programme director | TV programmer | radio programme organiser | radio programmer | TV programming organiser
Description: Radio and TV programming directors manage radio and television programming schedules and staff, and assess the quality and content of productions.
Work activities: select and source radio and television productions; manage radio and television programme schedules; assess quality of radio and television productions; make production content decisions; manage staff and operations; coordinate reporting and editing activities; edit video and audio recordings; oversee live broadcasting
Lexical hints (may be wrong, ignore if they are): 2123 Film, Television, Radio and Stage Directors | 1493 Conference and Event Organisers | 2613 Software and Applications Programmers

### T00171 — Radio frequency specialist
Also called: Radio frequency engineer | radio engineer | radio frequency technician | radio frequency systems engineer | radio frequency design engineer | senior compliance...
Description: Radio frequency specialists design, test and install systems that use radio waves to transmit and receive information.
Work activities: develop technology to transmit and receive information; design electronic and computer equipment; test electronic instrument performance; find and fix transmission problems; develop software applications; maintain safety and security standards; write operational procedures; collect and analyse data
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 3129 Other Building and Engineering Technicians

### T00475 — Radiologist
Also called: Clinical radiologist | diagnostic and interventional radiologist | diagnostic radiologist | nuclear medicine physician | radiological medical advisor |...
Description: Radiologists use x-rays and other medical imaging technology to diagnose and make treatment decisions. They may carry out minor medical procedures and tests.
Work activities: diagnose medical conditions; oversee radiation therapy; operate medical imaging equipment; guide procedures and surgery with medical imaging; review and interpret medical images; explain test results to patients; evaluate patient medical histories; prepare medical reports
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 3112 Medical Technicians | 2512 Medical Imaging Professionals

### T00988 — Rail operator
Also called: Railway switching and signalling operator | railway operator | railway shunter | railway traffic operator | railway yard assistant
Description: Rail operators move wagons and locomotives between railway tracks to keep train traffic organised and on schedule.
Work activities: move wagons and locomotives; keep train traffic organised; monitor signals for safe movement; communicate with others to coordinate train movement; inspect trains and equipment; connect hoses and electrical lines to equipment; review train schedules; manage passenger fares and tickets
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7129 Other Stationary Plant Operators
