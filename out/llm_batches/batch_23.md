# Crosswalk batch 23 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_23.json`. No prose around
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

### T00779 — Railway track worker
Also called: Track repairer | track walker | track ganger | track maintainer | railway track worker | railway checker | railway ganger
Description: Railway track workers lay, repair and maintain tracks for railways, tramways, quarries and mines. They may install and repair signals and other equipment.
Work activities: maintain railway tracks and tramways; inspect tracks for damage; operate heavy machinery for track work; weld metal track components together; cut metal parts for installations; drill holes in railway materials; maintain tools and track equipment; clean railway work areas and equipment
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 4115 Indigenous Health Workers | 3232 Metal Fitters and Machinists

### T01046 — Ranger
Also called: DOC ranger | park ranger | biodiversity ranger | environmental ranger | freshwater ranger | hut warden | conservation officer
Description: Rangers protect, restore and maintain conservation and recreation areas like regional and national parks, wetlands, reserves and sites of cultural importance.
Work activities: protect native habitats, wildlife and plants; control pests and weeds and run nurseries; protect marine areas and enforce rules; protect and restore historic sites; build relationships with communities and iwi; develop and manage volunteer and education programmes; help and provide information to park visitors; build and maintain tracks, toilets and huts
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2513 Occupational and Environmental Health Professionals | 5412 Information Officers

### T00656 — Real estate agent
Description: Real estate agents arrange property and house sales for clients. They may advise about the property market, mortgages and legal requirements.
Work activities: arrange property and house sales; find out what buyers are looking for; contact potential buyers and sellers; find out property details; estimate what properties are worth; negotiate property prices and terms; prepare property sale agreements; coordinate legal steps and deadlines
Lexical hints (may be wrong, ignore if they are): 6121 Real Estate Sales Agents | 6211 Sales Assistants (General) | 2251 Advertising and Marketing Professionals

### T01102 — Real estate branch manager
Also called: Branch manager | real estate general manager
Description: Real estate branch managers supervise salespeople and manage agency work to meet legal requirements. They may also hold a branch manager's license to carry out real estate work.
Work activities: manage staff; ensure rules and regulatory laws are followed; support real estate agents with complex agreements; prepare real estate contracts; manage financial transactions; assist with property inspections and valuations; manage real estate property trust accounts; plan branch marketing
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6121 Real Estate Sales Agents

### T01101 — Real estate salesperson
Also called: Property sales representative | real estate sales consultant | real estate sales associate | licensed real estate salesperson | real estate sales professional
Description: Real estate salespeople help people buy and sell property, do property inspections and negotiate sales and contracts. They are supervised by a real estate agent or branch manager.
Work activities: advertise and market properties; arrange and host open homes; build relationships with sellers and buyers; provide appraisals for new clients; carry out market analysis of properties; create and maintain client records; sign up clients on behalf of agents; organise building inspections and reports
Lexical hints (may be wrong, ignore if they are): 6211 Sales Assistants (General) | 6113 Sales Representatives | 6219 Other Sales Assistants and Salespersons

### T00687 — Receptionist
Also called: Office receptionist | medical receptionist | dental receptionist | veterinary receptionist | administrator
Description: Receptionists greet visitors, assist with customer enquiries and take phone calls. They may schedule appointments, manage deliveries and do office administration.
Work activities: greet visitors and welcome customers; answer phone calls and questions; schedule appointments and meetings; help customers; work out prices for products and services; collect payments and service fees; send information and documents to people; organise and file records
Lexical hints (may be wrong, ignore if they are): 5421 Receptionists | 4232 Dental Assistants | 5121 Office Managers

### T00139 — Records management adviser
Also called: Information adviser | records coordinator | records centre adviser | document controller | electronic document and records management systems adviser | records...
Description: Records management advisers create and manage systems for filing and tracking an organisation's documents and records.
Work activities: manage electronic and paper records systems; write operational documents; maintain information technology standards; oversee legal compliance; improve computer and information security; use old and new technology; digitise paper records; collect data from electronic sources
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 3423 Electronics Trades Workers | 2249 Other Information and Organisation Professionals

