# Crosswalk batch 27 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_27.json`. No prose around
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

### T00801 — Telecommunications technician
Also called: Fibre technician | communications technician | radio communications technician | telecommunications cable jointer | cabler
Description: Telecommunications technicians install and maintain electronic equipment, communications networks and internet supply systems.
Work activities: install telecommunications equipment and systems; inspect communication equipment for problems; test electrical circuits and communication systems; install wiring to connect equipment; assemble electrical and communication components; climb poles and structures for repairs; travel to sites for installations; explain equipment use to customers
Lexical hints (may be wrong, ignore if they are): 3424 Telecommunications Trades Workers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00658 — Telemarketer
Also called: Phone sales consultant | phone sales representative | telemarketing representative | outbound telemarketer
Description: Telemarketers make and receive phone calls to sell or organise goods and services for businesses and organisations.
Work activities: call potential customers about products; explain products and services; answer customer questions; find new customers to contact; book appointments with interested customers; keep customer records up to date; answer phone calls and provide information; create sales scripts and materials
Lexical hints (may be wrong, ignore if they are): 6393 Telemarketers | 6211 Sales Assistants (General) | 6113 Sales Representatives

### T01001 — Temporary traffic management specialist
Also called: Site traffic management specialist | STMS | site traffic management supervisor | temporary traffic management worker | TTM manager | TTM mobile supervisor
Description: Temporary traffic management specialists manage traffic in temporary situations like construction zones, special events, road maintenance and emergencies.
Work activities: manage traffic for temporary zones and events; plan road layouts and lane closures; prepare and share temporary traffic plans; find ways to improve traffic flow; set up road signs and lines; check traffic speed and safety; record roadworks and site information; supervise road crews and workers
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1331 Construction Managers

### T00041 — Tertiary education manager
Also called: Dean | deputy dean | faculty head | academic director | academic manager | general manager education delivery | lead education adviser
Description: Tertiary education managers oversee student services, academic staff and research at universities, Te Pūkenga, wānanga and other tertiary education providers.
Work activities: manage education services and support teams; set learning goals and teaching rules; check on staff wellbeing; recruit and hire new staff; plan lessons and study programmes; suggest programme improvements; create and check student assessments; train teachers and staff
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1344 Other Education Managers | 1399 Other Specialist Managers

### T00308 — Tertiary lecturer
Also called: Lecturer | university lecturer | vocational education lecturer | senior lecturer
Description: Tertiary lecturers teach at universities, wānanga, polytechnics and other post-secondary education providers.
Work activities: plan and give lectures; develop courses; supervise postgraduate research; lead research groups; give academic advice to students; help lead educational institutions; write research papers, reports and articles; attend conferences
Lexical hints (may be wrong, ignore if they are): 2421 University Lecturers and Tutors | 1344 Other Education Managers | 2422 Vocational Education Teachers or Polytechnic Teachers

### T00380 — Tertiary teaching assistant
Also called: Teaching assistant | academic tutor | university tutor
Description: Tertiary teaching assistants help staff at tertiary institutions by leading discussion groups and preparing and grading exams or papers.
Work activities: assist lecturers and other staff; prepare and supervise tests; tutor students; give academic guidance; mark student work; guide class discussions; supervise laboratory work; create learning materials
Lexical hints (may be wrong, ignore if they are): 2421 University Lecturers and Tutors | 2492 Private Tutors and Teachers | 2346 Medical Laboratory Scientists

### T00132 — Test analyst
Also called: Test engineer | software testing analyst | software tester | quality assurance analyst | quality assurance engineer | security test analyst | tester
Description: Test analysts create and run tests to check for software problems. They record and report any software issues to developers.
Work activities: create and run software tests; analyse software tests to find problems; document software issues; fix software issues; track success of software changes; learn software coding languages; research new tools and technology; keep software up to date
Lexical hints (may be wrong, ignore if they are): 2632 ICT Support and Test Engineers | 2333 Electrical Engineers | 4422 Security Officers and Guards

