# Crosswalk batch 4 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_04.json`. No prose around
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

### T01089 — Biosecurity officer
Also called: Biosecurity field officer | biosecurity field operator | biodiversity officer | biosecurity technician
Description: Biosecurity officers check areas of land and water for harmful animals or plants and organise pest destruction and control.
Work activities: inspect plants, land and water for pests; ensure compliance with pest laws; report on legal breaches of pest issues; develop pest management policies; manage pest removal and restoration projects; advise landowners on pest control; collect data on pest control trials; educate the public on pest control
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00150 — Biostatistician
Also called: Biometrician
Description: Biostatisticians collect and analyse statistical data for biology and public health purposes. They may examine the effects of environmental conditions and other factors on living things.
Work activities: collect and organise health data; design medical research studies; assess data quality; use statistical methods to analyse health data; write reports and project plans; prepare data graphics; present research results to others; write scientific papers
Lexical hints (may be wrong, ignore if they are): 2513 Occupational and Environmental Health Professionals | 3112 Medical Technicians | 2343 Environmental Scientists

### T00143 — Blockchain engineer
Also called: Blockchain developer | blockchain architect
Description: Blockchain engineers design and develop blockchain technology like cryptocurrency, payment processing and document sharing systems.
Work activities: create blockchain applications; design networks, systems and databases; encrypt data and systems; develop cryptocurrency and online payment systems; analyse network security; research new technology; develop ways to manage data; test networks and systems
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2321 Architects and Landscape Architects | 2612 Multimedia Specialists and Web Developers

### T01045 — Boat builder
Also called: Shipbuilder | shipwright
Description: Boat builders build, repair and sometimes design boats.
Work activities: build, fix and maintain boats; choose boat building materials; work with timber, steel and other materials; install engines and marine systems; use tools to shape and join materials; build boat cabinets; use software and sketches to design boats; follow safety rules to avoid hazards
Lexical hints (may be wrong, ignore if they are): 3991 Boat Builders and Shipwrights | 3126 Safety Inspectors | 2312 Marine Transport Professionals

### T00923 — Boiler operator
Also called: Utilities engineer | utilities operator
Description: Boiler operators control and maintain boilers, air-conditioning and heating equipment in industrial plants.
Work activities: control boilers and other heating equipment; monitor systems to keep operations safe; adjust controls to manage water flow; adjust controls to manage gas flows; monitor fluid levels in equipment; inspect equipment for faults; fix boiler and system problems; test water and chemicals
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 2333 Electrical Engineers | 5321 Keyboard Operators

### T00734 — Boilermaker
Also called: Welder | heavy fabrication engineer | light fabrication engineer | sheet metal worker | on-site steel erector | steel erector
Description: Boilermakers construct, install and repair steam boilers, furnaces and containers that hold gases and liquids.
Work activities: install boilers and other large metal equipment; repair boilers and other large metal equipment; weld large metal parts together; measure metal parts for installation; mark metal for cutting and welding; install gauges and control equipment; operate cranes and lifting equipment; maintain tools and metalworking equipment
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 3232 Metal Fitters and Machinists | 8217 Structural Steel Construction Workers

### T01072 — Brewer
Also called: Brewery worker | craft brewer | lead brewer | beer production worker | brewery technician | brew master
Description: Brewers use brewing equipment and processes to make beer from grains, and manage how beer is produced and packaged.
Work activities: mix ingredients for desired results; check equipment to prevent problems; use computers and automated tools; track financial activities; work with teammates to coordinate tasks; develop business management strategies; measure ingredients for production; keep work areas clean
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 3112 Medical Technicians

### T00931 — Brewery and winery worker
Also called: Brewery assistant | brewery worker | brewery operator | cellar hand | alcoholic beverage processor | distiller | winemaker assistant
Description: Brewery and winery workers operate equipment to produce beer, wine and other alcoholic beverages.
Work activities: produce beer, wine and other alcohol drinks; load ingredients into production equipment; monitor gauges to control fermentation; adjust temperature for brewing and fermentation; operate pumps and mixing equipment; adjust controls to manage liquid flow; inspect equipment; test products for quality
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 8992 Deck and Fishing Hands

