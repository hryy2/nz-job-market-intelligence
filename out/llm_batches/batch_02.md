# Crosswalk batch 2 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_02.json`. No prose around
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

### T00975 — Air traffic controller
Also called: Radar controller | tower controller
Description: Air traffic controllers direct and control air traffic movement at airports and the surrounding airspace.
Work activities: manage and direct air traffic; instruct pilots to taxi, take off and land; inform pilots of weather, facilities and airports; monitor radars for aircraft movement; analyse radar, pilot and flight plan data; direct airport ground staff movement; coordinate rescue services in emergency situations; write incident reports
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 8393 Product Quality Controllers | 4518 Other Personal Service Workers

### T00967 — Aircraft loader
Also called: Aircraft cargo handling supervisor | aircraft handler | aircraft load controller | aircraft baggage handler | loadmaster | cargo operations supervisor | ground...
Description: Aircraft loaders manage or supervise airport ground crew in loading, unloading, securing and distributing aircraft cargo and baggage.
Work activities: oversee safe handling of cargo on aircraft; load and unload cargo; calculate weight and volume of cargo; direct workers to handle and move cargo; drive cargo between locations; operate cargo loaders and lift trucks; guide aircraft and secure into position; drive trucks to tow aircraft
Lexical hints (may be wrong, ignore if they are): 6215 Retail Supervisors | 4117 Welfare Support Workers | 3131 ICT Support Technicians

### T00810 — Aircraft maintenance engineer
Also called: Licensed aircraft maintenance engineer | aircraft engineer | aviation engineer | avionics engineer | aircraft structural engineer | helicopter maintenance...
Description: Aircraft maintenance engineers install, maintain and repair aircraft engines and assemblies like hydraulic, pneumatic and mechanical systems.
Work activities: install aircraft engines and assemblies; inspect aircraft systems for faults and damage; repair worn or damaged aircraft parts; replace faulty aircraft parts; test aircraft systems for safe operation; test aircraft fluids for problems; use lifting equipment during maintenance; record aircraft repairs and maintenance work
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 8217 Structural Steel Construction Workers | 2335 Industrial, Mechanical and Production Engineers

### T01098 — Aircraft refueller
Also called: Aviation refueller | aerial aircraft refueller
Description: Aircraft refuellers fill aircraft with fuel at airports.
Work activities: refuel aircraft from fuel vehicles; check aircraft fuel for toxins; drive and maintain fuel vehicles; maintain refuelling equipment; communicate with pilots and ground crew; follow aircraft refuelling schedules; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 3243 Vehicle Painters | 4115 Indigenous Health Workers

### T01000 — Aircraft service attendant
Also called: Aircraft service agent | baggage handler | aircraft cleaner | baggage handling agent | ramp agent | ramp services agent
Description: Aircraft service attendants do service tasks on aircraft like restocking food, water and other supplies for passengers and crew. They may clean aircraft and handle baggage.
Work activities: complete service tasks on aircraft; restock food, water and other supplies; clean inside aircraft; handle and move passenger luggage; record maintenance and repair details; fix simple equipment problems; coordinate work with team members; keep work areas clean and safe
Lexical hints (may be wrong, ignore if they are): 8116 Other Cleaners | 4518 Other Personal Service Workers | 8112 Commercial Cleaners

### T00976 — Airfield operations specialist
Also called: Airfield safety and compliance officer | airfield operations officer | airfield operations coordinator | airport operations operator | integrated operations...
Description: Airfield operations specialists make sure ground support operations on an airfield operate correctly to ensure safety of aircraft, ground movements and staff.
Work activities: manage activities and airport workers; plan and record flight and travel operations; coordinate and monitor aircraft movement; inspect aircraft and work sites; ensure security and safety of aircraft; identify environmental and safety hazards; plan for and communicate work to staff; coordinate maintenance and cleaning
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 7119 Other Machine Operators | 5321 Keyboard Operators

