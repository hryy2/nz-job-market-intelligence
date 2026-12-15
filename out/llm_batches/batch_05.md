# Crosswalk batch 5 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_05.json`. No prose around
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

### T00158 — Cartographer and photogrammetrist
Also called: Mapmaker | photogrammetric surveyor | aerial surveyor | geospatial analyst | mapping officer | cartographer | land surveyor | geospatial analyst
Description: Cartographers and photogrammetrists create maps by collecting, measuring and interpreting geographic data from land surveys, aerial photographs and satellites.
Work activities: create maps; analyse aerial, satellite and ground-based photographs; use software to build 3D models; survey land and bodies of water; analyse survey and geographical data; check maps to find issues; research new technology; write and present data reports
Lexical hints (may be wrong, ignore if they are): 2322 Surveyors and Spatial Scientists | 2244 Intelligence and Policy Analysts | 2247 Management and Organisation Analysts

### T01074 — Case manager
Also called: Welfare worker
Description: Case managers work with individuals and families to help them overcome hardship and access social services and support.
Work activities: provide emergency help in crises; help people find or return to work; assist with housing and financial support; support prisoners with treatment and programmes; make plans for clients after prison release; teach life skills; assist clients with insurance claims; attend court and give evidence
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 4117 Welfare Support Workers

### T00640 — Cashier
Also called: Customer service representative | checkout operator
Description: Cashiers process payments from customers buying goods and services. They may provide customer service.
Work activities: scan items and process payments; greet customers and offer assistance; answer customer questions; help customers find products; handle cash and give change; calculate prices and totals; issue receipts, refunds and vouchers; keep sales records up to date
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 6311 Checkout Operators and Office Cashiers | 4518 Other Personal Service Workers

### T00400 — Casting director
Also called: Casting agent
Description: Casting directors interview, audition and select performers for parts in stage, television, film, advertisements and other media productions.
Work activities: audition and interview potential performers; select performers for film, television and theatre; coordinate production logistics; negotiate contracts and services; study scripts to determine project needs; coordinate rehearsals and performances; monitor current trends; maintain records
Lexical hints (may be wrong, ignore if they are): 2123 Film, Television, Radio and Stage Directors | 1111 Chief Executives and Managing Directors | 6121 Real Estate Sales Agents

### T01135 — Celebrant

### T00575 — Chef
Also called: Sous chef | executive chef | commis chef | chef de partie | personal chef
Description: Chefs oversee the preparation and cooking of food at restaurants and other places where food is served. They manage menu planning, supplies and kitchen staff.
Work activities: prepare and cook food orders; plan and create menus; arrange food on plates; train kitchen staff; keep work areas clean; follow health and safety rules; order food and equipment; make sure kitchenware is clean
Lexical hints (may be wrong, ignore if they are): 3513 Chefs | 5211 Personal Assistants | 4518 Other Personal Service Workers

### T00164 — Chemical engineer
Also called: Biochemical engineer | process engineer | food processing engineer | petrochemical engineer | pharmaceutical engineer | chemical development technologist |...
Description: Chemical engineers design, develop and test plant equipment and processes for making chemical products like petrol, plastics and detergents.
Work activities: research and develop chemical process engineering; design chemical plant equipment; test equipment and processes; design control systems for mechanical equipment; monitor equipment and systems; develop technical methods and processes; create budgets; write operational reports
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 3129 Other Building and Engineering Technicians

### T00930 — Chemical equipment operator
Also called: Chemical production operator | pharmaceutical production operator | chemical operator | machine operator | spray dryer | water treatment operator | evaporator...
Description: Chemical equipment operators maintain and operate equipment that controls chemical reactions in the processing of industrial or consumer products.
Work activities: operate equipment that controls chemical reactions; monitor equipment gauges; adjust controls to manage gas flow; adjust temperatures for chemical processes; monitor machines for problems; inspect equipment before and after use; test products for quality; record production information
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 1335 Production Managers | 7123 Engineering Production Workers

