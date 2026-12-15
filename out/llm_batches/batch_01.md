# Crosswalk batch 1 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_01.json`. No prose around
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

### T00048 — Accommodation manager
Also called: Hotel manager | motel manager | hostel manager | holiday park manager | resort manager | hospitality manager | duty manager
Description: Accommodation managers run accommodation establishments like hotels, lodges, resorts and motels. They manage staff, cleaning and food services.
Work activities: manage accommodation bookings; supervise reception, room service and housekeeping activities; supervise bars and restaurants; enforce alcohol and gaming laws; plan events for bars and restaurants; recruit, train and manage staff; monitor quality of food preparation and service; resolve customer complaints and problems
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 4319 Other Hospitality Workers

### T00101 — Accountant and auditor
Also called: Accountant | auditor | accounting technician | financial accountant | accountant (auditor) | external auditor | internal auditor
Description: Accountants provide accounting services to companies, organisations and individuals. They prepare financial statements and forms and advise clients on financial aspects of business.
Work activities: set up financial statements, reports and budgets; record money spent and received; prepare GST and tax returns; develop and check budgets; examine financial records; advise on business finances; review accounting processes; analyse financial performance of businesses
Lexical hints (may be wrong, ignore if they are): 2211 Accountants | 5511 Accounting Clerks | 2221 Financial Brokers

### T01106 — Accounting technician
Also called: Assistant accountant | accounts administrator | accounts officer | financial assistant | certified accounting technician | finance administrator | accounting...
Description: Accounting technicians oversee financial accounts for organisations and accounting firms. They process invoices, create documents and provide information.
Work activities: prepare invoices, accounts and tax returns; prepare budgets and cash flow forecasts; keep records of finances; create financial reports; provide information for reporting; maintain reporting systems; assist accountants with audits; explain financial information to people
Lexical hints (may be wrong, ignore if they are): 2211 Accountants | 5511 Accounting Clerks | 5311 General Clerks

### T00667 — Accounts officer
Also called: Bookkeeper | accounts receivable officer | accounts payable officer | billing administrator | finance officer
Description: Accounts officers manage and monitor financial information for organisations.
Work activities: manage financial information; keep financial records up to date; check financial information is correct; verify payments and money transactions; calculate financial figures and totals; prepare money for banking; organise documents and records; use accounting software and databases
Lexical hints (may be wrong, ignore if they are): 1322 Finance Managers | 5111 Contract, Program and Project Administrators | 2621 Database and Systems Administrators, and ICT Security Specialists

### T00396 — Actor
Also called: Actress | performer | performing arts practitioner | stunt actor
Description: Actors play roles in movies, television, audio and live theatrical performances.
Work activities: work with others to perform artistic productions; perform live in public; learn lines, characters and movements; audition for roles; conduct research for roles; study scripts; rehearse with other actors; take notes from directors and other professionals
Lexical hints (may be wrong, ignore if they are): 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers | 2726 Welfare, Recreation and Community Arts Workers

### T00146 — Actuary
Also called: Actuarial scientist | actuarial analyst | appointed actuary | valuation actuary | pricing actuary | risk modelling actuary | actuarial data scientist
Description: Actuaries predict and assess the financial risks and impacts of future events. They work in areas like insurance, superannuation and investment.
Work activities: assess financial risks; analyse data to predict future events; develop risk management plans; use applied mathematics; negotiate contracts; write financial reports; use data to give pricing recommendations
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2241 Actuaries, Mathematicians and Statisticians | 2247 Management and Organisation Analysts

### T00487 — Acupuncturist
Also called: Traditional Chinese medicine practitioner | acupuncture therapist | holistic health practitioner | natural health practitioner | alternative medicine...
Description: Acupuncturists treat health problems by using needles and other methods to stimulate acupuncture points on the body. They may provide massage and other healing treatments.
Work activities: use acupuncture needles to give therapeutic treatment; interview patients to understand their health condition; diagnose conditions and illnesses; give holistic health advice; recommend diet and lifestyle changes; make treatment plans; work with other medical professionals; prepare medications
Lexical hints (may be wrong, ignore if they are): 2522 Complementary Health Therapists | 2539 Other Medical Practitioners | 4116 Massage Therapists

