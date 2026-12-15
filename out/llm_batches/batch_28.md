# Crosswalk batch 28 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_28.json`. No prose around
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

### T01133 — UAV pilot

### T00909 — Upholsterer
Also called: Furniture upholsterer | car upholsterer | leather upholsterer
Description: Upholsterers make and repair coverings used for furniture or vehicles. They may install or repair furniture springs, padding, linings and framework.
Work activities: make coverings for furniture and vehicles; cut fabrics; measure materials; operate sewing machines and tools; assemble upholstery pieces together; adjust fabrics for proper fit; repair damaged furniture and upholstery; read work orders for design requirements
Lexical hints (may be wrong, ignore if they are): 8111 Car Detailers | 8911 Freight and Furniture Handlers | 7119 Other Machine Operators

### T00479 — Urologist
Also called: Urologic surgeon | genitourinary surgeon
Description: Urologists diagnose and treat diseases and disorders of the urinary tract, kidneys, bladder and the male reproductive system.
Work activities: see patients for specialist appointments; diagnose urinary system diseases and disorders; treat male reproductive system issues; treat chronic diseases and disorders; take and review medical images; prescribe medication; perform surgery; teach medical students
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T01095 — User experience designer
Also called: UX designer | UX developer | UX/UI designer | UI designer | experience designer
Description: User experience designers design how products like websites and apps look and work, based on users' needs. They do market research and user tests, analyse trends and improve designs based on users’ feedback.
Work activities: design websites and apps; plan website and app navigation; test website designs; create design drafts; work with developers and writers; talk to clients and users about needs; research design ideas
Lexical hints (may be wrong, ignore if they are): 2612 Multimedia Specialists and Web Developers | 2323 Fashion, Industrial and Jewellery Designers | 2324 Graphic and Web Designers, and Illustrators

### T00177 — Validation engineer
Also called: Verification engineer | quality assurance engineer | test and validation engineer | test engineer | compliance engineer | validation specialist
Description: Validation engineers design procedures and tests to make sure a company's manufacturing equipment and products meet performance, quality and safety standards.
Work activities: test and improve industrial equipment and systems; design tests for industrial equipment; collect and analyse data; write data reports; document technical details; keep and organise records; conduct audits and validation tests; assess and adjust instruments and equipment
Lexical hints (may be wrong, ignore if they are): 2632 ICT Support and Test Engineers | 2333 Electrical Engineers | 8393 Product Quality Controllers

### T01012 — Vehicle groomer and cleaner
Also called: Vehicle detailer | vehicle service agent | car cleaner | car groomer
Description: Vehicle groomers and cleaners wash cars and other vehicles and clean their interiors.
Work activities: wash cars and other vehicles; vacuum and clean inside of vehicles; clean door edges and rubber trims; remove scratches from vehicle surfaces; steam clean engines; check oil, water and tyre pressure; move and park cars safely; pick up and drop off cars
Lexical hints (may be wrong, ignore if they are): 8116 Other Cleaners | 8111 Car Detailers | 3243 Vehicle Painters

### T01004 — Vehicle inspector
Also called: WoF inspector | CoF inspector
Description: Vehicle inspectors inspect transportation equipment, vehicles and systems to make sure they comply with regulations and safety standards.
Work activities: inspect vehicles for safety and damage; test parts and systems for problems; suggest vehicle repairs and improvements; investigate crashes, incidents and complaints; write reports about accidents and incidents; review documents for correct policies and regulations; work with transport and safety agencies
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 3243 Vehicle Painters | 5995 Inspectors and Regulatory Officers

### T00841 — Vending machine technician
Also called: Vending machine repairer | equipment services technician
Description: Vending machine technicians install, service and repair coin operated vending or amusement machines like arcade games, slot machines, and drink and snack dispensers.
Work activities: install vending machines; service and repair vending machines; inspect machines for damage and faults; test vending machines; travel to sites for repairs; collect money from vending machines; record repair and maintenance work; document daily service activities
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3112 Medical Technicians | 4518 Other Personal Service Workers