### T00925 — Chemical plant operator
Also called: Energy and chemical plant operator | power generation plant operator
Description: Chemical plant operators control the operations and machinery of a chemical plant.
Work activities: control chemical plant machines and systems; operate chemical processing machinery; monitor gauges to keep conditions safe; adjust controls to manage material flow; monitor fluid levels in equipment; inspect equipment for faults; test samples for quality; analyse test results
Lexical hints (may be wrong, ignore if they are): 3992 Chemical, Gas, Petroleum and Power Generation Plant Operators | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators

### T00267 — Chemical technician
Also called: Chemical process technician | chemical laboratory technician | science technician | research technician
Description: Chemical technicians carry out laboratory tests to analyse materials and help scientists to research new chemical products or processes.
Work activities: carry out lab tests; prepare chemical mixtures for tests; study chemicals; evaluate quality of materials and products; set up laboratory and field equipment; interpret data; manage project resources; prepare scientific reports and presentations
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 8399 Other Factory Process Workers | 3112 Medical Technicians

### T00236 — Chemist
Also called: Analytical chemist | inorganic chemist | organic chemist | materials chemist | industrial chemist | cosmeticist | pharmaceutical chemist
Description: Chemists study and do laboratory experiments with chemicals. They also develop new and improved chemical products and test the quality of manufactured goods.
Work activities: do laboratory experiments; study experiments and chemicals; prepare tests for products; develop products and methods; maintain lab equipment; make sure lab work is done safely; prepare reports and presentations; work with scientists and other staff
Lexical hints (may be wrong, ignore if they are): 2335 Industrial, Mechanical and Production Engineers | 2323 Fashion, Industrial and Jewellery Designers | 2346 Medical Laboratory Scientists

### T00001 — Chief executive
Also called: CEO | managing director | executive director
Description: Chief executives provide the overall direction for a company or organisation to make sure it operates effectively.
Work activities: oversee business strategies and operations; make sure organisations follow laws; report to stakeholders and board members; direct organisational projects and services; develop policies and programmes; manage risks and consult staff; represent organisations at events; work with human resources to improve staffing
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 5991 Conveyancers and Legal Executives | 2123 Film, Television, Radio and Stage Directors

### T00430 — Chiropractor
Also called: Chiropractic radiologist
Description: Chiropractors treat people with nerve, muscular and skeletal health problems. They may adjust the spine or joints to treat issues like back and neck pain.
Work activities: examine patients to assess general physical condition; gather medical information from patient histories; diagnose medical conditions; treat patients using physical therapy techniques; collect medical information from patients, family members, or other medical professionals; record patient medical histories; advise patients on effects of health conditions or treatments; analyse test data or images to inform diagnosis or treatment
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 3112 Medical Technicians | 4234 Special Care Workers

### T00406 — Choreographer
Also called: Dance choreographer | dance instructor | dance teacher | dance tutor
Description: Choreographers design and teach new dance routines and performances. They may also direct stage productions or events and develop existing dance or movement routines.
Work activities: design new dance routines and performances; teach dances to performers; coach dance techniques; direct stage productions; make creative decisions; develop performance concepts; coordinate dance performances; study scripts to determine project needs
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 4521 Fitness Instructors | 2421 University Lecturers and Tutors

### T00165 — Civil engineer
Also called: Structural engineer | transport engineer | seismic engineer | geotechnical engineer | roading engineer | dam engineer | water engineer | construction engineer
Description: Civil engineers oversee the design, construction and maintenance of large structures like buildings, dams, bridges, roads and sewerage systems and irrigation projects.
Work activities: plan and design structures, roads and buildings; consult with clients and professionals; make sure construction sites are suitable; ensure structures can manage loads; supervise construction sites; prepare reports and drawings; assess environmental impacts of projects; prepare cost estimates for projects
Lexical hints (may be wrong, ignore if they are): 1331 Construction Managers | 8217 Structural Steel Construction Workers | 2332 Civil Engineering Professionals

### T00201 — Civil engineering technician
Also called: Structural technician | civil engineering technical officer | road engineering technician | civil engineering assistant | civil engineering draughtsperson |...
Description: Civil engineering technicians help civil engineers oversee the design, construction and maintenance of large structures like roads, bridges and harbours.
Work activities: help engineers with construction and maintenance design; create plans for construction projects; create maps for project sites; assess building materials; work out resources needed for projects; work with staff to plan projects; write reports
Lexical hints (may be wrong, ignore if they are): 2332 Civil Engineering Professionals | 2339 Other Engineering Professionals | 3122 Civil Engineering Draftspersons and Technicians