### T00904 — Textile cutting machine operator
Also called: Fabric cutter | clothing cutter | sample cutter | garment cutter | garment pattern cutter | textile products cutting worker | upholstery cutter
Description: Textile cutting machine operators use machines to cut textiles used for making products like clothing, carpets, curtains and upholstery.
Work activities: use machines to cut textiles; set machine controls for accurate cuts; position patterns on fabric and materials; feed fabric through cutting machines; cut fabrics to required shapes; inspect cut pieces for quality; monitor machine during cutting; programme machines for cutting
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8322 Product Assemblers | 5321 Keyboard Operators

### T00903 — Textile dyeing machine operator
Also called: Textile dyer | textile finisher | bleaching and dyeing machine operator
Description: Textile dyeing machine operators use machines to dye fabric and other materials.
Work activities: use machines to dye fabrics; measure dyes and chemicals; apply dye solutions to equipment; adjust machine temperatures; monitor machines to ensure even colour; run test cycles before full dyeing; inspect dyed textiles for quality; record dyeing and production information
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3321 Floor Finishers | 5321 Keyboard Operators

### T00905 — Textile machine operator
Also called: Warp knitter | flatbed knitter | textile process operator | tufter
Description: Textile machine operators use machines to process yarn or thread into woven and knitted products like woollen clothing, carpets and rope.
Work activities: operate machines to process yarn and thread; make knitted products; feed yarn and fabric into machines; cut fabrics to required sizes; monitor machines to ensure proper operation; inspect products for quality; run test cycles before full production; report equipment repairs and maintenance
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8399 Other Factory Process Workers | 5321 Keyboard Operators

### T00906 — Textile winding machine operator
Also called: Yarn carding and spinning machine operator | winder operator
Description: Textile winding machine operators work with machines that wind natural or synthetic fibres to make products for clothing and other manufacturing industries.
Work activities: operate textile winding machines; feed materials into winding machines; monitor machines; inspect wound textiles; cut fabric and yarn; report faults and maintenance; record production numbers; keep track of materials and supplies
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00613 — Ticket collector and usher
Also called: Usher | ticket collector | cinema usher | theatre usher | ticket taker | venue attendant
Description: Ticket collectors and ushers greet people arriving at entertainment events, check their tickets and help people find their way around the venue.
Work activities: welcome customers and check tickets; help people find their seats; answer customer questions; assist people with seating and disability access; share information about events; help solve customer problems; make sure customers following venue rules; handle disagreements calmly
Lexical hints (may be wrong, ignore if they are): 5993 Debt Collectors | 3611 Animal Attendants and Trainers | 4311 Bar Attendants and Baristas

### T00885 — Toolmaker
Also called: Tool and die maker
Description: Toolmakers make and repair tools, dies, jigs, fixtures and other precision parts and equipment.
Work activities: make tools and precision parts; repair tools; use machines to shape tool parts; grind parts to exact sizes; select metals and materials; inspect tools to check quality; calculate part sizes and measurements; read drawings
Lexical hints (may be wrong, ignore if they are): 3512 Butchers and Smallgoods Makers | 7119 Other Machine Operators | 3126 Safety Inspectors

### T00630 — Tour guide
Also called: Visitor guide | visitor experience host | fishing guide | hunting guide | mountain guide | glacier guide
Description: Tour guides take people on sightseeing tours to places like museums, galleries, nature reserves and public buildings.
Work activities: lead people on sightseeing tours; share information about attractions; welcome customers and tour groups; answer customer questions; keep people safe and informed; handle problems and emergencies; help people follow tour rules; give first aid when needed
Lexical hints (may be wrong, ignore if they are): 4514 Gallery, Museum and Tour Guides | 8992 Deck and Fishing Hands | 5412 Information Officers

### T00569 — Traffic controller
Also called: Traffic management operative | site traffic management specialist | traffic management worker | road maintenance traffic controller | road traffic controller
Description: Traffic controllers guide or control vehicle and pedestrian traffic at places like streets, schools, railroad crossings and construction sites.
Work activities: direct vehicle traffic; guide pedestrians through traffic safely; monitor traffic and pedestrian flow; position traffic safety equipment; warn people about safety risks; explain traffic changes to the public; report incidents to supervisors; maintain traffic control certifications
Lexical hints (may be wrong, ignore if they are): 8393 Product Quality Controllers | 2247 Management and Organisation Analysts | 5412 Information Officers