### T00453 — Veterinarian
Also called: Vet | veterinary surgeon | animal doctor | veterinary doctor | certifying veterinarian | veterinary officer | veterinary surgeon
Description: Veterinarians treat animals that need medical or health care as a result of disease, illness or injury.
Work activities: treat sick and injured animals; give advice about animal health and welfare; develop specialised skills for surgery; prescribe medicine for animals; investigate viruses and control outbreaks; manage national disease control programmes; work with farmers on breeding and production; assist animals to give birth
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 3613 Veterinary Nurses | 3611 Animal Attendants and Trainers

### T00542 — Veterinary assistant
Also called: Animal healthcare assistant | veterinary nursing assistant
Description: Veterinary assistants support vets and veterinary nurses by handling, feeding and giving medications to animals. They also prepare lab and surgical equipment.
Work activities: hold patients to ensure proper positioning or safety; monitor patients to detect health problems; monitor patient progress or responses to treatments; give medications or immunizations; control prescription refills or authorisations; clean patient rooms or patient treatment rooms; assess physical conditions of patients to aid in diagnosis or treatment; conduct diagnostic tests to determine patient health
Lexical hints (may be wrong, ignore if they are): 3613 Veterinary Nurses | 3611 Animal Attendants and Trainers | 4233 Nursing Support and Personal Care Workers

### T00510 — Veterinary nurse
Also called: Animal nurse | animal health nurse | veterinary technologist | herd testing technician
Description: Veterinary nurses carry out medical tests and provide support to veterinarians in the treatment and diagnosis of animal diseases.
Work activities: care for sick and injured animals; assist vets during examinations; prepare animals for surgery; monitor anaesthesia during operations; clean and sterilise equipment; give animals medicine and treatments; collect samples and run tests; feed, exercise and monitor animals
Lexical hints (may be wrong, ignore if they are): 3613 Veterinary Nurses | 2543 Nurse Managers | 3112 Medical Technicians

### T00135 — Video game designer
Also called: Game creator | gaming designer | gaming developer | game designer | level designer | game artist | game animator
Description: Video game designers plan and create the look, stories, characters and rules of electronic games for computers, mobiles and gaming consoles.
Work activities: design video game features; develop video game rules, characters and storylines; test and improve gameplay; write design and gameplay documents; test software performance; work with others on large projects; organise project data; adapt games to different consoles and devices
Lexical hints (may be wrong, ignore if they are): 2612 Multimedia Specialists and Web Developers | 2323 Fashion, Industrial and Jewellery Designers | 2324 Graphic and Web Designers, and Illustrators

### T01132 — Videographer

### T01113 — Vineyard worker
Also called: Vineyard operator | vineyard machinery operator | vineyard hand
Description: Vineyard workers maintain, water, harvest and spray vineyards. They may drive tractors and operate heavy machinery.
Work activities: trim, mow, mulch and net vineyards; wrap and train grapevines; harvest grapes; monitor for pests and diseases; operate tractors and other heavy machinery; spray herbicide and fungicide; follow health and safety rules; check and maintain irrigation systems
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 8992 Deck and Fishing Hands

### T01141 — Visual effects artist

### T00386 — Visual effects artist and animator
Also called: Illustrator | VFX artist | cartoonist | web animator | 2D animator | 3D animator | motion designer
Description: Visual effects artists and animators design and create visual effects and animations for advertisements, gaming, film, television or the internet.
Work activities: create visual effects and animations; create advertisements; design digital characters and environments; prepare storyboards; develop design concepts; draw technical illustrations; use animation and visual effects software; adapt work to different devices and formats
Lexical hints (may be wrong, ignore if they are): 2324 Graphic and Web Designers, and Illustrators | 2612 Multimedia Specialists and Web Developers | 2323 Fashion, Industrial and Jewellery Designers