### T00956 — Cleaning and washing equipment operator
Also called: Industrial cleaner | parts cleaner | parts washer | clean up operator | street or park cleaner | wash plant operator
Description: Cleaning and washing equipment operators use machines to clean and remove impurities in manufacturing equipment and products.
Work activities: operate cleaning and washing equipment; clean manufacturing equipment and products; apply cleaning solutions to equipment; monitor gauges to keep conditions correct; operate pumps to move cleaning fluids; adjust temperature controls when needed; test equipment for quality and safety; lubricate equipment to keep it operating
Lexical hints (may be wrong, ignore if they are): 8116 Other Cleaners | 7119 Other Machine Operators | 7129 Other Stationary Plant Operators

### T00239 — Climate change policy analyst
Also called: Policy analyst | environmental policy analyst
Description: Climate change policy analysts research and develop policies and make recommendations for environmental action like legislation, awareness campaigns and fundraising programmes.
Work activities: assess projects and policies for environmental impact; develop environmental sustainability plans and projects; do climatological research and prepare environmental reports; analyse research and operational data; collect environmental and climatological data; research climatological regulations and policies; advise on climatological public policy; share research results
Lexical hints (may be wrong, ignore if they are): 2244 Intelligence and Policy Analysts | 2343 Environmental Scientists | 1324 Policy and Planning Managers

### T00153 — Clinical data manager
Also called: Clinical trial data manager | clinical data analyst | quality and data manager | data manager | clinical coder manager | team leader clinical coding
Description: Clinical data managers analyse statistical information and results from clinical trials to identify and report trends.
Work activities: collect and organise clinical trial data; assess data quality; identify and fix data errors; find trends and patterns in data; manage clinical data teams; develop new ways to manage data; create electronic databases; prepare reports
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00254 — Clinical neuropsychologist
Also called: Neuropsychologist
Description: Clinical neuropsychologists assess, diagnose and treat patients suffering from neurological disorders or brain injuries.
Work activities: assess problems and strengths through interviews; carry out mental performance tests; develop treatment plans for clients; provide behavioural and other therapy; help clients understand themselves; observe behaviour and emotional responses; support self-development and problem solving; advise on managing stress and emotions
Lexical hints (may be wrong, ignore if they are): 2632 ICT Support and Test Engineers | 2233 Training and Development Professionals | 4117 Welfare Support Workers

### T00459 — Clinical nurse specialist
Also called: Clinical nurse leader | clinical nurse team leader | clinical nurse coordinator | clinical nurse manager | hospital matron | principal nurse | staff nurse
Description: Clinical nurse specialists provide specialised patient care and consultation services in hospitals, clinics and other health facilities. They may manage specialised nursing staff.
Work activities: oversee patient care; develop nursing policies and standards; assess patients; develop medical treatment plans; oversee medical staff; train nurses and other medical professionals; educate patients and colleagues; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 2543 Nurse Managers | 1112 General Managers | 1399 Other Specialist Managers

### T01055 — Clinical physiologist
Also called: Cardiac physiologist | renal physiologist | dialysis technician | physiologist | sleep physiologist | respiratory physiologist | exercise physiologist
Description: Clinical physiologists use specialised equipment to investigate how patients’ body systems and organs are working, so they can be diagnosed and treated.
Work activities: operate diagnostic or therapeutic medical instruments or equipment; conduct diagnostic tests to determine patient health; test patient heart or lung functioning; monitor patients to detect health problems; monitor patient progress or responses to treatments; prepare reports summarising patient diagnostic or care activities; research topics in area of expertise
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00250 — Clinical psychologist
Also called: Registered psychologist | psychologist
Description: Clinical psychologists diagnose, treat and work to prevent a range of psychological problems that affect people's behaviour, thoughts and emotions.
Work activities: assess problems and strengths through interviews; carry out mental performance tests; develop treatment plans for clients; provide behavioural therapy; help clients understand themselves; observe behaviour and emotional responses; support self-development and problem solving; advise on managing stress and emotions
Lexical hints (may be wrong, ignore if they are): 2723 Psychologists | 2544 Registered Nurses | 2632 ICT Support and Test Engineers

