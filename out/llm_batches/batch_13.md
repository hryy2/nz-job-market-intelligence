# Crosswalk batch 13 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_13.json`. No prose around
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

### T00391 — Graphic designer
Also called: Graphic artist | digital designer | mac operator | visual communication designer
Description: Graphic designers create artwork, graphics and layouts for printed or electronic media.
Work activities: create artwork, graphics and layouts; create specific drawings and plans; use computer software to model designs; create digital designs and animations; discuss designs with clients; work with others to develop and improve designs; adapt designs for different formats and situations; give clients quotes and invoices
Lexical hints (may be wrong, ignore if they are): 2324 Graphic and Web Designers, and Illustrators | 7119 Other Machine Operators | 5321 Keyboard Operators

### T01126 — Greenkeeper
Also called: Groundsperson | caretaker | greenkeeper assistant | cricket curator | track assistant | greenspace operator | parks and open spaces assistant
Description: Greenkeepers prepare and maintain sports turf surfaces, like playing fields, golf courses, cricket grounds and horse racing tracks.
Work activities: prepare sports turf surfaces; operate and maintain turf machinery; mow sports turf surfaces; monitor turf health and growth; operate irrigation systems; apply fertilisers and soil treatments; apply weed, pest and disease controls; communicate with other workers and sports clubs
Lexical hints (may be wrong, ignore if they are): 3623 Greenkeepers | 8991 Caretakers | 7119 Other Machine Operators

### T00891 — Grinder operator
Also called: Tool grinder | tool repairer | tool sharpener | machine tool grinder | saw doctor | saw sharpener | machine operator
Description: Grinder operators use precision grinding or sharpening machines to finish and restore metal tools and objects.
Work activities: use grinding machines to finish metal; set machine controls for grinding; mount grinding wheels and attachments; monitor grinding machines; inspect finished surfaces for quality; measure parts for size; read drawings to understand job requirements; estimate job costs
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00594 — Grounds maintenance supervisor
Also called: Grounds and maintenance manager | head of grounds | turf manager | golf course superintendent | greens superintendent | race course groundsperson
Description: Grounds maintenance supervisors manage, supervise and recruit landscaping and grounds maintenance crews. They may prepare quotes for customers.
Work activities: recruit and train maintenance workers; supervise maintenance workers; set work standards; plan staff shifts and schedules; inspect condition of grounds; prepare quotes for clients; record work hours and activities; carry out audits of equipment
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6215 Retail Supervisors

### T00623 — Hairdresser and barber
Also called: Hair stylist | men's hairdresser | women's hairdresser | assistant hairdresser | hair colour technician | hair braider | hair cutter
Description: Hairdressers cut, style and colour hair, and barbers shave and trim hair, moustaches and beards.
Work activities: cut and shave client hair; style hair; wash and treat hair; help clients choose hairstyles; apply hair colours and treatments; give hair care advice; clean tools and equipment; keep the salon clean and tidy
Lexical hints (may be wrong, ignore if they are): 3911 Hairdressers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00767 — Hammerhand
Also called: Casual labourer | hammersmith | hammerhand construction | hammerhand building construction | carpentry assistant | labourer
Description: Hammerhands do basic tasks to help tradespeople on construction sites. They may prepare or clean work sites and equipment, and gather tools and materials.
Work activities: help build wooden structures and frames; measure materials for building work; cut wood for construction projects; drill holes in building materials; mark cutting and reference points; move building materials around work sites; gather tools for construction tasks; gather materials for building work
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 1331 Construction Managers | 8211 Building and Plumbing Labourers

### T00938 — Hand cutter
Also called: Fabric cutter | glass cutter | material cutter | stone cutter | fur cutter | leather cutter | rubber cutter
Description: Hand cutters use hand tools or hand-held power tools to cut and trim manufactured products and materials like fabric, stone, glass and rubber.
Work activities: cut products and materials; use hand and hand-held power tools; measure materials and products; mark cut lines; position patterns on equipment and materials; trim excess material; shape metal pieces; label finished pieces
Lexical hints (may be wrong, ignore if they are): 8992 Deck and Fishing Hands | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators | 7321 Delivery Drivers