### T00735 — Brick and blocklayer
Also called: Bricklayer | blocklayer
Description: Brick and blocklayers build and repair buildings, walls, floors, paved areas, chimneys and other structures with brick, concrete block and other masonry materials.
Work activities: build structures using bricks and blocks; spread cement between bricks and blocks; measure walls and building materials; mark building areas for bricklaying; cut bricks and other materials; read building instructions; plan brick and block layouts; estimate bricks and materials needed
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 3321 Floor Finishers | 3129 Other Building and Engineering Technicians

### T00423 — Broadcast technician
Also called: Broadcast engineer | broadcast transmitter operator | broadcasting engineering technician | broadcasting operator | radio station operator | television station...
Description: Broadcast technicians set up, operate and maintain electronic equipment used to transmit radio and television programmes.
Work activities: maintain recording or broadcasting equipment; notify others of equipment problems; maintain records of production activities; monitor broadcasting operations to ensure proper functioning; operate communications, transmissions and broadcasting equipment; operate audio recording equipment; edit audio or video recordings; coordinate activities of production personnel
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 3129 Other Building and Engineering Technicians | 1332 Engineering Managers

### T00769 — Brush hand
Also called: Painter's assistant | painting assistant | house painter apprentice | painter and decorator apprentice | painter decorator apprentice | painting contractor |...
Description: Brush hands do basic painting and preparation work to help painters and decorators. They may prepare or clean work sites and equipment, and gather tools and materials.
Work activities: protect areas to prevent paint spills; smooth painting surfaces using tools; mix and pour painting materials; set up painting equipment; apply materials to fill surface gaps; clean and prepare surfaces for painting; move painting equipment
Lexical hints (may be wrong, ignore if they are): 3322 Painting Trades Workers | 3243 Vehicle Painters | 8992 Deck and Fishing Hands

### T00111 — Budget adviser
Also called: personal budget adviser | budget coach | financial mentor | financial accounting plan officer | finance adviser | senior adviser budget
Description: Budget advisers tell individuals or organisations how to apply for credit and manage debt. They may develop plans and budgets, or provide mortgage, bankruptcy or financial aid advice.
Work activities: develop financial plans with clients; assess the finances of clients; help clients to manage debts; teach clients about budgeting; interview clients about finances; give advice about mortgage repayments; calculate debt repayments; prepare financial documents
Lexical hints (may be wrong, ignore if they are): 5211 Personal Assistants | 1322 Finance Managers | 2223 Financial Investment Advisers and Managers

### T00773 — Building inspector
Also called: Building surveyor | building control officer | plumbing and drainage inspector | scaffolding inspector
Description: Building inspectors check buildings and construction sites for structural problems, weathertightness and compliance with plans, building codes and other regulations.
Work activities: inspect homes and buildings for energy usage; analyse energy use and power costs; suggest ways to save energy; check equipment meets energy standards; calculate energy savings from improvements; research environmentally friendly energy solutions; test building materials and insulation; assess costs of energy-saving projects
Lexical hints (may be wrong, ignore if they are): 8211 Building and Plumbing Labourers | 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers

### T00752 — Building insulation worker
Also called: Insulation installer | insulation labourer | building insulator | acoustical insulator | insulating contractor
Description: Building insulation workers install insulation in roofs and walls and under floors to keep homes and buildings warm and dry and reduce noise.
Work activities: install insulation in roofs, walls and floors; remove old and damaged insulation materials; measure insulation for correct fitting; cut insulation materials to correct sizes; prepare surfaces before installing insulation; apply sealants to stop air leaks; load insulation materials into equipment; choose insulation materials for each job
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 8211 Building and Plumbing Labourers | 8214 Insulation and Home Improvement Installers

### T00983 — Bus driver
Also called: School bus driver | bus operator | tour bus driver | charter bus driver | coach driver
Description: Bus drivers transport passengers along local, rural, chartered and intercity routes. They may collect payment and help people board and exit the bus safely.
Work activities: drive buses along planned routes; collect and check passenger payments; assist passengers with boarding; provide travel information; inspect the bus before driving; follow road and vehicle safety rules; assist others during emergencies; report hazards and emergencies
Lexical hints (may be wrong, ignore if they are): 7312 Bus and Coach Drivers | 7321 Delivery Drivers | 7213 Forklift Drivers