### T00809 — Alarm technician
Also called: Fire alarm technician | security technician | security system technician | alarm installer | security systems fitter | security systems installer
Description: Alarm technicians install, test, service and repair security and fire alarm systems and equipment in homes or businesses.
Work activities: install alarm and security systems; inspect alarm systems for problems; repair damaged alarm system parts; replace faulty alarm components; test alarms to make sure they work; read diagram and repair instructions; maintain records of repairs and installations; use lifting equipment when needed
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 4422 Security Officers and Guards | 3999 Other Miscellaneous Technicians and Trades Workers

### T00477 — Allergist and immunologist
Also called: Clinical immunologist | immunologist | paediatric immunologist and allergist
Description: Allergists and immunologists diagnose, treat and help prevent allergies and diseases that affect the immune system.
Work activities: see patients for specialist appointments; diagnose medical conditions; investigate and manage allergy disorders; treat patients with autoimmune diseases; order and review medical tests; prescribe medication; work with other medical professionals; educate communities about immune health
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00614 — Amusement and recreation attendant
Also called: Recreation attendant | recreation assistant | ride attendant | ride operator
Description: Amusement and recreation attendants work at amusement parks and other recreation facilities. They may operate rides or sell food and tickets.
Work activities: operate amusement rides; run games and activities; explain rules and safety systems; sell tickets, food and services; answer questions about activities; give venue directions; report problems to supervisors; keep activity and sales records
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3611 Animal Attendants and Trainers | 4311 Bar Attendants and Baristas

### T01048 — Anaesthetic technician
Description: Anaesthetic technicians get patients and equipment ready for an anaesthetic procedure, and assist anaesthetists before, during and after an operation.
Work activities: set up life support and anaesthetic machines; help place breathing tubes and IV lines; assist with giving anaesthetics and blocks; monitor patient heartbeats and vital signs; talk to patients and check for risks; help with patient care; insert catheters; sterilise or dispose of used equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00464 — Anaesthetist
Also called: Anaesthesiologist | intensive care anaesthetist | medical sedation specialist | junior house medical officer anaesthetics
Description: Anaesthetists provide patients with anaesthetics to manage pain during surgery and other medical procedures. They also monitor anaesthetised patients for negative reactions.
Work activities: assess patients before surgery; administer anaesthetics; do medical procedures; attend emergencies; manage patient airways; help patients control pain; work with other medical professionals; research drugs and medicine
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00718 — Animal breeder
Also called: Breeder | animal breeding scientist | reproductive technician | embryologist | livestock breeding specialist | breeding consultant | sheep breeding specialist
Description: Animal breeders select and breed animals that have certain genetics, characteristics and offspring.
Work activities: breed animals to produce offspring; feed and care for animals; monitor animal health; treat sick and injured animals; sell animals and agricultural products; clean animal areas and equipment; order animal supplies and equipment; follow animal welfare and safety rules
Lexical hints (may be wrong, ignore if they are): 1213 Livestock Farmers | 2343 Environmental Scientists | 3611 Animal Attendants and Trainers

### T00608 — Animal care attendant
Also called: Animal assistant | animal attendant | kennel assistant | zookeeper | dog walker | boarding kennel or cattery operator | pet store worker
Description: Animal care attendants provide shelter, food, exercise and basic health care for pets and other domesticated animals.
Work activities: feed, bathe and groom animals; train and exercise animals; treat animals under veterinary supervision; give animal healthcare advice to owners; clean and maintain animal facilities and equipment; document and monitor animal health and behaviour; prepare food for animals; do administrative tasks
Lexical hints (may be wrong, ignore if they are): 3611 Animal Attendants and Trainers | 4234 Special Care Workers | 7119 Other Machine Operators

### T00565 — Animal control officer
Also called: Animal and bylaws services officer | animal safety and compliance officer | community safety and compliance officer
Description: Animal control officers investigate and respond to reports of animal abuse. They also capture and care for stray or dangerous animals.
Work activities: investigate animal abuse reports; care for animals; check health and condition of animals; issue warnings and infringement notices; explain animal control rules; work with police during animal incidents; check animal owners identification; record animal control incidents
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 4518 Other Personal Service Workers | 3611 Animal Attendants and Trainers

