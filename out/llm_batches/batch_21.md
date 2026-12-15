# Crosswalk batch 21 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_21.json`. No prose around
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

### T00234 — Physicist
Also called: Medical physicist | astrophysicist | biophysicist | geophysicist | nuclear physicist | physical scientist | physics researcher
Description: Physicists study physical events and develop ways to apply physical laws and theories like developing and using medical treatment techniques.
Work activities: study physical laws and theories; solve maths problems; use lab and field equipment; analyse science data; create theories and models; research environmental impacts of activities; prepare reports and presentations; write proposals and applications
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2346 Medical Laboratory Scientists | 2343 Environmental Scientists

### T00444 — Physiotherapist
Also called: Physio | physical therapist
Description: Physiotherapists assist people to regain strength, movement and function after an injury, disability or health condition. They may advise on how to prevent injuries.
Work activities: develop medical treatment plans; examine patients to assess general physical condition; analyse patient data to determine patient needs or treatment goals; record patient medical histories; enter patient or treatment data into computers; monitor patient progress or responses to treatments; evaluate patient outcomes to determine effectiveness of treatments; collaborate with health care professionals to plan or provide treatment
Lexical hints (may be wrong, ignore if they are): 2525 Physiotherapists | 2524 Occupational Therapists | 4113 Diversional Therapists

### T00535 — Physiotherapy assistant
Also called: Physio assistant | physical therapy assistant | physiotherapist aide | rehabilitation assistant | chiropractic assistant
Description: Physiotherapy assistants work with physiotherapists to help people recover from illness and injuries and manage health conditions.
Work activities: assist patients with therapeutic exercises; maintain clean and tidy work spaces; educate patients on injury management and prevention; maintain clinical records; prepare exercise and mobility equipment; assess patients' physical abilities; monitor and record patient progress; teach whānau and family management techniques
Lexical hints (may be wrong, ignore if they are): 2525 Physiotherapists | 4221 Education Aides | 2349 Other Natural and Physical Science Professionals

### T01134 — Picture framer

### T00746 — Pile driver operator
Also called: Pile driver | pile mover | pile driller operator
Description: Pile driver operators use machines to hammer concrete, steel or timber piles into the ground to provide foundation support for buildings and other structures.
Work activities: drive piles deep into the ground; operate heavy pile driving machinery; position piles in correct locations; inspect machinery and tools before work; monitor pile driving; measure pile depths and alignment; maintain pile driving equipment; clean machinery and work areas
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7321 Delivery Drivers | 7213 Forklift Drivers

### T00256 — Planner
Also called: Urban planner | regional planner | infrastructure planner | urban designer | resource consent planner | planning adviser | transport planner
Description: Planners design plans and strategies for physical, environmental, social and economic development of urban and rural areas.
Work activities: design plans for urban and rural areas; explain plans to the public; help people with community environmental issues; provide business advice; check plans for environmental impact; check how policies affect the environment; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 2326 Urban and Regional Planners | 2311 Air Transport Professionals | 2231 Human Resource Professionals

### T01382 — Plant and machinery valuer
Also called: Asset valuer | equipment appraiser | machinery valuation specialist | industrial asset valuer | fixed asset valuer | infrastructure and machinery assessor
Description: Plant and machinery valuers estimate the value of property like equipment, buildings and other assets used in factories, airports, ports and local services.
Work activities: check value of machinery and equipment; look at condition of equipment; research prices and market demand; work out value and replacement costs of equipment; write reports to show equipment value; check asset values for insurance purposes; help with insurance claims and renewals; follow valuation rules and standards
Lexical hints (may be wrong, ignore if they are): 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators | 7219 Other Mobile Plant Operators