### T01085 — Business analyst
Also called: BA | senior business analyst | financial business analyst | projects business analyst | HR business analyst
Description: Business analysts design or recommend solutions to help organisations meet their goals.
Work activities: analyse business trends; consult with organisational staff; document business requirements; review and analyse budgets; estimate costs and savings; write business cases and simplify technical information; implement new business solutions like software; identify issues, risks and benefits of solutions
Lexical hints (may be wrong, ignore if they are): 2611 ICT Business and Systems Analysts | 2221 Financial Brokers | 2222 Financial Dealers

### T00097 — Business continuity adviser
Also called: Business continuity planner | business continuity analyst | emergency preparedness adviser | emergency response adviser | change control analyst | disaster...
Description: Business continuity advisers help organisations plan to recover from a disaster like an earthquake or pandemic. They assess risks and develop ways for businesses to continue to operate.
Work activities: help businesses recover from natural disasters; plan how businesses can continue to operate; prepare organisations for future challenges; write reports on risks and solutions; identify ways to grow businesses; check laws to see how they affect businesses; create training guides for staff; teach staff about rules and plans
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2611 ICT Business and Systems Analysts

### T00152 — Business intelligence analyst
Also called: Senior business analyst | business applications analyst | business intelligence specialist | business intelligence manager | business intelligence developer
Description: Business intelligence analysts collect and analyse organisational data and create reports to help businesses design solutions.
Work activities: collect and organise data; assess data quality; create electronic databases; analyse market and customer data; prepare analytical reports; present data insights to business leaders; create graphs and charts; research new industry trends and technology
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2244 Intelligence and Policy Analysts

### T00862 — Butcher
Also called: Meat worker | halal butcher | knife hand
Description: Butchers cut, trim and prepare portions of meat for sale in shops.
Work activities: cut meat into portions; prepare meat for sale; inspect meat for freshness; weight meat products; label meat; record stock and production information; order supplies like spices and packaging; calculate prices for meat products
Lexical hints (may be wrong, ignore if they are): 3512 Butchers and Smallgoods Makers | 8992 Deck and Fishing Hands | 8313 Meat, Poultry and Seafood Process Workers

### T00911 — Cabinet maker
Also called: Furniture maker | marine cabinet maker | joiner
Description: Cabinet makers make, assemble and repair wooden furniture and other wood products. They may make wooden parts and fittings or fit fixtures to wood products.
Work activities: make cabinets and other wooden products; cut wood pieces; attach handles, hinges and fittings; operate woodworking machines and tools; trim edges to a neat finish; measure materials; check finished cabinets for quality; estimate materials needed for each job
Lexical hints (may be wrong, ignore if they are): 2312 Marine Transport Professionals | 3312 Carpenters and Joiners | 3512 Butchers and Smallgoods Makers

### T00210 — Calibration technician
Also called: Calibration specialist | industrial measurement and control technician | instrument technician
Description: Calibration technicians inspect, test and maintain measuring devices and equipment to make sure they give accurate readings.
Work activities: inspect measuring devices and equipment; adjust equipment; maintain equipment; test products; make parts using machines; check finished products; record results; create drawings of equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00427 — Camera operator
Also called: Cinematographer | director of photography | first assistant | second assistant | focus puller | digital imaging technician | videographer
Description: Camera operators use digital or film cameras to record images, events and scenes for television, video and film productions.
Work activities: determine technical requirements of productions or projects; operate still or video cameras or related equipment; edit audio or video recordings; coordinate activities of production personnel; set up still or video cameras or related equipment; collaborate with others to determine technical details of productions; inspect sets or exhibits; select materials or props
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 2512 Medical Imaging Professionals | 5321 Keyboard Operators