### T01083 — Train controller
Also called: Train control operator | network access controller | signal box controller
Description: Train controllers oversee the safe movement of trains and people on the rail network.
Work activities: direct safe movement of trains; coordinate train arrivals and departures; oversee and maintain schedules and logistical plans; communicate updates to areas of rail systems; update display boards and communication channels; respond to equipment failures and alerts; promote safety of train employees and passengers; operate signal equipment to control trains
Lexical hints (may be wrong, ignore if they are): 2631 Computer Network Professionals | 7119 Other Machine Operators | 8393 Product Quality Controllers

### T00987 — Train driver
Also called: Train operator | steam train driver | railway locomotive driver | rail operator | locomotive engineer | railway shunter
Description: Train drivers operate passenger and freight trains to transport people or cargo.
Work activities: drive trains to different locations; keep to schedules and stops for passengers; follow safety rules; talk with train team and passengers; find and report repairs; change tracks using levers; monitor maintenance work and rule changes; check trains and engines before driving
Lexical hints (may be wrong, ignore if they are): 7321 Delivery Drivers | 7213 Forklift Drivers | 7331 Truck Drivers

### T00990 — Train manager
Also called: Senior conductor | train master | train guard | railway ticket inspector
Description: Train managers are responsible for passenger comfort and safety and the collection of tickets or fares on trains.
Work activities: make sure passengers are safe and comfortable; collect passenger payments; issue and clip tickets; help passengers with luggage; provide travel information; let passengers on and off the train; communicate with train drivers; direct emergency actions
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 3126 Safety Inspectors

### T00092 — Training and development adviser
Also called: Trainer | facilitator | learning and development professional | training coordinator | training consultant | training adviser | training officer
Description: Training and development advisers review needs and run work-related training and development programmes to improve individual or organisational performance.
Work activities: plan and run workplace training; develop training materials for staff; train employees to improve skills; check if training works well; arrange training sessions and events; review staff learning needs; stay up to date on training methods; assess workplace policies and practices
Lexical hints (may be wrong, ignore if they are): 2233 Training and Development Professionals | 3611 Animal Attendants and Trainers | 2491 Education Advisers and Reviewers

### T00030 — Training and development manager
Also called: Trainer | facilitator | learning and development manager | learning and training manager | performance and development manager | corporate development manager...
Description: Training and development managers plan and run programmes to develop the knowledge and skills of an organisation's employees.
Work activities: plan and run staff training programmes; manage training needs of employees; develop and improve training materials; check effectiveness of training programmes; manage budgets for training activities; support staff education programmes; manage staff performance evaluations; give guidance on workplace regulations
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2233 Training and Development Professionals

### T00991 — Tram operator
Also called: Light rail vehicle operator | cable car operator | tram driver | tram controller | transport operator | rapid transport operator | trolley operator
Description: Tram operators drive and control passenger trams to transport people. They may handle fares.
Work activities: drive trams; monitor signals and traffic; watch for hazards; collect and check fares from passengers; provide travel information; report vehicle and equipment problems; tell passengers about vehicle problems; write reports about incidents
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 2312 Marine Transport Professionals | 7119 Other Machine Operators

### T00420 — Transcriptionist
Also called: Court reporter | stenographer | legal transcriber | transcriber | shorthand reporter | court transcriber | braille transcriber
Description: Transcriptionists record and write transcripts of court hearings and trials. They may create subtitles of live or recorded audio-visual media for Deaf people or for broadcasting.
Work activities: record information from legal proceedings; proofread documents, records, or other files to ensure accuracy; enter information into databases or software programs; provide information to the general public; process forensic or legal evidence in accordance with procedures; maintain the order of legal documents; file documents or records; prepare legal documents
Lexical hints (may be wrong, ignore if they are): 5992 Court and Legal Clerks | 2712 Judicial and Other Legal Professionals | 5991 Conveyancers and Legal Executives

