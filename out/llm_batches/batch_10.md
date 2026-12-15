# Crosswalk batch 10 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_10.json`. No prose around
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

### T00205 — Environmental engineering technician
Also called: Environmental technical support officer | environmental equipment technician | environmental instruments technical specialist
Description: Environmental engineering technicians build, test and repair equipment used to monitor air, water or soil pollution. They may assist environmental engineers.
Work activities: build equipment to monitor the environment; collect samples of water, soil and materials; test how equipment performs; dispose of hazardous waste; package samples for transport; maintain clean work areas; write reports
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 3129 Other Building and Engineering Technicians

### T00240 — Environmental restoration planner
Also called: Environmental restoration specialist | environmental planner | reserves planner | resource planner
Description: Environmental restoration planners oversee the implementation of restoration projects. They use scientific data to develop strategies for restoration, monitoring and management.
Work activities: plan environmental conservation and restoration projects; inspect condition of natural environments; collect and analyse environmental data and samples; develop plans to manage natural and renewable resources; advise about environmental management and conservation; supervise and train scientific workers; share research results; make sure people follow environmental law
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2231 Human Resource Professionals | 1323 Human Resource Managers

### T00238 — Environmental scientist
Also called: Ecologist | environmental monitoring scientist | environmental research scientist | air pollution scientist | ecological researcher | environmental research...
Description: Environmental scientists research ways to identify, control or prevent pollution and environmental hazards. They may create reports and recommend actions based on their findings.
Work activities: provide advice about environmental management and conservation; develop and improve sustainability plans and projects; research pollution and environmental hazards; provide people with technical information; collect scientific environmental data; make sure environmental laws are followed; write reports on environmental issues; develop sustainable industrial or developmental methods
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2311 Air Transport Professionals | 2513 Occupational and Environmental Health Professionals

### T00268 — Environmental technician
Also called: Air quality technician | ecological technician | environmental technical officer | resource quality officer | water and soil technician | sampling technician |...
Description: Environmental technicians collect samples and carry out tests to help environmental professionals investigate pollution and hazards.
Work activities: collect and record environmental samples and data; carry out tests; inspect and adjust equipment; share environmental information; develop plans and projects to protect the environment; lead conservation programmes; give advice about environmental rules and plans; prepare scientific reports and presentations
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 3131 ICT Support Technicians | 3114 Science Technicians

### T00230 — Epidemiologist
Also called: Public health advisor | public health analyst | epidemiology analyst | veterinary epidemiologist | epidemiology adviser | quarantine scientist
Description: Epidemiologists study causes and patterns of disease and other negative health outcomes in humans and animals. They develop ways to detect and control outbreaks of infectious diseases.
Work activities: study diseases and health outcomes; plan biological research; lead medical science or health care programmes; share information with government agencies; prepare reports and presentations; create standards for work processes and medical care; guide scientists and health staff; research diseases and parasites
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 3613 Veterinary Nurses | 2253 Public Relations Professionals

### T00080 — Estimator
Also called: Cost estimator | pricing estimator | manufacturing estimator | fabrication estimator | building estimator | construction estimator
Description: Estimators prepare quotes and cost estimates for product manufacturing and building and construction projects, or to decide the price of a product or service.
Work activities: estimate costs for products, projects and services; prepare quotes and cost estimates; analyse business and financial data; budget for products and projects; discuss costs and budgets with staff; track money and financial details; create and arrange financial documents; set up business and budget systems
Lexical hints (may be wrong, ignore if they are): 1331 Construction Managers | 3129 Other Building and Engineering Technicians | 8217 Structural Steel Construction Workers

### T00089 — Event manager
Also called: Conference manager | event coordinator | event planner | event logistics manager | visits and event manager | communications and event manager
Description: Event managers run events for an organisation or client. They arrange venues, plan activities and schedules, and organise staff, budgets and promotional materials.
Work activities: plan and run events for clients; book venues, staff and equipment; manage event budgets and spending; organise event schedules and activities; check event spaces meet requirements; deal with customer questions and concerns; negotiate contracts with suppliers; prepare financial reports for events
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1493 Conference and Event Organisers