### T00936 — Hand grinding and polishing worker
Also called: Metal polisher | concrete polisher | aluminium polisher
Description: Hand grinding and polishing workers use tools to grind, sand or polish metal, wood, stone, plastic or glass materials or products.
Work activities: grind materials using tools; polish materials using tools; smooth metal surfaces and edges; reshape metal pieces; measure pieces; draw guidelines on materials; clean workpieces; remove materials from equipment
Lexical hints (may be wrong, ignore if they are): 8992 Deck and Fishing Hands | 3232 Metal Fitters and Machinists | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators

### T01016 — Hand packer
Also called: Food packer | fruit packer | apple packer | packhouse worker | bakery packer | biscuit packer | meat packer
Description: Hand packers weigh, pack, seal and label materials and products to prepare them for transportation and delivery.
Work activities: pack materials and products for delivery; check that boxes and packages are safe; weigh products before packing; move materials, products and supplies; remove broken and damaged items; set up packaging tools and equipment; record packed goods; keep work areas safe and clean
Lexical hints (may be wrong, ignore if they are): 8321 Packers | 8512 Food Trades Assistants | 8992 Deck and Fishing Hands

### T00901 — Hand sewer
Also called: Sewing finisher | sewing repairer
Description: Hand sewers sew and alter fabric garments and products with a needle and thread. They may make patterns and designs.
Work activities: sew garments by hand; alter garments using needle and thread; measure pieces for size; align fabric pieces for sewing; adjust fabrics during sewing; cut fabric pieces to shape; trim excess fabric; smooth seams and finished surfaces
Lexical hints (may be wrong, ignore if they are): 3321 Floor Finishers | 8992 Deck and Fishing Hands | 8322 Product Assemblers

### T00777 — Hazardous materials removalist
Also called: Asbestos labourer | asbestos removal labourer | asbestos removal worker | asbestos removal specialist | waste oil collection and disposal specialist | labourer
Description: Hazardous materials removalists control or dispose of hazardous materials like asbestos, lead-based paint, waste oil and fuel.
Work activities: dispose of hazardous materials; inspect sites for hazardous materials; prepare hazardous waste for safe disposal; load and unload hazardous materials safely; drive trucks and specialised work vehicles; mix chemicals needed for clean up work; clean contaminated equipment and work sites; record safety and environmental information
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 8211 Building and Plumbing Labourers | 8414 Garden and Nursery Labourers

### T01096 — Health and safety inspector
Description: Health and safety inspectors assess workplaces and work activities to ensure employers are keeping employees safe at work. They may educate people about health and safety, investigate accidents and lead prosecutions.
Work activities: inspect workplaces for health and safety issues; ensure workplace safety rules are followed; ensure workers have correct safety gear; investigate accidents and serious safety events; investigate work-related health issues; write health and safety reports; inform employers about health and safety standards; take legal action and appear in court
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers | 4115 Indigenous Health Workers

### T00527 — Health care assistant
Also called: Caregiver | personal care assistant | nurse aide
Description: Health care assistants help and support disabled, ill, injured and elderly people with basic health care.
Work activities: help patients dress, wash and eat; clean and restock medical wards; do laundry, cleaning and shopping; take patients to appointments; report patient concerns or accidents; assist with administrative tasks; follow health and safety procedures; provide emotional support to patients
Lexical hints (may be wrong, ignore if they are): 5211 Personal Assistants | 2543 Nurse Managers | 4234 Special Care Workers

### T00521 — Health data administrator
Also called: Medical administrator | medical records analyst | support officer health records
Description: Health data administrators help design and develop computerised health care systems. They may analyse patient information.
Work activities: design and develop health data systems; analyse patient data; maintain privacy laws and standards; collect medical information; classify and sort patient information; develop data management procedures; maintain data quality and security; help people find information
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 4115 Indigenous Health Workers

### T00119 — Health information systems coordinator
Also called: Health database administrator | medical records administrator | clinical records adviser | medical records assistant | patient information coordinator |...
Description: Health information systems coordinators manage health care data and digital records systems. They may organise patient information, control databases and train staff.
Work activities: manage health data and records; make sure patient records are safe and private; keep health data updated; fix issues with health information systems; train staff to use health data systems; follow health rules and laws about data; work with IT teams to improve systems; create reports from health data
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 3112 Medical Technicians | 2249 Other Information and Organisation Professionals