### T00760 — Plasterer
Also called: Exterior plasterer | interior plasterer | solid plasterer
Description: Plasterers prepare and apply plaster, cement, stucco or similar coatings to interior or exterior walls and surfaces.
Work activities: apply plaster to walls and surfaces; prepare surfaces before plastering work; mix plaster and other building materials; create smooth or textured surface finishes; protect nearby surfaces from plaster damage; mark areas for plastering work; assemble scaffolding and temporary work platforms; estimate materials needed for plastering jobs
Lexical hints (may be wrong, ignore if they are): 3332 Plasterers | 3129 Other Building and Engineering Technicians | 8211 Building and Plumbing Labourers

### T00757 — Plumber
Also called: Drainlayer
Description: Plumbers assemble, install and repair water and air systems.
Work activities: install and join water pipes and fittings; measure, cut and shape pipes for plumbing; set out and install water systems; install and repair hot water systems; install and maintain drainage systems; replace or repair damaged pipes; install plumbing fixtures and gas appliances; install and repair roofing and spouting
Lexical hints (may be wrong, ignore if they are): 3341 Plumbers | 1331 Construction Managers | 2311 Air Transport Professionals

### T00441 — Podiatrist
Description: Podiatrists diagnose and treat foot, ankle and lower limb diseases, injuries and disorders. They may prescribe rehabilitation exercises and orthotics.
Work activities: operate on patients to treat conditions; analyse test data or images to inform diagnosis or treatment; diagnose medical conditions; prescribe treatments or therapies; prescribe orthotics and assistive medical devices or related treatments; treat chronic diseases or disorders; advise patients on preventive care techniques; refer patients to other health care practitioners or health resources
Lexical hints (may be wrong, ignore if they are): 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers | 3112 Medical Technicians

### T00562 — Police officer
Also called: Constable | community police officer | highway patrol officer | dog handler | sergeant | officer in charge
Description: Police officers help keep communities safe by protecting people and property, preventing and investigating crime, arresting offenders and maintaining public order.
Work activities: patrol on foot or by car; help people in emergencies; investigate crimes and disturbances; search for and arrest suspects; interview people and take statements; write reports on incidents; give evidence in court; direct traffic when needed
Lexical hints (may be wrong, ignore if they are): 4413 Police | 8911 Freight and Furniture Handlers | 2726 Welfare, Recreation and Community Arts Workers

### T01064 — Policy analyst
Also called: Policy adviser
Description: Policy analysts do research and analyse information to develop or provide advice on government or industrial policies.
Work activities: research policy; analyse information; develop and review laws and policies; provide guidance to government; exchange information; draft documents; write reports; present research results
Lexical hints (may be wrong, ignore if they are): 2244 Intelligence and Policy Analysts | 1324 Policy and Planning Managers | 2247 Management and Organisation Analysts

### T00260 — Political scientist
Also called: Political analyst | political science researcher | legislative analyst
Description: Political scientists study political systems. They research and analyse political ideas, governments, policies, political trends and related issues.
Work activities: study and develop political systems; research social issues; predict economic, political and social changes; check projects and public policies; advise people on government policy and rules; interpret research information and data; prepare reports and presentations; teach tertiary students
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 2343 Environmental Scientists | 2346 Medical Laboratory Scientists

### T00697 — Postal delivery worker
Also called: Postie | delivery agent | mail carrier | mail deliverer | postal delivery officer | mail delivery person | leaflet deliverer
Description: Postal delivery workers sort and deliver mail and parcels to homes and businesses.
Work activities: deliver mail and parcels to people; sort mail before delivery; drive delivery vehicles; send mail to correct destinations; get proof parcels were delivered; provide delivery notifications to people; enter delivery information into computer systems; complete paperwork and office tasks
Lexical hints (may be wrong, ignore if they are): 5612 Couriers and Postal Deliverers | 7321 Delivery Drivers | 6121 Real Estate Sales Agents

### T00696 — Postal service worker
Also called: Post office assistant | postal service assistant | post office clerk
Description: Postal service workers sell stamps, money orders, postal stationery and packaging in post offices.
Work activities: sell postal products; assist people with packaging parcels; weigh parcels; calculate shipping costs; talk to customers; collect payments for postal services; check shipping forms and documents; prepare mail and parcels for sending
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5121 Office Managers | 4518 Other Personal Service Workers

### T00053 — Postal services manager
Also called: Post shop manager | post office manager | mail delivery manager | mail manager | service operations manager | postal services supervisor
Description: Postal services managers oversee the daily operations of mail processing and delivery, and manage staff.
Work activities: manage mail processing and deliveries; plan staff timetables and assign work; oversee company services and projects; solve customer problems; check how well staff are working; train staff to do their jobs; choose and hire new staff; write reports on work progress
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5121 Office Managers

### T00920 — Power plant operator
Also called: Generation technician | generation controller | energy and chemical plant operator | panel operator | field operator
Description: Power plant operators control and maintain machinery to generate electricity from hydroelectric, geothermal, wind and other energy sources.
Work activities: control machinery to generate energy; operate energy production equipment; monitor equipment for problems; adjust controls to keep systems running; operate pumps to control liquid flow; lubricate equipment to prevent wear; record power production information; communicate with workers during operations
Lexical hints (may be wrong, ignore if they are): 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators | 7219 Other Mobile Plant Operators

### T00806 — Power station and substation electrical technician
Also called: Power technician | substation maintainer | high voltage specialist technician | electrical fitter | power station electrician | power system technician | high...
Description: Power station and substation electrical technicians inspect, test, service and repair high voltage electrical equipment used in generating stations and substations.
Work activities: inspect high voltage electrical systems; test high voltage electrical systems for safety; analyse test results to find problems; repair electrical wiring, circuits and equipment; control power connections during maintenance; record repairs and maintenance work; read technical instructions and diagrams; communicate with workers during repairs
Lexical hints (may be wrong, ignore if they are): 3411 Electricians | 2333 Electrical Engineers | 3123 Electrical Engineering Draftspersons and Technicians

### T00919 — Power system operator
Also called: Power system coordinator | system coordinator | electricity operations controller | power systems technician
Description: Power system operators control the flow of electricity from generating stations.
Work activities: control electricity flow; monitor systems to keep power stable; operate energy flow equipment; adjust controls to balance energy flow; inspect equipment to ensure it works; monitor the weather and other external factors; plan operating steps; communicate with workers and other power stations
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 3112 Medical Technicians

### T00264 — Precision agriculture technician
Also called: Precision agriculture specialist
Description: Precision agriculture technicians use information technologies to collect precise agricultural data and develop digital tools and applications for the agriculture industry.
Work activities: collect and analyse geographical and geological data; use information tools and technology; analyse environmental data; improve ways to grow crops; Improve farming methods; create maps and models; adjust technical equipment; maintain technical equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00893 — Prepress technician
Also called: Graphic prepress worker | prepress operator
Description: Prepress technicians format and proof text and graphic files to prepare them for printing.
Work activities: prepare text and images for printing; use prepress and print equipment; check files meet print requirements; enter print settings into machines; select printing equipment; monitor output to prevent errors; inspect images and proofs for quality; measure prints for size
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00872 — Press machine operator
Also called: Press brake operator | CNC press operator
Description: Press machine operators use machines to press, cut, shape or straighten metal and plastic materials.
Work activities: use machines to press metal and plastic; set guides so material stays in place; mount tools and dies on machines; monitor press machines for problems; inspect pressed parts; measure parts to check correct size; record production information; inspect press machines for faults
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00350 — Primary school teacher
Also called: Intermediate school teacher | school teacher | teacher | pouako kura kaupapa Māori
Description: Primary school teachers teach new skills to students aged between 5 and 13 in primary and intermediate schools.
Work activities: plan lessons and teach students; encourage students; set learning objectives; give students advice and guidance; set rules for student behaviour; collaborate with other teachers; use different teaching methods; change teaching styles for different students
Lexical hints (may be wrong, ignore if they are): 2412 Primary School Teachers | 2413 Middle School Teachers or Intermediate School Teachers | 2414 Secondary School Teachers

### T00895 — Print finisher
Also called: Print finisher operator | printer's assistant | book binder | binder | bindery operator | bindery worker | book finisher
Description: Print finishers trim, fold, glue and bind books and other printed material.
Work activities: bind books and printed materials; inspect printed items for quality; study printing instructions; mount paper and materials onto machines; trim excess paper from printed items; operate finishing machines; monitor machines for problems; lubricate machines to keep them running
Lexical hints (may be wrong, ignore if they are): 3923 Printers | 3321 Floor Finishers | 7119 Other Machine Operators

### T00894 — Printer
Also called: Offset printer | digital printer | screen printer | reel-fed printer
Description: Printers use mechanical or digital printing presses to produce text and graphics on paper and other materials.
Work activities: operate printing presses and machines; use photo and digital print equipment; load paper and materials into presses; adjust controls for ink and paper flow; monitor machines to ensure proper printing; inspect printed items for quality; check print samples; read work orders for print requirements
Lexical hints (may be wrong, ignore if they are): 3923 Printers | 7119 Other Machine Operators | 7113 Paper and Wood Processing Machine Operators

### T00566 — Private investigator
Also called: PI | private detective | private eye | investigator
Description: Private investigators gather information about people or organisations on legal, financial and personal matters. They may investigate suspected crimes, locate missing items and persons, and verify people's backgrounds and statements.
Work activities: investigate suspicious activities; do surveillance to gather evidence; interview people to collect information; search public and court records for information; check for criminal history and civil judgments; write investigation reports; collect and document evidence; work with police when needed
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 5996 Insurance Investigators, Loss Adjusters and Risk Surveyors | 2249 Other Information and Organisation Professionals

### T00365 — Private teacher
Also called: Art teacher | dance teacher | drama teacher | music teacher | maths tutor | language tutor | private tutor | piano teacher | music instructor
Description: Private teachers teach practical skills, hobbies and crafts to individuals or groups for recreation purposes.
Work activities: plan lessons and teach students; teach practical skills, hobbies and crafts; assess student’s strengths and weaknesses; create individual educational plans for students; plan games and activities; manage different student learning needs; prepare students for tests and exams; encourage students
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 4521 Fitness Instructors | 2412 Primary School Teachers

### T00292 — Probation officer
Also called: Parole officer | community corrections officer | corrections officer | parole board member | periodic detention officer | probation worker
Description: Probation officers supervise offenders serving community sentences. They help people released from prison to find work and educational opportunities and other support.
Work activities: help people released from prison re-enter society; find educational and work opportunities for people; supervise offenders doing community service; monitor people’s health and behaviour; counsel people with substance abuse issues; arrange physical and mental health support services; collect client information; maintain records
Lexical hints (may be wrong, ignore if they are): 2726 Welfare, Recreation and Community Arts Workers | 4411 Defence Force Members - Other Ranks | 5412 Information Officers

### T00397 — Producer
Also called: Film and TV producer | music producer | theatre producer | creative content producer | radio producer | media producer | production assistant
Description: Producers plan and make films, TV, music, theatre, digital content and other creative productions. They may develop and present ideas and manage people and budgets.
Work activities: make film, television and other productions; coordinate production and set activities; manage actors, film crew and contractors; study scripts to determine project needs; create project budgets; work with artistic professionals; book and coordinate contractors; communicate with clients
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 2123 Film, Television, Radio and Stage Directors

### T00859 — Product assembler
Also called: Aluminium joiner | electrical and electronic goods assembler | machinery assembler | metal and wooden goods assembler | coil winder
Description: Product assemblers put together parts of metal products, machinery, electrical and electronic equipment, telecommunications equipment, joinery products and other goods.
Work activities: assemble products and equipment; assemble electrical components; check finished products for quality; package products; read work orders; record production information; maintain tools and assembly equipment; plan work steps for production runs
Lexical hints (may be wrong, ignore if they are): 8322 Product Assemblers | 2333 Electrical Engineers | 3423 Electronics Trades Workers