### T00051 — Clinical research coordinator
Also called: Clinical trials coordinator | clinical research physician | senior study coordinator | research associate | health researcher | research nurse | nurse...
Description: Clinical research coordinators oversee clinical trials and studies. They manage projects, participants and staff, and make sure activities meet industry guidelines.
Work activities: manage clinical trials and research projects; make sure health standards are met; manage trial activities and timetables; report on trial progress and results; collect information from trial participants; work with health and research teams; talk to government and health groups; share updates with board members
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 2542 Nurse Educators and Researchers | 2543 Nurse Managers

### T00897 — Clothing and textile presser
Also called: Presser | ironer | drycleaner
Description: Clothing and textile pressers use press machines, blocks and hand irons to shape or remove wrinkles from clothing, fabric and textiles.
Work activities: press and steam clothes; use specialised irons, steamers and pressing machines; inspect clothes for stains or faults; prepare fabrics for processing or production; mark garments with identifying information; maintain equipment; prepare finished items for shipment; package items for storage or delivery
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 1335 Production Managers | 7119 Other Machine Operators

### T00953 — CNC machine operator
Also called: CNC machinist | CNC machine operator | CNC operator | CNC machinist setter operator | CNC setter operator | CNC lathe operator | CNC operator solid timber...
Description: CNC (computer numerically controlled) machine operators use computer-controlled machines to make parts and tools.
Work activities: operate CNC machines to make parts; study drawings to follow instructions; mount tools onto the CNC machine; mount materials onto the CNC machine; enter commands and settings into machines; monitor machines; monitor lubrication during machining; measure finished parts
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00954 — CNC machine programmer
Also called: CNC programmer | CAD CAM specialist | CNC and CAM technician | CNC programmer machinist | CNC machinist setter | CNC programmer solid timber joinery
Description: CNC (computer numerically controlled) machine programmers develop and install computer software programmes to control machines.
Work activities: programme CNC machines to make parts; plan machining steps and job sequence; study drawings to understand specifications; calculate size and cutting measurements; set machine speeds and settings; choose tools and machines for jobs; enter instructions into machines; run test jobs
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 2613 Software and Applications Programmers | 3112 Medical Technicians

### T01066 — Coachbuilder and trimmer
Also called: Motor home manufacturer | vehicle body builder | vehicle upholsterer | caravan builder | metal coach builder
Description: Coachbuilders and trimmers manufacture and assemble buses, motorhomes and other vehicles, and install fittings and upholstery.
Work activities: build vehicle frames; assemble parts for vehicle frames; cut, shape, glaze and spray-paint metal; install electrical wiring; fit lifts or refrigeration equipment to vehicles; repair, replace and adjust frames and parts; install or repair vehicle coverings
Lexical hints (may be wrong, ignore if they are): 6213 Motor Vehicle and Vehicle Parts Salespersons | 3243 Vehicle Painters | 3212 Motor Mechanics

### T00811 — Collision repair technician
Also called: Panelbeater | automotive refinisher | automotive body repairer
Description: Collision repair technicians repair, replace and refinish damaged vehicle bodies and parts. They may do structural and interior repairs.
Work activities: repair damaged vehicle bodies and panels; remove dents from damaged vehicles; cut materials to fit repair areas; weld metal parts during repairs; smooth surfaces before painting; paint repaired vehicle surfaces; install replacement vehicle parts; protect nearby areas during repairs
Lexical hints (may be wrong, ignore if they are): 3241 Panelbeaters | 3112 Medical Technicians | 3211 Automotive Electricians

### T00595 — Commercial cleaner
Also called: Hospital cleaner | office cleaner | commercial cleaner | trauma cleaner | industrial cleaner | window cleaner | street cleaner
Description: Commercial cleaners clean buildings and facilities like offices, apartments, schools and hospitals.
Work activities: clean offices, buildings and shared spaces; clean floors, walls and surfaces; empty bins and dispose of rubbish; clean furniture and workplace equipment; prepare and use cleaning products safely; check areas are safe and tidy; work with team members on cleaning tasks; clean and maintain cleaning equipment
Lexical hints (may be wrong, ignore if they are): 8112 Commercial Cleaners | 8116 Other Cleaners | 5121 Office Managers