### T00166 — Transport engineer
Also called: Transportation engineer | transportation planner | rail engineer | traffic engineer | motorway design engineer | transport designer | heavy transport engineer
Description: Transport engineers oversee the design and construction of transport facilities like motorways, airports and railway and bus systems.
Work activities: design transport facilities and systems; oversee construction of transport facilities and systems; give health and safety advice; analyse transport data to find trends; use technology to create models and graphics; test transport system performance; give project sustainability advice; visit sites and facilities
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 2312 Marine Transport Professionals | 2333 Electrical Engineers

### T00571 — Transportation security officer
Also called: Transport operations inspector | transport security screener | aviation security officer
Description: Transportation security officers inspect, screen and search passengers, baggage and cargo at airports, transit stations and transport terminals.
Work activities: inspect cargo and baggage; search passengers for prohibited items; check travel documents are valid; monitor people for unsafe behaviour; identify suspicious objects and vehicles; prevent unauthorised access to restricted areas; report security incidents to appropriate staff; share safety and hazard information
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 2312 Marine Transport Professionals | 3126 Safety Inspectors

### T00026 — Transportation, storage and distribution manager
Also called: Transport manager | fleet manager | warehouse and sales manager | distribution manager | stockroom manager | export manager | inventory manager
Description: Transportation, storage and distribution managers oversee transportation, storage or distribution activities and staff using organisation and government rules.
Work activities: manage staff activities and performance; develop safety standards and processes; apply process and policy changes; inspect facilities and equipment condition and operation; purchase materials and equipment; manage work activities; analyse data to guide decisions; make transportation changes for sustainability
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6211 Sales Assistants (General)

### T00648 — Travel agent
Also called: Travel consultant | travel broker | travel adviser | travel coordinator | travel specialist
Description: Travel agents sell transportation and accommodation packages, and give advice to customers wanting to travel. They may plan and arrange itineraries, issue tickets and sell tour packages.
Work activities: research customer travel options; help customers choose trips; explain travel options and costs; book flights, hotels and tours; prepare travel plans and bookings; process payments and bookings; calculate travel costs and prices; prepare travel agreements
Lexical hints (may be wrong, ignore if they are): 4516 Tourism and Travel Advisers | 2221 Financial Brokers | 6121 Real Estate Sales Agents

### T00631 — Travel guide
Also called: Tour coordinator | tour leader
Description: Travel guides plan and manage long-distance travel, tours and expeditions for individuals and groups.
Work activities: lead people on sightseeing tours; plan and manage tours; share information about attractions; organise activities and events; arrange bookings and reservations; promote tours and services; check equipment and supplies; help solve visitor problems
Lexical hints (may be wrong, ignore if they are): 4516 Tourism and Travel Advisers | 4514 Gallery, Museum and Tour Guides | 5412 Information Officers

### T00728 — Tree faller
Also called: Tree feller | manual tree faller | manual tree feller
Description: Tree fallers select and cut down trees using chainsaws to prepare them for extraction and processing into logs.
Work activities: cut trees or logs; choose and mark trees for felling; trim branches from trees; evaluate quality of logs; assess forestry sites; plan and prepare equipment for jobs; operate and maintain forestry equipment; load logs onto trucks for shipment
Lexical hints (may be wrong, ignore if they are): 7331 Truck Drivers | 8413 Forestry and Logging Workers | 8393 Product Quality Controllers

### T00369 — Tutor
Also called: Learning assistant | private teacher | music tutor | academic tutor
Description: Tutors instruct individuals or small groups of students in academic subjects to support their learning or exam preparation.
Work activities: plan lessons and teach students; assess student’s strengths and weaknesses; create tailored educational plans for students; prepare students for tests and exams; manage different student learning needs; plan games and activities; encourage students; communicate with parents, caregivers and whānau
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 2421 University Lecturers and Tutors | 2412 Primary School Teachers

### T00823 — Tyre technician
Also called: Tyre fitter | wheel alignment technician | truck tyre fitter
Description: Tyre technicians repair and fit tyres for all types of vehicles. They may advise customers on different types of tyres and check or adjust wheel alignment.
Work activities: repair tyres; fit tyres; inspect tyres and wheels for problems; test tyres before using; service tyres and wheel equipment; assemble tyres and wheel components; maintain tools and equipment; use lifting equipment for heavy tyres
Lexical hints (may be wrong, ignore if they are): 7331 Truck Drivers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers
