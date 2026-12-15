# Crosswalk batch 8 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_08.json`. No prose around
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

### T00431 — Dentist
Also called: General dentist | dental practitioner | dental surgeon
Description: Dentists study and treat diseases, injuries and problems of the mouth, teeth, gums and jaw. They also educate patients on how to avoid oral health problems.
Work activities: examine patients’ teeth and gums; identify and treat teeth that need fixing; replace missing teeth with implants; improve how teeth look with treatments; give advice on cleaning of teeth; refer patients to dental specialists or professionals; manage patient dental records; repair and fill damaged teeth
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 2535 Surgeons | 2539 Other Medical Practitioners

### T00466 — Dermatologist
Also called: Skin doctor | skin specialist
Description: Dermatologists screen, diagnose and treat diseases and disorders related to skin, hair and nails. They may perform medical and dermatological surgery.
Work activities: treat skin, hair and nail conditions; diagnose and remove skin cancers; prescribe creams and medications; perform dermatological surgery; order medical tests; educate patients on preventative care; work with other medical professionals; record patient medical histories
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 4234 Special Care Workers | 2539 Other Medical Practitioners

### T00708 — Desktop publisher
Also called: Web publisher | desktop publisher | desktop publishing operator
Description: Desktop publishers prepare and design print and digital publications. They may use software to design layouts, and edit graphics and text.
Work activities: create layouts for printed documents; format text, images and graphics; proofread documents for accuracy; use publishing and design software; check documents meet quality standards; enter and update document information; read instructions for publishing projects; choose images, fonts and resources
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 2612 Multimedia Specialists and Web Developers

### T00557 — Detective
Also called: Police inspector | drug squad detective | fraud squad detective | police detective | internal investigation officer | police detective | detective constable
Description: Detectives investigate suspected crimes. They may do interviews, monitor criminal activities, search for suspects and missing persons, examine evidence and write reports.
Work activities: investigate and solve crimes; examine crime scenes and gather evidence; analyse crime scene evidence; interview people to investigate crimes; work with other officers and emergency workers; testify in court; write detailed legal reports; monitor illegal activity
Lexical hints (may be wrong, ignore if they are): 4413 Police | 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers

### T00883 — Die caster
Also called: Die casting machine operator | die cast operator
Description: Die casters use metal moulds and core-making machines to mould and cast metal parts or products.
Work activities: cast metal parts using moulds; operate die casting machines; adjust temperatures of molten metal; check machine gauges; monitor machines to prevent defects; inspect cast parts for quality; measure parts; apply lubricants to moulds and parts
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00814 — Diesel mechanic
Also called: Heavy diesel mechanic | diesel technician | diesel motor mechanic | diesel fitter
Description: Diesel mechanics service and repair buses, trucks and other heavy vehicles and machinery.
Work activities: service diesel vehicles; repair diesel vehicles; test engines to make sure they work; adjust parts to improve performance; lubricate engines and moving parts; drive vehicles to check for problems; use hoists and lifting equipment; record repair and maintenance work
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 8994 Motor Vehicle Parts and Accessories Fitters | 3112 Medical Technicians

### T00436 — Dietitian
Also called: Clinical dietitian | registered dietitian
Description: Dietitians provide advice and counselling about diet, food and nutrition to people and communities based on scientific evidence. They may design nutrition plans to support health and wellbeing.
Work activities: analyse patient data to determine patient needs or treatment goals; monitor nutrition related activities of individuals or groups; analyse laboratory findings; provide health and wellness advice to patients, programme participants, or caregivers; interpret cultural or religious information for others; collaborate with health care professionals to plan or provide treatment; compile data or documentation; create new recipes or food presentations
Lexical hints (may be wrong, ignore if they are): 2544 Registered Nurses | 2511 Nutrition Professionals | 5412 Information Officers

### T00142 — Digital forensics analyst
Also called: Incident response specialist | electronic crime analyst | cyber crime analyst | cyber crime investigator | information security analyst | cyber security and...
Description: Digital forensics analysts investigate computer and internet crimes by recovering information from digital devices and networks. They may examine evidence and report findings to police.
Work activities: investigate cyber crimes; recover data from digital devices and networks; analyse digital evidence; write reports for police; analyse network, computer and data security; maintain legal knowledge; write technical documents; maintain computer software and equipment
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 3423 Electronics Trades Workers | 2249 Other Information and Organisation Professionals