### T00215 — Animal scientist
Also called: Animal geneticist | animal nutrition scientist | animal nutritionist | animal physiologist | livestock production scientist | agricultural scientist
Description: Animal scientists research the genetics, nutrition, reproduction, growth and development of farm animals.
Work activities: research farm animal systems; study animal genes and traits; study animal diseases; test animal feed; improve animal farming methods; advise farmers about animals; prepare reports
Lexical hints (may be wrong, ignore if they are): 2511 Nutrition Professionals | 1335 Production Managers | 1213 Livestock Farmers

### T00607 — Animal trainer
Also called: Dog trainer | guide dog trainer
Description: Animal trainers teach animals skills like obedience and racing, and how to do security work or help people with disabilities.
Work activities: train animals to learn new behaviours; care for animals; assess animal training needs; monitor animal health and behaviour; give basic animal health treatments; work with owners on training goals; record animal progress and behaviour; clean animal areas and equipment
Lexical hints (may be wrong, ignore if they are): 3611 Animal Attendants and Trainers | 4514 Gallery, Museum and Tour Guides | 2233 Training and Development Professionals

### T01142 — Animator

### T01087 — Anthropologist
Also called: Anthropology researcher | cultural anthropologist | social and cultural researcher | ethnologist
Description: Anthropologists study the origin, development and behaviour of human beings within past and present societies. They may examine the cultures, languages and characteristics of people.
Work activities: study the origins of past cultures; analyse and explain cultural insights; examine fossils and artifacts; analyse language development; conduct field research; preserve and restore historical sites; design and develop research projects; publish research in academic journals
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 2542 Nurse Educators and Researchers

### T00827 — Appliance service technician
Also called: Whiteware technician | whiteware service technician | appliance technician | electrical appliance technician | commercial appliance technician | home appliance...
Description: Appliance service technicians install, service and repair electric and gas household appliances like fridges and stoves.
Work activities: install household appliances; service and repair household appliances; read repair instructions; replaced damaged appliance parts; test appliance parts for safety; estimate repair and replacement costs; talk to customers about appliance issues; explain how to look after appliances
Lexical hints (may be wrong, ignore if they are): 4518 Other Personal Service Workers | 2333 Electrical Engineers | 8112 Commercial Cleaners

### T00035 — Aquaculture farmer and manager
Also called: Marine farmer | fish farmer | mussel farmer | oyster farmer | salmon farmer | seafood farmer | shellfish farmer
Description: Aquaculture farmers and managers plan and oversee the breeding and harvesting of fish and shellfish on commercial marine and freshwater farms.
Work activities: feed and care for fish and shellfish; harvest and pack fish and shellfish; clean and repair lines, ropes and nets; plan work schedules and manage budgets; train and supervise workers; maintain and repair farm equipment; dive to clean fish pens; work with net cleaners and underwater vehicles
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2312 Marine Transport Professionals

### T00602 — Arborist
Also called: Utility arborist | climbing arborist | arboriculture consultant | urban forester | tree surgeon
Description: Arborists care for, manage and maintain trees by planting, inspecting and pruning them. They keep trees healthy and safe so they grow well within an environment.
Work activities: trim and prune trees; remove dangerous and damaged branches; operate tree care equipment like chainsaws; inspect trees for health and safety; climb trees to carry out work; plan the best way to care for trees; estimate costs for tree work; drive vehicles to work sites
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 2326 Urban and Regional Planners | 3126 Safety Inspectors

### T01086 — Archaeologist
Also called: Regional archaeologist | archaeological researcher | osteologist | cultural archaeologist | paleontologist
Description: Archaeologists study human history by uncovering, examining and analysing remains of physical objects and structures from sites of past cultures, like tools, pottery, cave paintings and buildings.
Work activities: discover archaeological sites; excavate and survey archaeological sites; collect and analyse archaeological materials; analyse characteristics of historical objects; develop and test theories about past cultures; publish research in academic journals; write reports on archaeological findings; train people in archaeological methods
Lexical hints (may be wrong, ignore if they are): 2326 Urban and Regional Planners | 2542 Nurse Educators and Researchers | 3322 Painting Trades Workers

### T00156 — Architect
Description: Architects create designs for new construction projects, alterations and redevelopments. They may develop building restoration plans and be involved in construction projects.
Work activities: create designs and plans for buildings; discuss design ideas with clients; do building site inspections; advise on building processes and costs; apply for building and resource consents; oversee architectural projects; plan interior and exterior spaces; prepare contracts
Lexical hints (may be wrong, ignore if they are): 2321 Architects and Landscape Architects | 1331 Construction Managers | 3121 Architectural, Building and Surveying Technicians