### T00291 — Health promoter
Also called: Community health educator | public health adviser | community health worker | asthma educator | dental health adviser | first aid instructor | health coach
Description: Health promoters support whānau and communities to have better health and wellbeing. They work with health agencies to develop and deliver programmes and policies.
Work activities: plan programmes to improve community health; develop educational policies; present information and programmes to communities; organise social and health programme activities; develop tools to assess needs; assess people’s social services needs; collect community health information; supervise workers
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 4115 Indigenous Health Workers | 2253 Public Relations Professionals

### T00826 — Heat pump, refrigeration and air-conditioning technician
Also called: HVAC technician | heat pump installer | heat pump technician | air conditioning technician | refrigeration engineer
Description: Heat pump, refrigeration and air-conditioning technicians install, service and repair refrigeration and air-conditioning systems and equipment.
Work activities: install refrigeration and air conditioning systems; service refrigeration and air conditioning systems; repair heating and cooling equipment; test system parts for safety; replace worn and damaged parts; adjust systems to work better; talk with customers about equipment problems; read plans and installation diagrams
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00888 — Heat treating equipment operator
Also called: Heat treater | annealing machine operator | metal annealer | temperer | hardening machine operator | coating machine operator | furnace operator
Description: Heat treating equipment operators use heating equipment to harden, coat or heat treat metal or plastic objects.
Work activities: harden metal and plastic parts; operate ovens and heat treatment equipment; adjust temperatures for heat treatment requirements; set up heat treatment equipment; load items into ovens and furnaces; inspect treated parts for quality; apply protective coatings to parts; record production information
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 3232 Metal Fitters and Machinists

### T00747 — Heavy equipment operator
Also called: Earthmoving machine operator | excavator operator | bulldozer operator | asphalt operator | construction equipment operator | engineering equipment operator
Description: Heavy equipment operators drive or control heavy equipment to dig and build tunnels, roads and other projects.
Work activities: operate heavy machinery; move soil, rocks and building materials; position machinery for safe operation; load and unload construction materials; clear land and prepare work sites; monitor construction work and equipment; guide machinery into correct position; inspect equipment for damage or repairs
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 2339 Other Engineering Professionals | 1331 Construction Managers

### T00816 — Heavy equipment technician
Also called: Heavy equipment mechanic | heavy equipment repair technician | heavy diesel mechanic | field service mechanic | construction machinery mechanic | earthmoving...
Description: Heavy equipment technicians identify issues, repair and maintain machines and heavy vehicles like bulldozers, cranes and excavators, and other equipment.
Work activities: repair heavy machines and vehicles; inspect heavy machines and vehicles; replace faulty mechanical parts; test machinery and equipment for safety; read repair manuals and technical instructions; record repair and maintenance work; talk with workers about equipment problems; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 1331 Construction Managers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00980 — Heavy truck driver
Also called: Linehaul driver | long haul driver | articulated driver | tow truck operator
Description: Heavy truck drivers drive large trucks or truck and trailer units to transport goods and materials.
Work activities: follow driving and road safety rules; check load condition; make sure load is secure on truck; inspect truck regularly; collect and deliver goods; plan delivery routes; log work hours; weigh truck before and after loading
Lexical hints (may be wrong, ignore if they are): 7331 Truck Drivers | 7321 Delivery Drivers | 7213 Forklift Drivers

### T01082 — Helicopter pilot
Also called: Search and rescue helicopter pilot | emergency helicopter pilot | navy helicopter pilot | copter pilot
Description: Helicopter pilots fly helicopters to transport people and cargo, and to provide air rescue and ambulance services.
Work activities: fly helicopters; plan flights; work with air traffic control; share safety information with people; check and maintain the helicopter; load and secure cargo; rescue people in dangerous situations; help fight forest fires
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 5412 Information Officers | 3126 Safety Inspectors

### T00259 — Historian
Also called: Art historian | historiographer | oral historian | public historian | historical researcher | heritage consultant | archivist
Description: Historians research, analyse, interpret and write about the past by studying historical documents, records and other sources.
Work activities: research the past; collect information from people; study old documents and records; analyse historical events and ideas; share historical information; prepare reports and presentations; teach social science students
Lexical hints (may be wrong, ignore if they are): 2253 Public Relations Professionals | 2242 Archivists, Curators and Records Managers | 2542 Nurse Educators and Researchers