### T00635 — Recreation instructor
Also called: Outdoor recreation instructor | outdoor instructor | outdoor pursuit instructor | outdoor adventure instructor | adventure challenge instructor | bungy jump...
Description: Recreation instructors plan and direct recreational activities for groups at sports centres, parks, schools, and health care and aged care facilities.
Work activities: enforce rules or regulations; promote products, services, or programmes; organise recreational activities or events; gather information in order to provide services to clients; monitor recreational facility operations; administer first aid; prepare operational reports or records; explain regulations, policies, or procedures
Lexical hints (may be wrong, ignore if they are): 4521 Fitness Instructors | 4523 Sports Coaches, Instructors and Officials | 2726 Welfare, Recreation and Community Arts Workers

### T00605 — Recreation worker supervisor
Also called: Community recreation adviser | holiday programme coordinator | recreation assistant | sports coordinator | after-school programme coordinator | activities...
Description: Recreation worker supervisors manage or supervise recreation staff in public and private facilities, parks and recreation centres.
Work activities: supervise and support recreation staff; plan recreation programmes and activities; create staff work schedules; make sure activities are safe; explain rules to staff and visitors; work with teams to organise activities; inspect facilities and equipment; check equipment works properly
Lexical hints (may be wrong, ignore if they are): 6215 Retail Supervisors | 2233 Training and Development Professionals | 2726 Welfare, Recreation and Community Arts Workers

### T01014 — Recycler and dismantler
Also called: Resource recovery operator | scrap yard operator | wrecker
Description: Recyclers and dismantlers prepare, sort and dismantle materials and products for recycling.
Work activities: prepare materials and products for recycling; sort glass, metal and plastics; operate recycling machines and equipment; load recycling machines and equipment; record recycled materials; repair machines and equipment; drive forklifts to move heavy materials; keep work areas clean and safe
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 2231 Human Resource Professionals | 1323 Human Resource Managers

### T00969 — Recycling coordinator
Also called: Recycling station supervisor | waste reduction facilitator | environmental waste manager | senior organic waste specialist | solid waste operations supervisor...
Description: Recycling coordinators oversee pick up and drop off recycling programmes and staff for local councils or private companies.
Work activities: oversee recycling programmes; coordinate recycling collection; plan recycling operations; inspect facilities for safety and hygiene; direct recycling workers; record delivery details; negotiate contracts for recycling services; operate recycling machinery
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2222 Financial Dealers

### T00831 — Refractory installer
Also called: Refractory mason | refractory bricklayer | refractory repairer | chimney repairman
Description: Refractory installers use bricks and other materials to build or repair equipment like industrial boilers, furnaces and kilns.
Work activities: install materials inside industrial equipment; repair boilers, furnaces and kilns; cut materials to fit correct shapes; seal gaps in equipment; tighten bolts and secure fittings; make replacement parts; climb structures to reach work areas; maintain tools and work equipment
Lexical hints (may be wrong, ignore if they are): 8214 Insulation and Home Improvement Installers | 3126 Safety Inspectors | 4115 Indigenous Health Workers

### T00454 — Registered nurse
Also called: Community health nurse | nurse | mental health and addictions nurse | aged care nurse | critical care and emergency nurse | neonatal nurse | Plunket nurse
Description: Registered nurses assess, treat and support patients in hospitals, rest homes and other health care facilities. They maintain medical records and give patients health management advice.
Work activities: monitor and assess patients; plan and provide nursing care; develop health care plans; provide medicine and treatment for patients; manage patient records; support patients to manage their health; educate people about health; assign work to enrolled nurses and health care assistants
Lexical hints (may be wrong, ignore if they are): 2544 Registered Nurses | 2543 Nurse Managers | 4234 Special Care Workers

### T00103 — Registered property valuer
Also called: Real estate assessor | land economist | property valuer | real estate valuer | urban valuer | commercial valuer | rural valuer
Description: Registered property valuers inspect and value land and buildings before they are sold, bought, taxed, insured or developed.
Work activities: assess property values; prepare financial documents, reports and budgets; analyse market conditions and trends; check financial records are correct; analyse financial information; inspect land and buildings; maintain data in information systems; analyse data to support business decisions
Lexical hints (may be wrong, ignore if they are): 2544 Registered Nurses | 6121 Real Estate Sales Agents | 8112 Commercial Cleaners

### T00062 — Regulatory affairs manager
Also called: regulatory manager | regulatory affairs specialist | regulatory support manager | regulatory assurance manager | internal affairs manager | approvals manager |...
Description: Regulatory affairs managers oversee the production activities of organisations to make sure industry guidelines and legal requirements are followed.
Work activities: make sure production activities follow rules; manage quality control systems in businesses; keep up with new industry changes; share information with external people; create plans for ways of working; check documents follow laws and rules; set company rules and programmes; check marketing material follows laws and rules
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5995 Inspectors and Regulatory Officers