### T00059 — Exercise and wellness coordinator
Also called: Wellness manager | club manager | gym manager | fitness and wellness manager
Description: Exercise and wellness coordinators run health programmes and services in gyms and organisations.
Work activities: run health and exercise programmes; plan fun and active events; help people to join activities; help people build confidence and skills; support mental and physical wellbeing; monitor and record people's progress; discuss progress with families and health experts; check if programmes are working well
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 4521 Fitness Instructors

### T00634 — Exercise instructor
Also called: Gym instructor | personal trainer | fitness instructor | swim instructor
Description: Exercise instructors coach and train people in physical exercises to improve health and fitness. They may specialise in certain types of exercise or work as personal trainers.
Work activities: train people in physical exercises; teach people safe exercise techniques; show clients how to use equipment; check client fitness and strength levels; create exercise programmes for clients; encourage people to exercise correctly; teach healthy lifestyle habits; check and maintain equipment safely
Lexical hints (may be wrong, ignore if they are): 4521 Fitness Instructors | 5211 Personal Assistants | 4518 Other Personal Service Workers

### T01057 — Exhibition and collections technician
Also called: Exhibition preparator | museum and collections technician | gallery technician
Description: Exhibition and collections technicians prepare, install and maintain exhibitions and displays in art galleries and museums.
Work activities: unpack and arrange items for exhibitions; take down and pack displays safely; check and maintain items on display; help artists and curators; build models, furniture and fittings; set up sound and visual effects; work with other staff to install items
Lexical hints (may be wrong, ignore if they are): 4514 Gallery, Museum and Tour Guides | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00869 — Extrusion operator
Also called: Extruding machine operator | extruder operator | plastics technician | thermoforming machine operator | production machine operator
Description: Extrusion operators use extrusion machines to turn plastic, metal and other materials into processed shapes and forms.
Work activities: operate extrusion machines to shape materials; select machine and tools for each job; set machine settings; mount dies and attachments onto machines; adjust temperatures for smooth extrusion; inspect finished products; package finished products; clean work areas and equipment
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 1335 Production Managers | 7123 Engineering Production Workers

### T00889 — Fabricator
Also called: Template maker | metal fabricator | plastics fabricator | metal layout fabricator | light fabricator | welder fabricator | cabinetry fabricator
Description: Fabricators mark out metal or plastic for processing, and cut, fit and assemble pieces.
Work activities: mark metal with cutting lines; cut metal using machines; lay out parts for assembly; align parts for correct fit; assemble metal parts and structures; attach fittings and accessories; plan how metal parts will be made; calculate sizes and measurements for parts
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 3512 Butchers and Smallgoods Makers | 7119 Other Machine Operators

### T00012 — Facilities manager
Also called: Building manager | asset manager | facilities coordinator | regional facilities manager | facilities and maintenance manager | facilities supervisor |...
Description: Facilities managers manage buildings and facilities to ensure they are safe and fit for purpose.
Work activities: manage buildings so they're safe; oversee building maintenance and compliance; manage health and safety risks; plan for future needs and growth; manage sustainability of buildings; manage building purchases or leases; oversee workspace design projects; monitor heating, ventilation and air conditioning systems
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1321 Corporate Services Managers

### T00965 — Factory process worker
Also called: Process worker | assembly line worker | assembly worker | factory hand | manufacturing process worker | factory production worker | factory worker
Description: Factory process workers operate basic machinery and equipment in processing and manufacturing plants. They may do routine tasks like cleaning work areas and equipment.
Work activities: use manufacturing and processing machines; load materials into machines and equipment; adjust machine controls; remove finished products from machines; check product quality; sort materials and products; count finished products; adjust machine controls
Lexical hints (may be wrong, ignore if they are): 8399 Other Factory Process Workers | 1335 Production Managers | 7123 Engineering Production Workers

### T00283 — Family and marriage counsellor
Also called: Family violence counsellor | family therapist | couples' counsellor | marriage guidance counsellor | family counselling psychologist | family and marriage case...
Description: Family and marriage counsellors help individuals, couples and families deal with marriage and relationship difficulties. They may develop treatment plans or refer clients to specialists.
Work activities: teach life skills or strategies to clients or their families; counsel clients or patients regarding personal issues; develop treatment plans for patients or clients; maintain client records; collect information about clients; interview clients to gather information about their backgrounds, needs, or progress; counsel clients regarding interpersonal issues; confer with clients to discuss treatment plans or progress
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 1112 General Managers | 1399 Other Specialist Managers