### T00393 — Visual merchandiser
Also called: Display artist | window dresser
Description: Visual merchandisers design and install displays of clothing, furniture and other products in windows and retail store interiors. They may work on product campaigns or promotional events.
Work activities: develop creative ideas for promotions; design and create displays; pick materials and props for displays; arrange products, props and artwork for displays; keep up with trends to create new designs; train retail staff to set up displays; work with marketing teams on campaigns; keep records of display plans and materials
Lexical hints (may be wrong, ignore if they are): 1421 Retail Managers | 6215 Retail Supervisors | 2251 Advertising and Marketing Professionals

### T00036 — Viticulturist
Also called: Grape grower | vineyard manager | viticultural contractor | vineyard technical officer | viticulture worker | vineyard operator | vineyard supervisor
Description: Viticulturists grow and harvest grapes from vineyards for wine production and advise on crop management.
Work activities: manage vineyard operations; grow and harvest grapes; supervise vineyard staff; prune grapevines; sell grapes to wineries; maintain records and data; monitor vineyards for pests and diseases; sample grapes to check maturity
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1335 Production Managers

### T00344 — Vocational education teacher
Also called: Polytechnic lecturer | institute of technology lecturer | training college tutor | social work tutor | tutor | study skills tutor
Description: Vocational education teachers deliver training courses in applied subjects like trades, fine arts, manufacturing and information technology. They may also oversee apprenticeships.
Work activities: teach students in applied subjects; give students practical training; evaluate student work; oversee apprenticeships; monitor student performance; give tests to check progress; tutor students who need extra help; plan educational activities
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 2422 Vocational Education Teachers or Polytechnic Teachers

### T00587 — Waiter and waitress
Also called: Front of house | food and beverage attendant | server | wait staff | waitperson
Description: Waiters and waitresses take orders and serve food and beverages.
Work activities: take customer orders; serve food and drinks; explain menus to customers; pass orders to kitchen staff; process customer bills and payments; clear dirty dishes and tableware; clean dining areas; handle customer complaints
Lexical hints (may be wrong, ignore if they are): 4315 Waiters | 8512 Food Trades Assistants | 8311 Food and Drink Factory Workers

### T00741 — Wall and floor tiler
Also called: Tiler | floor and wall tiler
Description: Wall and floor tilers install and repair ceramic, concrete, stone and other hard tiles to walls, floors, bathroom or kitchen surfaces, patios and swimming pool areas.
Work activities: install tiles; calculate costs and quantities of tiling materials; cut tiles, stone and other materials; spread concrete; measure and mark wall and floor tiling areas; apply waterproofing materials to showers and bathrooms; use sticking materials on walls and floors; seal and polish tiles
Lexical hints (may be wrong, ignore if they are): 3321 Floor Finishers | 3333 Roof Tilers | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators

### T00780 — Wastewater service technician
Also called: Liquid waste technician | liquid waste truck operator | septic tank technician | septic tank cleaner | suction truck operator | vacuum truck operator
Description: Wastewater service technicians clean, unblock and repair sewerage pipes, septic tanks and stormwater drains, and drive trucks to remove the waste.
Work activities: clean wastewater systems; inspect wastewater systems; maintain wastewater pipes and equipment; remove hazardous waste from work sites; drive trucks and service vehicles; measure work areas before repairs; record wastewater and repair information; communicate with workers about projects
Lexical hints (may be wrong, ignore if they are): 8116 Other Cleaners | 7331 Truck Drivers | 4518 Other Personal Service Workers

### T00837 — Watchmaker and repairer
Also called: Clockmaker | horologist | watch repairer | clock repairer
Description: Watchmakers and repairers fix and assemble mechanical and electronic watches and clocks.
Work activities: fix watches and clocks; inspect watches and clocks; replace worn or damaged parts; put watches and clocks back together; adjust devices for accurate timekeeping; test watches and clocks; lubricate moving parts; clean watches and clocks
Lexical hints (may be wrong, ignore if they are): 3423 Electronics Trades Workers | 2632 ICT Support and Test Engineers | 3125 Mechanical Engineering Draftspersons and Technicians