### T00834 — Camera repair technician
Also called: Camera repair specialist | camera technician
Description: Camera repair technicians repair and adjust cameras and photographic equipment, including commercial video and motion picture camera equipment.
Work activities: repair cameras and photographic equipment; inspect cameras and photographic equipment; replace worn or broken parts; clean cameras and equipment; test cameras and equipment; adjust camera settings; read diagrams and instructions; order replacement parts and supplies
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00498 — Cardiac technician
Also called: Cardiology technician | cardiac physiology technician | electrocardiograph (ECG) technician | respiratory technician | cardiovascular perfutionist
Description: Cardiac technicians carry out tests that help cardiologists and physiologists diagnose and treat patients with heart and respiratory problems.
Work activities: operate medical instruments and equipment; test patient heart and lung functioning; monitor and diagnose health conditions; perform electrocardiograms (ECGs) and other medical tests; fit medical devices into patients; prepare patients for medical procedures; maintain sterile work areas and equipment; collect medical information from patients and whānau
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00465 — Cardiologist
Description: Cardiologists diagnose and treat patients with heart disease and other heart or blood conditions. They do consultations and may perform surgery.
Work activities: diagnose and treat patient heart problems; analyse test data; make treatment plans and prescribe medicine; see patients for specialist appointments; assess patients in the emergency room; perform medical procedures; do heart imaging; teach medical students
Lexical hints (may be wrong, ignore if they are): 2512 Medical Imaging Professionals | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00282 — Career consultant
Also called: Career adviser | careers adviser | careers counsellor | employment adviser | careers and employment facilitator | school guidance counsellor | life coach
Description: Career consultants advise clients on career decision making and development, job hunting, recruitment processes, and returning to work after an illness or accident.
Work activities: help people choose work, education and training; help with CVs, cover letters and job interviews; use career planning tools and resources; analyse labour market information; identify people’s skills and values; develop people’s career goals and plans; arrange work experience; develop training programmes
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 1343 School Principals | 7312 Bus and Coach Drivers

### T00596 — Caretaker
Also called: Building caretaker | school caretaker | building custodian | building superintendent | property supervisor
Description: Caretakers maintain and clean buildings and facilities such as schools, apartments, hospitals and office buildings.
Work activities: clean buildings and facilities; maintain outdoor grounds and gardens; restock building supplies; clean and service bathrooms; do basic repairs; organise tradespeople and other workers; maintain building security
Lexical hints (may be wrong, ignore if they are): 8991 Caretakers | 1343 School Principals | 3129 Other Building and Engineering Technicians

### T00690 — Cargo and freight agent
Also called: Import coordinator | export coordinator | customs broker | cargo agent
Description: Cargo and freight agents manage customer orders and arrange delivery of freight to and from transportation hubs and shipping terminals.
Work activities: arrange delivery of freight; track shipments; plan the best delivery routes; calculate shipping costs; recommend how to package goods; arrange insurance for valuable shipments; record shipping and delivery information; negotiate shipping and delivery prices
Lexical hints (may be wrong, ignore if they are): 2221 Financial Brokers | 8911 Freight and Furniture Handlers | 6121 Real Estate Sales Agents

### T00737 — Carpenter
Also called: Builder | cabinet maker | framer | joiner
Description: Carpenters build, repair and install structures made from wood and other construction materials.
Work activities: construct building frames; install building cladding; measure and cut building materials; install windows, staircases and doors; review building plans and drawings; renovate and repair homes; choose building materials
Lexical hints (may be wrong, ignore if they are): 3312 Carpenters and Joiners | 3991 Boat Builders and Shipwrights | 3512 Butchers and Smallgoods Makers

### T00738 — Carpet installer
Also called: Carpet layer | floor covering installer | carpet installer | carpet installer apprentice | carpeter | carpet layer apprentice
Description: Carpet installers lay, replace or repair carpet and underlay on floors.
Work activities: install carpet and other flooring materials; measure rooms and flooring areas; cut carpet and flooring to size; prepare floors before installation; inspect floors for damage and repair; smooth floors before laying carpet; plan flooring layouts; read plans and installation instructions
Lexical hints (may be wrong, ignore if they are): 3321 Floor Finishers | 8214 Insulation and Home Improvement Installers | 8393 Product Quality Controllers