### T01088 — Architectural manager
Also called: Architecture manager | architecture general manager | architectural design manager | architectural director | architectural project manager | architectural...
Description: Architectural managers oversee architectural projects and manage staff, lead client meetings and review architectural plans. They may develop budgets, contracts and bids for projects.
Work activities: manage architectural projects; design buildings and structures; lead architects and designers; coordinate with engineers and construction workers; make sure designs meet safety rules; review design plans; use computer programs; talk to clients
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5122 Practice Managers

### T00196 — Architectural technician
Also called: Architectural draughtsperson | architectural designer | CAD technician | architectural drafter | drafting officer | drafting technician | building information...
Description: Architectural technicians create technical drawings and models of architectural designs for buildings and structures.
Work activities: draw designs of buildings, structures and landscapes; create models of buildings, structures and landscapes; survey land and water features; create plans for projects; create maps; check the accuracy of calculations; supervise staff working on projects
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 3121 Architectural, Building and Surveying Technicians | 3129 Other Building and Engineering Technicians

### T00371 — Archivist
Also called: Technical archivist | archives analyst | archives research officer | documents restorer | film archivist | records archivist
Description: Archivists manage the safekeeping and use of permanent records and historical documents and materials. They may assist with research activities based on archival materials.
Work activities: organise and store records, documents and materials; create digital and physical archival databases; develop systems for archives, museums and libraries; prepare materials for preservation, storage and display; help people find archived resources; assist with research; categorise different aspects of documents and objects; manage people and systems
Lexical hints (may be wrong, ignore if they are): 2242 Archivists, Curators and Records Managers | 2254 Technical Sales Representatives | 2244 Intelligence and Policy Analysts

### T01077 — Army officer
Also called: General list officer | infantry officer | combat engineer
Description: Army officers train army soldiers, manage field exercises and lead soldiers in combat and security operations, peacekeeping missions and disaster relief.
Work activities: train soldiers; plan operations; lead military operations; help with rescue and disaster relief; operate military equipment; maintain military equipment; manage budgets and resources
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers | 2632 ICT Support and Test Engineers

### T01080 — Army soldier
Also called: Armoured combat specialist | gunner | infantry combat specialist | ammunition technician | combat driver | rifleman
Description: Army soldiers work together in highly skilled teams for combat and security operations, peacekeeping missions, humanitarian assistance and disaster relief.
Work activities: use and maintain weapons, radios and vehicles; train in survival, navigation, first aid and fitness; practise for war scenarios; move, load and unload supplies; set up and pack up camps; assist in rescues and disaster relief; join parades and ceremonies
Lexical hints (may be wrong, ignore if they are): 7321 Delivery Drivers | 7213 Forklift Drivers | 7331 Truck Drivers

### T00383 — Art director
Also called: Advertising art director | creative director | production design | film art director | TV art director | broadcasting designer
Description: Art directors create and oversee the creation of visual media for advertising, publishing, film, television, marketing and other uses.
Work activities: design and create visual media; direct people to create media; manage operations of art departments and organisations; guide visual direction of projects; work with others to develop designs; determine budgets and project needs; present work to clients; review art and design projects
Lexical hints (may be wrong, ignore if they are): 2251 Advertising and Marketing Professionals | 1335 Production Managers | 7123 Engineering Production Workers

### T00451 — Art therapist
Also called: Creative arts therapist | arts therapist | expressive arts therapist | visual arts therapist | drama therapist | dance therapist | creative writing therapist
Description: Art therapists plan and manage art therapy programmes to improve clients' physical, mental or emotional wellbeing.
Work activities: plan art therapy activities; design and manage art therapy programmes; help patients express themselves through art; develop non-medical treatment plans; work with other medical professionals; understand patient medical histories; educate people about art therapy; measure and record patient progress
Lexical hints (may be wrong, ignore if they are): 2524 Occupational Therapists | 4113 Diversional Therapists | 4116 Massage Therapists