### T00724 — Farm assistant
Also called: Dairy farm assistant | cattle farm worker | farm worker | general farm hand | farm general | general hand
Description: Farm assistants help farmers manage and breed livestock and do other tasks on farms.
Work activities: care for animal welfare; feed and water animals; prepare animals for transportation; operate, maintain and clean farming equipment; care for animals during sickness and birth; build and maintain fencing and water systems; help with repairs and maintenance of buildings; keep records of animal stock and farming equipment
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 8992 Deck and Fishing Hands | 1213 Livestock Farmers

### T00082 — Farm labour contractor
Also called: Agricultural contractor | farm contractor | dairy farm contractor | rural farm contractor | farm labour contracting business owner
Description: Farm labour contractors hire seasonal workers for the planting, cultivating and harvesting of agricultural products. They may train, transport and accommodate workers.
Work activities: hire seasonal workers for farm jobs; manage training and tasks for workers; arrange transport and housing for workers; manage worker pay and taxes; make sure workers follow farm rules; give farm tools and equipment to workers; oversee daily farm work; plan schedules for planting and harvesting
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 2611 ICT Business and Systems Analysts | 7211 Agricultural, Forestry and Horticultural Plant Operators

### T00069 — Farm products buyer and purchasing agent
Also called: Wool buyer | grain buyer | purchasing agent | agricultural and horticultural field representative | technical field representative | arable and pastoral...
Description: Farm products buyers and purchasing agents find agricultural products for organisations to use or resell.
Work activities: find and buy farm products for businesses; research and choose new suppliers; discuss prices and contracts with suppliers; order goods and services for the farm; keep track of payments and deliveries; manage logistics and business operations; analyse market trends and adjust strategies; maintain accurate data in systems
Lexical hints (may be wrong, ignore if they are): 2254 Technical Sales Representatives | 6113 Sales Representatives | 6211 Sales Assistants (General)

### T00033 — Farmer and farm manager
Also called: Beef cattle farmer | dairy farmer | deer farmer | goat farmer | pig farmer | poultry farmer | sheep farmer
Description: Farmers and farm managers oversee the daily activities of livestock farms. They may train staff and do administration and maintenance tasks.
Work activities: manage daily care and shelter for farm animals; oversee breeding programmes and herding; buy and sell livestock or farms; hire and supervise farm workers; maintain and repair farm equipment; buy feed, machinery and farm supplies; maintain farm buildings, yards and fences; manage budgets and farming records
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1213 Livestock Farmers

### T00389 — Fashion designer
Also called: Clothing designer | costume designer | textile designer | apparel designer | garment technician | fashion stylist | textile product designer
Description: Fashion designers design clothing, accessories and shoes. They may design one-off pieces or work in teams to design a range of mass-produced items or seasonal collections.
Work activities: design clothing, accessories and shoes; measure, sew and cut fabric; create prototypes; source, select and order fabric and materials; create technical illustrations; alter clothing for clients; develop seasonal design concepts; market and sell clothing
Lexical hints (may be wrong, ignore if they are): 2323 Fashion, Industrial and Jewellery Designers | 8322 Product Assemblers | 3112 Medical Technicians

### T00577 — Fast food cook
Also called: Fast food worker | takeaway cook | pizza cook | grill cook | pizza maker | short order cook
Description: Fast food cooks prepare and cook food in fast food outlets and takeaway restaurants.
Work activities: cook food; prepare food ingredients; prepare bread and dough; make hot or cold drinks; serve food and drinks when needed; take customer orders when needed; stock food and serving supplies; clean food preparation areas and equipment
Lexical hints (may be wrong, ignore if they are): 3514 Cooks | 8512 Food Trades Assistants | 8311 Food and Drink Factory Workers

### T00585 — Fast food worker
Also called: Fast food assistant | fast food server | fast food crew member | fast food crew person
Description: Fast food workers take customer orders and serve food and drinks over a counter in fast food outlets and restaurants.
Work activities: take customer orders; prepare food; package food; serve food and drinks; take payments; clean food preparation equipment and areas; clean dining areas; take rubbish out
Lexical hints (may be wrong, ignore if they are): 8512 Food Trades Assistants | 8311 Food and Drink Factory Workers | 4411 Defence Force Members - Other Ranks