### T00281 — Addictions counsellor
Also called: Drug and alcohol counsellor | addictions practitioner | AOD practitioner | addictions clinician | addictions case worker | addiction recovery counsellor |...
Description: Addictions counsellors support and advise people with alcohol, tobacco, drug or other problems like gambling and eating disorders.
Work activities: help people overcome addiction; develop and modify treatment plans; give drug screening tests; work with other professionals to plan care; help clients in emergencies; maintain records; write reports; study counselling and social work
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers

### T00955 — Adhesive bonding machine operator
Also called: Glue operator | glue machine operator | glue worker
Description: Adhesive bonding machine operators use bonding machines that use adhesives to join items for further processing or to form a completed product like plywood, paper, rubber or other materials.
Work activities: operate bonding machines to join materials; align parts so they fit correctly; load materials into machines; read work orders for product requirements; adjust controls to control glue flow; adjust temperature controls; measure finished products; report repairs and maintenance
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7113 Paper and Wood Processing Machine Operators | 5321 Keyboard Operators

### T00705 — Administration officer
Also called: Administrative assistant | executive assistant | administrator | office assistant | office administrator | arts administrator | sports administrator
Description: Administration officers oversee the administrative activities in offices. They may schedule meetings, manage files and provide information to office staff, clients or visitors.
Work activities: greet visitors and help customers; answer phone calls and questions; direct people to the right person; enter information into computer systems; process payments and financial transactions; collect payments; use computers and office equipment; report equipment and maintenance problems
Lexical hints (may be wrong, ignore if they are): 5121 Office Managers | 5999 Other Miscellaneous Clerical and Administrative Workers | 5619 Other Clerical and Office Support Workers

### T00661 — Administration team leader
Also called: Business support team leader | operations support team leader | administration services team leader
Description: Administration team leaders manage or supervise administration and support staff.
Work activities: manage administration and support staff; train staff; handle customer problems and complaints; create staff work schedules; explain workplace rules and procedures; check documents meet requirements; help hire new staff; develop office policies and processes
Lexical hints (may be wrong, ignore if they are): 4117 Welfare Support Workers | 4518 Other Personal Service Workers | 3131 ICT Support Technicians

### T00011 — Administrative services manager
Also called: Administration manager | corporate services manager | office manager | facilities manager | business services manager | administrative manager | director of...
Description: Administrative services managers oversee an organisation's administration services like records management and office resources.
Work activities: oversee administration services; manage record keeping and office maintenance; hire and manage administrative staff; prepare progress and status reports; develop administrative goals for a business; purchase materials and office resources; manage supplies of products and resources; suggest process or policy changes
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5121 Office Managers

### T00363 — Adult education teacher
Also called: Literacy and numeracy tutor | foundation skills tutor | adult literacy tutor | adult community educator | literacy | numeracy and digital skills tutor
Description: Adult education teachers teach literacy and numeracy to adults and young people who have left secondary school without qualifications.
Work activities: teach foundational subjects to adult students; encourage and help adult students to succeed; set learning objectives; track student progress; change teaching methods to fit student needs; apply multiple teaching methods; set and mark classwork and homework; plan educational activities
Lexical hints (may be wrong, ignore if they are): 1344 Other Education Managers | 4221 Education Aides | 2422 Vocational Education Teachers or Polytechnic Teachers

### T00006 — Advertising manager
Also called: Advertising account manager | advertising account executive | media account director
Description: Advertising managers supervise staff and plan and direct the promotion of products or services for an organisation or company.
Work activities: manage advertising campaigns for clients; manage relationships between clients and agencies; brief creative teams on campaigns; develop ideas that match client needs; create plans for media advertising; prepare budgets for advertising campaigns; book spaces for advertisements in media; make sure campaigns meet deadlines and budgets
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2251 Advertising and Marketing Professionals