### T01010 — Hoist operator
Also called: Hoist driver | fork hoist driver | forklift and reach hoist operator | container hoist driver | container hoist operator
Description: Hoist operators control power-operated hoists or winches to lift and move heavy materials in construction, manufacturing and transport sites.
Work activities: control hoists and winches to move materials; load and unload heavy materials; monitor machine and equipment gauges; set up machines and equipment; check machines for safety; climb ladders and vehicles; connect cables or electrical lines; coordinate work with others
Lexical hints (may be wrong, ignore if they are): 7213 Forklift Drivers | 7119 Other Machine Operators | 7121 Crane, Hoist and Lift Operators

### T01123 — Horse trainer
Also called: Thoroughbred horse trainer | racehorse trainer | equine trainer | sport horse trainer | harness racehorse trainer | dressage horse trainer | eventing horse...
Description: A horse trainer prepares horses for competitions. They may specialise in certain events like horse racing or equestrian sports.
Work activities: train horses for events; monitor horse health and fitness; plan horse training programmes; prepare horses for event days; supervise stable workers and riders; manage horse feeding; organise horse transport and travel; maintain training and health records
Lexical hints (may be wrong, ignore if they are): 3611 Animal Attendants and Trainers | 4523 Sports Coaches, Instructors and Officials | 4521 Fitness Instructors

### T01112 — Horticultural consultant
Also called: Assistant horticultural consultant | agronomist | horticultural adviser | crop consultant | environmental consultant
Description: Horticultural consultants advise growers and organisations on business efficiency, crop production and land management.
Work activities: provide advice to growers; run tests on soil and plant health; make recommendations on soil and plant health; identify plant pests, diseases and weeds; provide planting schedules and crop rotations; run research trials to improve production; report findings and recommendations; write research papers, articles and editorials
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 2343 Environmental Scientists | 2513 Occupational and Environmental Health Professionals

### T00530 — Hospital orderly
Also called: Hospital ward assistant | patient care assistant | wardsperson
Description: Hospital orderlies transport patients in hospital beds and wheelchairs. They also move equipment, restock supplies and do cleaning.
Work activities: move patients around hospitals safely; help patients with personal care; assist patients with their mobility; maintain ward supplies; transport biological and medical material; clean wards and operating theatres; deliver documents, supplies and equipment; record health information
Lexical hints (may be wrong, ignore if they are): 4234 Special Care Workers | 4233 Nursing Support and Personal Care Workers | 5211 Personal Assistants

### T00680 — Hotel and motel receptionist
Also called: Front of house | hotel receptionist | motel receptionist
Description: Hotel and motel receptionists check guests in and out, make reservations, process payments, and provide general customer service and information.
Work activities: check guests in and out of accommodation; greet guests and visitors; make hotel and motel bookings; process customer payments; communicate with guests to resolve problems; help guests with general information; do administrative tasks
Lexical hints (may be wrong, ignore if they are): 5421 Receptionists | 4314 Hotel Service Managers | 5412 Information Officers

### T00628 — Hotel porter
Also called: Concierge | luggage porter | night porter | guest service attendant | valet | baggage checker | bellhop
Description: Hotel porters move luggage to and from guests’ rooms and may park guests’ vehicles.
Work activities: move luggage for guests; welcome guests on arrival; book taxis and restaurants for guests; give information about local attractions; deliver items to guests' rooms; assist people with special needs; clean and tidy work and public areas; explain hotel rules and procedures
Lexical hints (may be wrong, ignore if they are): 4314 Hotel Service Managers | 4518 Other Personal Service Workers | 1321 Corporate Services Managers

### T00597 — Housekeeper
Also called: Housekeeping attendant | hotel housekeeper | room attendant | cleaner
Description: Housekeepers clean and service rooms in private homes and accommodation facilities like hotels and motels.
Work activities: clean and tidy living rooms and bathrooms; change linen, towels and bathroom supplies; make sure cleaning tasks meet high standards; remove rubbish and restock items; help guests with questions and requests; report issues and damage to managers; maintain cleaning tools and equipment; sort and organise materials and products
Lexical hints (may be wrong, ignore if they are): 8114 Housekeepers | 8116 Other Cleaners | 4314 Hotel Service Managers