### T00776 — Fencer
Also called: Farm fencer | fencing contractor
Description: Fencers prepare the ground and construct and repair fences, barriers or walls made of timber, metal, wire or other materials.
Work activities: construct fences, barriers and walls; repair fences, barriers and walls; prepare the ground for constructions; measure fence lines and work areas; position fence posts and panels correctly; check fences are straight and aligned; pour material around constructions; choose safe locations for fence installation
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 1331 Construction Managers | 3126 Safety Inspectors

### T00857 — Fibreglass fabricator
Also called: Fibreglass laminator
Description: Fibreglass fabricators apply layers of fibreglass on moulds to form structures for boats, cars and other products.
Work activities: mark materials for cutting and shaping; cut pieces to required size; select materials for making parts; assemble pieces into products; measure finished work; smooth surfaces and edges; build production moulds; place materials into moulds
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 8111 Car Detailers

### T00428 — Film and video editor
Also called: Videographer | visual effects editor | motion graphics editor | supervising editor | film editor | video editor | assistant editor
Description: Film and video editors use editing software and other tools to edit raw film or video footage to produce a final version.
Work activities: edit audio or video recordings; determine presentation subjects or content; manage content of broadcasts or presentations; operate communications, transmissions, or broadcasting equipment; label production materials; verify accuracy of data; create computer-generated graphics or animation; operate audio recording equipment
Lexical hints (may be wrong, ignore if they are): 2324 Graphic and Web Designers, and Illustrators | 2123 Film, Television, Radio and Stage Directors | 5412 Information Officers

### T00104 — Finance analyst
Also called: Business finance analyst | commercial analyst | senior finance officer | finance officer | financial analyst | financial business analyst | principal financial...
Description: Finance analysts review an organisation's spending and finances for completeness, accuracy and compliance by analysing budgets and accounting reports.
Work activities: analyse budgets and financial data; prepare financial documents, reports and budgets; check financial information is correct; share financial information with management; examine financial records; discuss business strategies with managers; identify ways to improve productivity; create business guidelines and policies
Lexical hints (may be wrong, ignore if they are): 1322 Finance Managers | 2611 ICT Business and Systems Analysts | 2221 Financial Brokers

### T00015 — Finance manager
Also called: Chief financial officer | financial controller | finance and administration manager | finance and business services manager | financial manager | finance...
Description: Finance managers oversee an organisation's strategic accounting, investments, risk management and other financial activities.
Work activities: review and manage financial risks; prepare budgets, financial reports and forecasts; make decisions on investments and spending; check and report on financial trends; manage finance teams and staff; provide financial advice to businesses; make sure legal rules are followed; analyse financial records to improve budgets
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1322 Finance Managers | 1399 Other Specialist Managers

### T00107 — Financial adviser
Also called: Financial planner | financial risk manager | authorised financial adviser | registered financial adviser | qualifying financial entity adviser | wealth adviser
Description: Financial advisers help people and organisations to make informed decisions about their money.
Work activities: help people manage and increase their money; give advice about saving and investing; create plans for clients to reach goals; check risks with making money decisions; explain types of insurance and loans; research market trends and investment options; review and update financial plans; follow financial laws and standards
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2223 Financial Investment Advisers and Managers

### T00110 — Financial compliance officer
Also called: Audit officer | Inland Revenue investigation team leader | internal audit manager | audit and debt officer | compliance auditor | investigation and collections...
Description: Financial compliance officers make sure the finances of banks and other financial organisations comply with laws and regulations.
Work activities: check businesses follow financial rules; make sure financial compliance laws are followed; review financial records for mistakes or risks; investigate reports of rule-breaking; teach staff about financial rules and laws; update company policies to meet new laws; report findings to managers and authorities; research changes in financial regulations
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2221 Financial Brokers

### T00647 — Financial investment adviser
Also called: Investment adviser | investment specialist
Description: Financial investment advisers inform clients about stocks, bonds, mutual funds, commodities and financial market conditions.
Work activities: advise clients about investment opportunities; explain investment options; explain financial risks and rewards; assess clients' financial goals; monitor market trends and changes; prepare financial reports and documents; process investment applications; prepare investment agreements
Lexical hints (may be wrong, ignore if they are): 2223 Financial Investment Advisers and Managers | 2221 Financial Brokers | 2222 Financial Dealers