### T00645 — Advertising sales representative
Also called: Advertising sales executive | advertising agent representative | advertising sales consultant | sales advertising and service representative
Description: Advertising sales representatives sell advertising space and services at TV, radio, print and digital media companies.
Work activities: sell advertising spaces and services; find businesses that need advertising; discuss advertising goals with customers; contact potential customers; explain advertising options; create advertising ideas; give sales presentations; prepare quotes and pricing options
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 6211 Sales Assistants (General) | 2254 Technical Sales Representatives

### T00973 — Aeroplane pilot
Also called: Pilot | airline pilot | charter pilot | agricultural pilot | domestic pilot | international pilot
Description: Aeroplane pilots fly and navigate aircraft to domestic and international destinations. They transport passengers and cargo, and may specialise in agricultural, recreational and emergency response flights.
Work activities: navigate and fly aircraft safely; communicate with air traffic control; check weather, fuel, load and equipment; calculate fuel needed for flight; prepare and review flight plans; use flight management systems; write reports and maintain flight logs; communicate with crew and passengers
Lexical hints (may be wrong, ignore if they are): 8113 Domestic Cleaners | 7211 Agricultural, Forestry and Horticultural Plant Operators | 2311 Air Transport Professionals

### T00161 — Aerospace engineer
Also called: Aeronautical design engineer | aeronautical engineer | propulsion engineer
Description: Aerospace engineers oversee all engineering aspects of the design, construction and testing of aircraft, satellites and spacecraft.
Work activities: oversee design, construction and testing of aircraft; check design plans and create models; test how well aircraft systems work; find and fix aircraft problems; design tools for aircraft repair and maintenance; check aircraft parts for safety; set rules for aircraft design; keep records of designs and tests
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2632 ICT Support and Test Engineers | 2335 Industrial, Mechanical and Production Engineers

### T00632 — After school carer
Also called: After school care assistant | after school care manager | after school programme coordinator | recreation programmer | holiday programme coordinator |...
Description: After school carers provide care and supervision for children in childcare centres and community facilities.
Work activities: provide care for and supervise children; keep children safe after school; organise games and activities; monitor children's behaviour and wellbeing; comfort and encourage children; support children with special needs; teach healthy habits; talk with parents about progress
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 4211 Child Carers

### T01075 — Agricultural consultant
Also called: Agribusiness consultant | farm consultant | dairy consultant | sheep and beef consultant | agricultural adviser | farm business consultant | environmental...
Description: Agricultural consultants advise farmers and organisations on business efficiency, livestock production and land management.
Work activities: advise farmers and organisations on farm practices; assess farm results and performance; design pasture and livestock systems; recommend fertiliser and soil improvements; identify pests, weeds and disease risks; analyse farm data and budgets; create farm plans and action steps; help farms recruit workers
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 2343 Environmental Scientists | 2611 ICT Business and Systems Analysts

### T00162 — Agricultural engineer
Also called: Agricultural systems specialist | agricultural engineering technician | agricultural engineering technologist | farm engineer | farm equipment design engineer...
Description: Agricultural engineers design and develop farming equipment, machinery and structures to improve the efficiency and productivity of farm systems.
Work activities: design farming equipment and systems; develop irrigation, drainage and water systems; create technical plans of equipment; discuss designs with clients; monitor environmental impact of projects; write technical documents; find and fix operational problems; test farming equipment and systems
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 3129 Other Building and Engineering Technicians

### T00721 — Agricultural equipment operator
Also called: Farm equipment operator | tractor driver | agricultural machinery operator | agricultural contractor | agricultural and horticultural mobile plant operator |...
Description: Agricultural equipment operators drive vehicles and operate machines used for planting and harvesting crops, or feeding and herding livestock.
Work activities: drive tractors, trucks and other machines; prepare land for planting; plant crops; spray crops; harvest crops; prepare farming machines for use; change machine settings; maintain machines and equipment
Lexical hints (may be wrong, ignore if they are): 7219 Other Mobile Plant Operators | 7211 Agricultural, Forestry and Horticultural Plant Operators | 7119 Other Machine Operators