### T00078 — Regulatory affairs specialist
Also called: Regulatory affairs associate | senior technical officer | internal affairs associate | senior internal affairs inspector | inspector and regulatory officer |...
Description: Regulatory affairs specialists make sure organisations are following government and industry regulations. They oversee internal audits, data collection, inspections, licences and reporting.
Work activities: make sure businesses follow industry rules; give advice about compliance rules; check audits, data collections, licences and reports; organise paperwork for government approval; prepare regulatory or compliance documentation; explain rules, policies and procedures; check how laws and rules effect businesses; oversee business processes
Lexical hints (may be wrong, ignore if they are): 5995 Inspectors and Regulatory Officers | 3126 Safety Inspectors | 2254 Technical Sales Representatives

### T00285 — Rehabilitation counsellor
Also called: Rehabilitation specialist | vocational rehabilitation counsellor | rehabilitation adviser | prison welfare worker | rehabilitation therapist | trauma counsellor
Description: Rehabilitation counsellors help people with personal, social and vocational disabilities to live independently. They may develop programmes for people in care facilities.
Work activities: help disabled people live and work independently; give clients techniques and tools to succeed; help people recover from injury; develop treatment plans with clients; assess homes and workplaces for potential problems; monitor treatment progress; refer clients to educational and work programmes; discuss solutions with family members
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 4117 Welfare Support Workers | 2524 Occupational Therapists

### T00480 — Rehabilitation medicine physician
Also called: Physical medicine and rehabilitation specialist | specialist physician
Description: Rehabilitation medicine physicians diagnose and treat health problems that require physical or mental rehabilitation.
Work activities: diagnose health problems; give patients physical and mental rehabilitation treatment; treat chronic diseases and disorders; help people with disabilities manage their conditions; make treatment plans; work with other medical professionals; use rehabilition and medical equipment; conduct medical tests
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 2349 Other Natural and Physical Science Professionals | 3112 Medical Technicians

### T00297 — Religious education director
Also called: Theologian | religious education adviser
Description: Religious education directors design and oversee programmes that encourage the faith of existing and potential members of a religious group.
Work activities: develop and teach religious education programmes; lead classes and community events; present social services information to the public; promote religious organisations; collaborate with others to develop programmes; plan programmes, conferences and special events; counsel people about personal issues; interpret religious information for the community
Lexical hints (may be wrong, ignore if they are): 1344 Other Education Managers | 2491 Education Advisers and Reviewers | 4221 Education Aides

### T00245 — Remote sensing scientist
Also called: Environmental data scientist | remote sensing and spatial scientist | geospatial analyst | remote sensing and data scientist
Description: Remote sensing scientists analyse and manage data collected from systems like satellites. They use findings to solve problems in areas like environmental management and national security.
Work activities: analyse geological or geographical remote system data; collect environmental data and samples; record research or operational data; develop scientific databases; develop research methods; test and assess new technology and methods; prepare scientific reports and presentations; train people in scientific methods
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2322 Surveyors and Spatial Scientists | 2346 Medical Laboratory Scientists

### T00278 — Remote sensing technician
Also called: Magnetic testing technician | geospatial technician | geospatial research assistant
Description: Remote sensing technicians help scientists by collecting remotely gathered data and images and reporting on findings.
Work activities: help scientists collect remote data and images; use remote, laboratory and field equipment; adjust equipment so it works correctly; analyse geological and geographical data; develop computer programs to study the Earth; create maps and images; build scientific databases; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00066 — Renewable energy development manager
Also called: Hydropower development manager | wind energy business development manager | solar energy manager | senior renewable energy manager | wind turbine manager
Description: Renewable energy development managers oversee the assessment and development of renewable energy businesses like wind power, solar energy, hydropower, geothermal power and bioenergy. They may manage construction projects, environmental studies, permits and proposals.
Work activities: lead renewable energy projects; manage the construction of energy sites; oversee environmental projects and plans; manage project budgets; manage sustainability projects; create better ways to run projects; guide teams working on sustainability projects; share information about renewable energy
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2233 Training and Development Professionals