### T00167 — Water and wastewater engineer
Also called: Water resources engineer | water supply engineer | water operations engineer | wastewater engineer | water flow engineer | wastewater process engineer |...
Description: Water and wastewater engineers design systems and oversee projects involving wastewater disposal, clean water supply and flooding impacts. They may supervise and advise technical staff.
Work activities: design water supply, wastewater and flooding systems; oversee construction of water infrastructure; design and build water treatment plants; monitor, test and improve water systems; assess and minimize environmental impacts; meet public health standards; find ways to improve efficiency; assess flood risks
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2231 Human Resource Professionals | 8399 Other Factory Process Workers

### T00924 — Water and wastewater treatment plant operator
Also called: Wastewater treatment plant operator | water treatment plant operator
Description: Water and wastewater treatment plant operators control and maintain the equipment and treatment processes in wastewater and water treatment plants.
Work activities: control water and wastewater treatment systems; operate water treatment equipment and machines; monitor systems to keep water safe; collect water samples for testing; test water for quality and safety; record water treatment information; maintain treatment equipment and machinery; clean equipment and work areas
Lexical hints (may be wrong, ignore if they are): 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators | 7219 Other Mobile Plant Operators

### T00052 — Water resource specialist
Also called: Hydrologist | stream control officer | water inspector | water modeller | water supply modeller | water network planner | water network modeller
Description: Water resource specialists manage research projects related to water resources like supply, quality, regulations and environmental issues.
Work activities: manage water resources research projects; study water quality and environmental data; create plans to protect water resources; test new water treatment technologies; find ways to improve water use; check how well environmental projects work; write reports for funding projects; share information on water sustainability
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 2631 Computer Network Professionals | 1323 Human Resource Managers

### K00008 — Weaver
Also called: Māori fibre artist | Māori textile artist
Description: Weavers use traditional weaving techniques and traditional and modern tools and materials to design and create artwork and taonga to represent cultural stories, genealogy and other ideas.
Work activities: develop design concepts for weaving; talk to clients about weaving processes; research special designs and symbols; gather and process weaving materials; create detailed and technical illustrations; weave original objects for exhibition and commercial purposes; manage orders and schedule weaving projects; prepare and send artwork to buyers and exhibitors
Lexical hints (may be wrong, ignore if they are): 4234 Special Care Workers | 8112 Commercial Cleaners | 8399 Other Factory Process Workers

### T00137 — Web administrator
Also called: Website administrator | web coordinator | administrator | web master | web production administrator | web support engineer
Description: Web administrators manage the development, testing, security, design and maintenance of websites and web-based applications.
Work activities: maintain and improve websites; manage digital information security; find and fix website problems; improve website user experience; develop software programs; analyse website data; test website changes; write operational documents
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 2632 ICT Support and Test Engineers

### T01125 — Web content adviser
Also called: Digital content adviser | web publisher | content coordinator | website content developer | digital content specialist | content designer | web administrator
Description: Web content advisers create, publish and maintain content for websites. They may research and write content and analyse website data.
Work activities: write and edit web content; publish web content; fix website issues; work with designers and computer programmers; plan content updates; source and review images and video content; use web tools to measure and analyse data; report on web activity
Lexical hints (may be wrong, ignore if they are): 2612 Multimedia Specialists and Web Developers | 2324 Graphic and Web Designers, and Illustrators | 2491 Education Advisers and Reviewers

### T01129 — Web content advisor
Lexical hints (may be wrong, ignore if they are): 2612 Multimedia Specialists and Web Developers | 2324 Graphic and Web Designers, and Illustrators