### T00815 — Agricultural equipment technician
Also called: Field service technician | farm equipment mechanic | agricultural machinery mechanic | agricultural service technician
Description: Agricultural equipment technicians repair and service farm machinery and vehicles like tractors, harvesters, dairy equipment and irrigation systems.
Work activities: repair farm machinery and vehicles; service farm machinery and vehicles; replace worn and damaged machine parts; test machinery to make sure it works; clean tools, parts and equipment; record repair and maintenance work; talk to workers about machinery problems; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 3112 Medical Technicians | 4518 Other Personal Service Workers

### T01119 — Agricultural field representative
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 2254 Technical Sales Representatives | 7211 Agricultural, Forestry and Horticultural Plant Operators

### T00717 — Agricultural inspector
Also called: Agricultural auditor | biosecurity officer | horticultural inspector | livestock inspector | forestry inspector | exotic disease inspector | dairy quality...
Description: Agricultural inspectors do inspections of farm, fishing and forestry products, sites and equipment to ensure they meet health, quality, biosecurity and safety standards and laws.
Work activities: inspect farm, fishing and agricultural products; make sure farms follow rules and standards; examine animal health; measure product quality; supervise workers during inspections; tell workers about safety problems; explain how to safely use equipment; create inspection records
Lexical hints (may be wrong, ignore if they are): 7211 Agricultural, Forestry and Horticultural Plant Operators | 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers

### T00720 — Agricultural product grader
Also called: Fruit and vegetable classer | packhouse worker | grader
Description: Agricultural product graders sort, grade and classify agricultural products by size, weight, colour or quality.
Work activities: sort agricultural products; check agricultural products for quality; measure products for size and weight; remove unwanted products; label products for sale; package products for transport; record product information; follow safety and hygiene rules
Lexical hints (may be wrong, ignore if they are): 8322 Product Assemblers | 8393 Product Quality Controllers | 7211 Agricultural, Forestry and Horticultural Plant Operators

### T00263 — Agricultural technician
Also called: Agricultural service technician | agricultural field technician | agricultural science technician | agriscience technician | agricultural research technician |...
Description: Agricultural technicians perform tests and experiments to support agricultural scientists in plant and animal research, breeding and nutrition.
Work activities: perform tests and experiments; collect and study plants and animals; cultivate land; set up laboratory and field equipment; record research information and data; manage farm and forestry work; prepare reports and presentations; supervise workers
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 8413 Forestry and Logging Workers | 7211 Agricultural, Forestry and Horticultural Plant Operators

### T01131 — AI developer
Lexical hints (may be wrong, ignore if they are): 2612 Multimedia Specialists and Web Developers

### T01130 — AI specialist

### T01078 — Air force aviator
Also called: Air force officer | flying officer | pilot officer | air defence officer
Description: Air force aviators fly military aircraft and plan and carry out air force operations in New Zealand and around the world.
Work activities: fly and navigate aircraft and helicopters; plan flight paths for safe travel; help with search, rescue and disaster relief; plan air transport for people and cargo; supervise maintenance of aircraft and equipment; organise and provide training; manage budgets and resources; design air communication networks
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 4411 Defence Force Members - Other Ranks | 2631 Computer Network Professionals

### T01073 — Air force officer
Also called: Pilot | air warfare officer | communication and information systems officer | engineering officer | air marshal | flying officer | RNZAF officer
Description: Air force officers plan and supervise flying operations and oversee the maintenance of military aircraft and equipment.
Work activities: use and maintain military equipment; guard airfields and planes in war zones; practice wartime and emergency drills; train in navigation, first aid and fitness; help to stop illegal activities; load and unload aircraft supplies; join parades and ceremonial events; assist in rescues and disaster relief
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 5412 Information Officers | 2311 Air Transport Professionals