### T00659 — Direct sales representative and street vendor
Also called: Direct sales representative | direct sales consultant | door-to-door sales representative | street vendor
Description: Direct sales representatives and street vendors sell and show goods or services directly to customers in their homes, at markets and on the street.
Work activities: talk to customers about products; show customers how products work; answer customer questions; take orders from customers; process sales and payments; find new customers; promote products to customers; arrange product delivery
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 6211 Sales Assistants (General) | 2254 Technical Sales Representatives

### T00398 — Director
Also called: Film director | television director | theatre director | entertainment director | stage director | movie director
Description: Directors control the creation of film, television, radio and stage productions. They direct cast and crew members and work with others to achieve an artistic vision.
Work activities: direct film, television, radio and stage productions; study, edit and interpret scripts; give guidance to actors performing roles; manage actors, film crew and production staff; work with others on technical requirements; make final artistic production decisions; develop creative ideas; work with casting directors to find actors
Lexical hints (may be wrong, ignore if they are): 2123 Film, Television, Radio and Stage Directors | 1111 Chief Executives and Managing Directors | 1335 Production Managers

### T00694 — Dispatcher
Also called: Transport dispatcher | dispatcher coordinator | warehouse dispatcher
Description: Dispatchers schedule and send out people and vehicles to transport materials, equipment, freight or passengers to locations like residential or business delivery addresses.
Work activities: coordinate workers, vehicles and daily operations; schedule jobs and work activities; prepare staff work schedules; communicate with drivers and workers; use radios and communication systems; track deliveries, vehicles and materials; help solve customer problems; choose resources for different jobs
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 2312 Marine Transport Professionals | 5912 Transport and Despatch Clerks

### T00514 — Dispensing optician
Description: Dispensing opticians fit glasses or contact lenses prescribed to people by an optometrist or ophthalmologist. They also assemble and repair frames and eyewear.
Work activities: check people's vision; do eye health checks; help customers choose glasses; assemble and repair frames; fit vision aids to customers; conduct pre-tests for optometrists; advise people how to care for glasses; record patient medical histories
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 4234 Special Care Workers | 2539 Other Medical Practitioners

### T00301 — Dispute resolution professional
Also called: Mediator | arbitrator | adjudicator | litigator | negotiator | appeals adviser | disputes referee
Description: Dispute resolution professionals help people and workplaces resolve conflict, legal disputes and claims.
Work activities: mediate personal and workplace conflicts; make decisions in legal cases; direct courtroom activities; prepare written legal decisions; authorise payments to settle disputes; hold hearings to investigate legal issues; research legal materials to help decision making; analyse legal information on public record
Lexical hints (may be wrong, ignore if they are): 2491 Education Advisers and Reviewers | 4516 Tourism and Travel Advisers | 2223 Financial Investment Advisers and Managers

### T00842 — Diver
Also called: Commercial diver | recreational diving instructor | aquaculture diver | search and rescue diver | underwater salvage worker
Description: Divers use underwater equipment to work on undersea structures and in fisheries, and in search and rescue operations and scientific research. They may teach recreational diving.
Work activities: use diving gear to work underwater; inspect diving gear and underwater equipment; test diving equipment; communicate with others about diving work; gather information about underwater conditions; maintain diving equipment and tools; clean tools and diving equipment; supervise other divers
Lexical hints (may be wrong, ignore if they are): 8112 Commercial Cleaners | 4521 Fitness Instructors | 4523 Sports Coaches, Instructors and Officials

### T00446 — Diversional and recreational therapist
Also called: Dance therapist | hydrotherapist | play therapist | diversional therapist | recreational therapist | activities coordinator | lifestyles coordinator
Description: Diversional and recreational therapists help people of all ages and abilities take part in activities that improve and support wellbeing.
Work activities: gather medical information from patient histories; collect medical information from patients, family members, or other medical professionals; treat patients using psychological therapies; monitor and record patient progress or responses to treatments; develop treatment plans that use non-medical therapies; record patient medical histories; collaborate with health care professionals to plan or provide treatment; train patients, family members, or caregivers in techniques for managing disabilities or...
Lexical hints (may be wrong, ignore if they are): 4113 Diversional Therapists | 2524 Occupational Therapists | 4116 Massage Therapists

### T00409 — DJ
Also called: Disc jockey | radio DJ | nightclub DJ | mobile DJ | turntablist
Description: DJs play and mix recorded music at nightclubs, concerts, festivals, special events and on radio stations.
Work activities: play and mix recorded music; set up electronic equipment; work with event organisers; host radio programmes; tour nationally and internationally; host events and concerts; edit audio and video recordings; create music playlists for events
Lexical hints (may be wrong, ignore if they are): 7219 Other Mobile Plant Operators | 2123 Film, Television, Radio and Stage Directors | 1493 Conference and Event Organisers

### T00824 — Door technician
Also called: Garage door installer | security door installer | door repair technician
Description: Door technicians install, service and repair mechanical doors and automatic door mechanisms.
Work activities: install and service doors; repair doors; replace worn and broken door parts; move doors, tools and materials safely; check sites before beginning work; order replacement parts and materials; record installation and repair work; talk to customers about door issues
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00770 — Drainage labourer
Also called: Assistant drainlayer | plumber’s assistant | sewerage and stormwater labourer
Description: Drainage labourers do basic tasks to help drainlayers maintain drainage, sewerage and stormwater systems.
Work activities: assist drainage pipe and plumbing installation; maintain drainage pipes and fittings; move drainage materials where needed; measure pipes and installation areas; drill holes in construction materials; cut openings for drainage pipes; cut metal parts for pipe installation; clean tools and drainage work areas
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 3341 Plumbers | 8211 Building and Plumbing Labourers

### T00756 — Drainlayer
Also called: Pipefitter | plumber
Description: Drainlayers install, alter and repair pipes for water mains, sewers and drains.
Work activities: install plumbing and piping; repair and maintain drainage systems; mark locations for pipes and drains; cut pipes and metal parts correctly; spread soil and sand around pipes; apply sealants and adhesives to pipes; use hand tools for drainage work; make sure work meets building standards
Lexical hints (may be wrong, ignore if they are): 3341 Plumbers | 8211 Building and Plumbing Labourers | 3129 Other Building and Engineering Technicians

### T01009 — Dredge operator
Also called: Dredger
Description: Dredge operators excavate waterways to remove sand, gravel and other materials by using suction, scooping, digging or lifting equipment.
Work activities: control dredges; remove sand, gravel and other materials; use cranes and hoists to lift materials; measure depth and size of work areas; check machines and equipment for safety; guide others to move materials safely; keep work areas clean and clear
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7121 Crane, Hoist and Lift Operators

### T00788 — Driller
Also called: Non-hydrocarbon driller | hydrocarbon driller | bore driller | raise drill operator | drill operator | exploration driller | geotech driller
Description: Drillers assemble and operate drilling rigs and related equipment to test for and extract minerals, liquids, and gases in the Earth.
Work activities: use drilling machines and equipment; install drilling equipment at work sites; operate pumps and air compressors; measure drilling areas and work sites; move heavy equipment using cranes; pour drilling materials into drill holes; repair drilling equipment parts; record drilling activity
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7122 Drillers, Miners and Shot Firers

### T00367 — Driving instructor
Also called: Driving teacher | driver trainer | driving tutor | motorcycle instructor | driver education teacher
Description: Driving instructors teach people how to drive, defensive driving skills and road safety.
Work activities: teach students to drive different vehicles; assess practical skills; help students get different licences; set learning goals; teach road code theory; conduct tests and exams; give customer service advice; teach road-worthiness checks
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 1344 Other Education Managers | 4521 Fitness Instructors

### T00748 — Drywall and ceiling tile installer
Also called: Plasterboard fixer and stopper | interior fixer and finisher | interior linings installer | fibrous plasterer | drywall lasterer
Description: Drywall and ceiling tile installers secure plasterboard and ceiling panels to walls and ceilings in building interiors.
Work activities: install drywall and ceiling tiles; measure walls and ceiling spaces; mark cutting and installation points; cut drywall, wood and metal pieces; cut openings for lights and vents; install wall trims and ceiling panels; check walls and ceilings are straight; fit building fixtures into place
Lexical hints (may be wrong, ignore if they are): 3332 Plasterers | 3321 Floor Finishers | 8214 Insulation and Home Improvement Installers

### T00039 — Early childhood education manager
Also called: Daycare centre manager | preschool manager | daycare manager | kindergarten manager | preschool manager | childcare centre manager | ECE centre manager
Description: Early childhood education managers oversee teaching programmes and other activities in early childhood centres. They manage resources and staff, and work with children and parents.
Work activities: manage teachers and other staff; oversee teaching and learning programmes; make sure children are safe and happy; run workshops for parents and caregivers; train teachers and staff; check on staff wellbeing; plan daily activities for children; follow programmes and regulations
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1344 Other Education Managers | 1399 Other Specialist Managers

### T00346 — Early childhood teacher
Also called: Kindergarten teacher | ECE teacher | daycare teacher | early learning teacher | preschool teacher | playcentre supervisor | creche teacher
Description: Early childhood teachers support tamariki to learn and develop new skills in kindergartens, childcare centres, kōhanga reo and other early learning settings.
Work activities: look after young children; teach students life skills and values; provide for students' basic needs; set up classroom materials and equipment; plan educational and entertainment activities; change teaching styles for different students; set rules for student behaviour; help student's resolve problems and conflict
Lexical hints (may be wrong, ignore if they are): 2411 Early Childhood (Pre-primary School) Teachers | 6215 Retail Supervisors | 2412 Primary School Teachers

### T00241 — Ecologist
Also called: Soil ecologist | freshwater ecologist | marine ecologist | industrial ecologist | environmental scientist
Description: Ecologists study animals and plants in natural environments. They monitor and report on the impact of human activities on these environments.
Work activities: identify sustainable practices; monitor how human activity affects nature; develop sustainable industrial and development methods; research impacts of environmental conservation initiatives; prepare environmental reports; share research findings; advise people about environmental management and conservation; review scientific articles
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2312 Marine Transport Professionals | 2513 Occupational and Environmental Health Professionals

### T00246 — Economist
Also called: Economic forecaster | social scientist | financial expert | economic analyst | financial analyst | research economist | economic market analyst
Description: Economists research and analyse financial, labour and trade markets, and comment on economic events.
Work activities: research financial, labour, and trade markets; make predictions about money, politics and society trends; share information; advise people and businesses about policies and operations; explain rules and regulations; prepare scientific and technical reports and presentations; supervise trainees; teach social sciences students
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 2221 Financial Brokers

### T00415 — Editor
Also called: Copy editor | website editor | news editor | publications editor | book editor | sub editor | magazine editor
Description: Editors oversee the editing of written material. They may review proposals and drafts for publication, and manage editorial staff.
Work activities: edit written materials; verify accuracy of data; determine presentation subjects or content; coordinate activities of production personnel; write informational material; manage content of broadcasts or presentations; discuss production content and progress with others; design layouts for print publications
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 2249 Other Information and Organisation Professionals | 7123 Engineering Production Workers

### T00251 — Educational psychologist
Also called: Psychologist | learning and development psychologist
Description: Educational psychologists design strategies to help students and school staff deal with behavioural, social and educational issues. They provide counselling and treatment plans.
Work activities: design psychological and educational treatment programmes; give advice about educational matters; develop educational programmes; counsel people on mental health and achievement; conduct scientific research of organisational behaviour; collect information through surveys and observation; interpret research or operational data; prepare scientific reports and presentations
Lexical hints (may be wrong, ignore if they are): 2723 Psychologists | 2233 Training and Development Professionals | 2724 Social Professionals

### T00004 — Elected government representative
Also called: Member of Parliament (MP) | government minister | councillor | community board member | mayor
Description: Elected government representatives develop, introduce or make laws and policies at local, regional and national levels.
Work activities: represent people in policies and decisions; study reports and proposals; present and vote on new laws; attend meetings and public events; work with officials on policies; oversee changes in rules or laws; respond to complaints and public petitions; approve spending for public projects
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 2254 Technical Sales Representatives | 2726 Welfare, Recreation and Community Arts Workers