### T00688 — Reservation and ticket agent
Also called: Airline customer service agent | airline reservations agent | fares and ticketing consultant | travel reception clerk | travel reservation clerk
Description: Reservation and ticket agents make and confirm travel arrangements for passengers and sell transportation tickets.
Work activities: book travel tickets and reservations; help people plan their travel; provide travel information to customers; collect payments and booking fees; review customer booking information; assist customers with forms; send travel updates; help passengers with luggage
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5513 Payroll Clerks | 4518 Other Personal Service Workers

### T00636 — Resident adviser
Also called: Residential assistant | RA | matron | house master | residential youth worker
Description: Resident advisers support and care for rangatahi and others living at boarding schools, university halls of residence, hostels and group homes.
Work activities: care for and support residents; organise resident events and activities; resolve disagreements between residents; deal with problems and emergencies; report problems to management; make sure facility rules are met; give first aid when needed; keep residents safe
Lexical hints (may be wrong, ignore if they are): 2531 General Practitioners and Resident Medical Officers | 2491 Education Advisers and Reviewers | 4516 Tourism and Travel Advisers

### T00356 — Resource teacher
Also called: Resource teacher of the deaf | resource teacher vision | resource teacher of the gifted and talented | resource teacher learning and behaviour
Description: Resource teachers educate and support students with different learning, emotional or physical needs.
Work activities: teach and assist students with different needs; help students manage emotional and physical needs; encourage students; work on educational programmes with other teachers; develop strategies for students with special needs; modify teaching to different student needs; develop educational programmes; teach life skills
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 1323 Human Resource Managers | 5994 Human Resource Clerks

### T00591 — Restaurant host
Also called: Front of house worker | maitre d'hotel | senior waitperson
Description: Restaurant hosts welcome customers and seat them at tables in restaurants and cafes.
Work activities: welcome guests and make them comfortable; help guests find a table; explain menus and specials; answer guest questions; communicate orders to kitchen staff; take bookings and reservations; help solve guest problems; process bills and payments
Lexical hints (may be wrong, ignore if they are): 1411 Cafe and Restaurant Managers | 4314 Hotel Service Managers | 4312 Cafe Workers

### T00045 — Restaurant manager
Also called: Food service manager | food and beverage manager | duty manager | cafe manager | catering manager | front of house manager
Description: Restaurant managers oversee staff and the daily operations of restaurants, cafés and other places that prepare and serve food and beverages.
Work activities: oversee staff and daily food services; make sure food is safe to eat; check rules and keep records updated; answer customer service questions; keep track of food and supplies; plan and manage budgets; check food quality and cooking standards; organise staff timetables and shifts
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 4312 Cafe Workers

### T00574 — Retail loss prevention officer
Also called: Asset protection associate | loss prevention detective | loss prevention investigator | store detective
Description: Retail loss prevention officers help prevent and detect loss and theft of goods, money and other assets from organisations and shops.
Work activities: look for suspicious activity and prevent theft; make sure stores are safe and secure; watch security cameras; respond quickly to incidents; find evidence of crimes; interview people to collect information; prepare reports on incidents and investigations; raise concerns about breaking rules
Lexical hints (may be wrong, ignore if they are): 1421 Retail Managers | 6215 Retail Supervisors | 1499 Other Hospitality, Retail and Service Managers

### T00644 — Retail sales assistant
Also called: Shop assistant | fashion sales assistant | checkout operator | customer service representative | shelf filler
Description: Retail sales assistants serve customers, maintain stock items and process sales and returns.
Work activities: greet customers and offer help; find out what customers need; recommend suitable products; answer customer questions; process sales and payments; calculate prices and totals; keep shelves stocked and tidy; set up product displays
Lexical hints (may be wrong, ignore if they are): 6211 Sales Assistants (General) | 6113 Sales Representatives | 8912 Shelf Fillers

### T00638 — Retail supervisor
Also called: Floor manager | checkout supervisor | store manager | retail manager
Description: Retail supervisors manage and supervise sales workers in retail stores or companies. They may develop sales plans, manage stock and train and hire new staff.
Work activities: supervise retail workers; train staff to do their jobs; create staff work schedules; monitor store sales performance; make sure products look presentable; organise store promotions and displays; make sure store standards are met; help customers with problems
Lexical hints (may be wrong, ignore if they are): 6215 Retail Supervisors | 1421 Retail Managers | 1112 General Managers
