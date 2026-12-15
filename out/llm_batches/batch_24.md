# Crosswalk batch 24 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_24.json`. No prose around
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

### T00845 — Rigger
Also called: Scaffolder | rope access technician | rigger scaffolder | scaffolding rigger
Description: Riggers assemble and repair rigging for construction projects, manufacturing plants, logging yards, ships and shipyards, and for film and stage productions.
Work activities: assemble rigging for projects, worksites and productions; move heavy equipment using cranes and hoists; load materials and equipment safely; align machinery and equipment for installation; take apart large machines and equipment; follow health and safety rules; select correct tools and equipment; clean tools and lifting equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00745 — Roading construction worker
Also called: Traffic controller | civil labourer | roading labourer
Description: Roading construction workers control machines and vehicles that spread materials to make roads, carparks and footpaths.
Work activities: operate heavy machinery; move soil, rocks and building materials; position machinery for safe operation; load and unload construction materials; clear land and prepare work sites; monitor construction work and equipment; guide machinery into correct position; inspect equipment for damage or repairs
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 1331 Construction Managers | 2332 Civil Engineering Professionals

### T01058 — Roadmarker
Also called: Roadmarking operator
Description: Roadmarkers use machines to apply paint and other markings to roads, sports courts and other surfaces, and may control traffic.
Work activities: drive roadmarker trucks; apply markings to roads or surfaces; load trucks with equipment; use specialised roadmarker equipment; check and repair roadmarker machinery; help traffic move safely and efficiently; lay out and pick up traffic cones; keep records of work
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7129 Other Stationary Plant Operators

### T00871 — Rolling machine operator
Also called: Rolling mill operator | roll forming purlin machine operator | tube mill operator
Description: Rolling machine operators use machines to roll, heat treat, or reduce the thickness of steel or plastic materials.
Work activities: use machines to roll metal and plastic; set guides so material stays in place; feed materials through rolling machines; monitor machines for problems; adjust machine settings; measure finished products; inspect machines for faults; read work orders and instructions
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00817 — Rolling stock mechanic
Also called: Train maintainer | train examiner | locomotive maintainer | rolling stock maintainer | mechanical fitter | mechanical fitter and engineer | rail mechanic
Description: Rolling stock mechanics repair and service railway vehicles like locomotives, carriages and wagons.
Work activities: repair railway vehicles; service railway vehicles; inspect railway vehicles for problems; replace faulty mechanical and electrical parts; test repairs for safety; adjust equipment to improve performance; record repair and maintenance work; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers

### K00003 — Rongoā practitioner
Also called: Traditional Māori healer | healer
Description: Rongoā practitioners help people with their feelings, body, ways of working, how they are with other people and the world around them by using traditional Māori healing practices and knowledge.
Work activities: use traditional Māori healing practices with clients; develop a range of herbal medicines and treatments; discuss and assess people's symptoms, concerns and abilities; identify and encourage self-awareness; work towards spiritual, mental, emotional and physical health; create plans to meet client's health needs; apply Māori principles and cultural safety values; support conservation of te ao Māori values
Lexical hints (may be wrong, ignore if they are): 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers | 5122 Practice Managers

### T00762 — Roofer
Also called: Maintenance roofer | metal roofer | membrane roofer | roofing labourer | roof tiler
Description: Roofers install and repair building roofs with iron, steel, tiles, shingles and other roofing materials.
Work activities: install roofing on buildings; repair roofing on buildings; apply sealants and protective coatings to roofs; remove old roofing materials and debris; cut roofing materials to correct sizes; prepare roofs before installing materials; assemble temporary scaffolding and safety equipment; estimate materials needed for roofing jobs
Lexical hints (may be wrong, ignore if they are): 3333 Roof Tilers | 8999 Other Miscellaneous Labourers | 8211 Building and Plumbing Labourers

### T00771 — Roofing assistant
Also called: Roofing labourer | roofing apprentice | roofer's helper | assistant roofer | groundie
Description: Roofing assistants do basic tasks to help roofers. They may prepare or clean work sites and equipment, gather tools and materials, and help roofers with installation.
Work activities: help install roofing materials; remove old and damaged roofing materials; move roofing supplies using ladders and equipment; gather roofing materials and equipment; find materials or equipment needing replacement; remove materials from worksites; maintain roofing tools and equipment; clean roofs, tools and work areas
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 8211 Building and Plumbing Labourers | 8414 Garden and Nursery Labourers

### T01021 — Rubbish and recycling collector
Also called: Refuse collector | rubbish truck runner | garbage collector | waste recycler
Description: Rubbish and recycling collectors drive trucks to collect household, industrial or commercial rubbish for disposal or recycling.
Work activities: collect rubbish and recycling into trucks; drive or ride on rubbish trucks; use machines to lift bins; sort rubbish from recyclables; use machines to crush rubbish and recycling; unload and clean trucks; drive forklifts and vehicles with tracks or rollers
Lexical hints (may be wrong, ignore if they are): 7331 Truck Drivers | 5993 Debt Collectors | 7213 Forklift Drivers

### T00173 — Safety engineer
Also called: Health and safety engineer | accident prevention consultant | inspecting engineer | lifts and cranes inspector | mines inspector | lifting equipment engineer
Description: Safety engineers design and develop systems and procedures for worksite and product safety.
Work activities: investigate safety of work environment; research product safety; update technical knowledge; teach safety standards or environmental compliance methods; advise others on health and safety issues; maintain operational records or records systems; document design or operational test results; explain engineering drawings, specifications, or other technical information
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 7121 Crane, Hoist and Lift Operators | 2333 Electrical Engineers

### T00008 — Sales manager
Also called: Regional sales manager | digital sales manager | B2B sales manager | B2C sales manager | retail sales manager
Description: Sales managers lead teams selling products or services to increase profits and meet sales targets.
Work activities: plan sales and marketing activities; report on sales and meet targets; manage and train sales staff; help develop new products; identify new target markets; analyse and report on campaigns; direct customer service inquiries; resolve customer complaints
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6211 Sales Assistants (General)

### T00649 — Sales representative
Also called: Sales consultant | field sales representative | consumer sales representative | ICT sales representative | salesperson | marketing representative
Description: Sales representatives sell and promote goods and services to people or businesses.
Work activities: sell products and services; contact potential customers; research customer needs; explain products and services; answer customer questions; recommend the best products; negotiate prices and sales terms; create sales presentations and materials
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 6211 Sales Assistants (General) | 2252 ICT Sales Professionals

### T00639 — Sales supervisor
Also called: Non-retail sales supervisor | internal sales supervisor | technical sales supervisor
Description: Sales supervisors oversee workers who sell goods or services to business or wholesale customers. They may manage finances, supplies and train and hire new staff.
Work activities: supervise sales workers; make sure sales targets are met; prepare sales reports and budgets; check products are ready for sale; hire and train new staff; contact potential customers; understand what customers need; answer customer questions
Lexical hints (may be wrong, ignore if they are): 6211 Sales Assistants (General) | 6215 Retail Supervisors | 2254 Technical Sales Representatives

### T00040 — School principal
Also called: Principal | head teacher | headmaster | deputy principal | primary school principal | secondary school principal
Description: School principals oversee the operations and instructional leadership of primary and secondary schools. They supervise staff, set academic goals and build relationships with parents.
Work activities: manage teachers and other staff; set learning goals for the school; make sure rules and teaching standards are met; check how well teaching programmes work; support teachers’ professional development; work with parents and the community; hire and train teachers and staff; review student progress and school results
Lexical hints (may be wrong, ignore if they are): 1343 School Principals | 2412 Primary School Teachers | 2414 Secondary School Teachers

### T01111 — Seafood process worker
Also called: Seafood process operator | freezing worker | process operator | seafood worker
Description: Seafood process workers grade, fillet, shuck, handle and pack seafood. They may work on land or at sea.
Work activities: fillet fish; shuck shellfish; grade and sort seafood; operate machinery; pack and label products; clean and sanitise work areas; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 8313 Meat, Poultry and Seafood Process Workers | 8399 Other Factory Process Workers | 7119 Other Machine Operators

### T00353 — Secondary school teacher
Also called: High school teacher | college teacher
Description: Secondary school teachers teach one or more subjects to Year 9 to 13 students. They also plan and prepare lessons and assess students' work.
Work activities: plan lessons and teach students; assess work for NZQA standards; assign, review and grade assessments and exams; help students to manage their behaviour; maintain student records; write student reports; meet with parents, caregivers and whānau; stay up to date with the curriculum and assessments
Lexical hints (may be wrong, ignore if they are): 2414 Secondary School Teachers | 2412 Primary School Teachers | 1343 School Principals

### T00100 — Security management specialist
Also called: Business security adviser | corrections operation officer | corrections operation adviser | corrections planning adviser | security adviser | security...
Description: Security management specialists assess and manage the security of an organisation. They manage security plans and systems to protect staff, records, information and buildings.
Work activities: assess and manage the security of businesses; assess risks to businesses; develop safety rules and procedures; give advice to staff about security; check buildings, systems and equipment for safety; make sure safety rules are followed; develop security procedures; update security policies and processes
Lexical hints (may be wrong, ignore if they are): 2712 Judicial and Other Legal Professionals | 4422 Security Officers and Guards | 2247 Management and Organisation Analysts

### T00013 — Security manager
Also called: Protective security manager | physical security manager | security safety and emergency services manager | revenue fraud and prosecutions manager | assets...
Description: Security managers are in charge of protecting an organisation's people, information and assets.
Work activities: protect company information, assets and staff; monitor compliance with safety rules; develop safety standards and processes; analyse security risks to reduce losses; create emergency response plans; maintain surveillance of people and buildings; assess security programmes; train staff in safety and security
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 3126 Safety Inspectors

### T00568 — Security officer
Also called: Security guard | property guard | security monitor | surveillance monitor | CCTV operator | crowd controller | bouncer
Description: Security officers guard and monitor people, property and places to prevent harm, theft, damage and other illegal activity. They may prevent crime, watch out for potential dangers and risks, and report issues.
Work activities: look for suspicious activity and prevent theft; find evidence through watching; interview people to collect information; search online, public and court records for information; check for criminal history and civil judgements; write investigation reports; collect and document evidence; work with police and other agencies
Lexical hints (may be wrong, ignore if they are): 4422 Security Officers and Guards | 7119 Other Machine Operators | 5321 Keyboard Operators

### T00550 — Security worker supervisor
Also called: Security team leader | site security lead | site supervisor | security supervisor
Description: Security worker supervisors manage or supervise security workers and security guards.
Work activities: talk with clients to understand their needs; create security systems to meet client needs; supervise security workers; organise work hours for staff; do staff training; hire security staff; support security workers as needed; communicate with police and other officials
Lexical hints (may be wrong, ignore if they are): 4422 Security Officers and Guards | 6215 Retail Supervisors | 2621 Database and Systems Administrators, and ICT Security Specialists

### T00549 — Senior fire station officer
Also called: Senior firefighter | chief fire officer | senior fire brigade officer
Description: Senior fire station officers manage or supervise firefighting and fire prevention workers.
Work activities: coordinate emergency responses; supervise other fire fighters; fight fires using fire fighting equipment; respond to emergencies; rescue people from dangerous situations; assess emergency situations; educate the community about fire safety; conduct training, drills and inspections
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 3126 Safety Inspectors | 2233 Training and Development Professionals

### T00999 — Service station attendant
Also called: Forecourt attendant | forecourt assistant | marina dockhand | petrol pump attendant
Description: Service station attendants refuel vehicles or marine vessels. They may top up oil and water, refill gas bottles and take payments for fuel, food and other goods.
Work activities: assist and serve customers; take payments and give change; fill fuel tanks and containers; check vehicle batteries, oil and water; wash windscreens; check tyre pressures; keep shops clean, stocked and tidy; order shop stock
Lexical hints (may be wrong, ignore if they are): 4518 Other Personal Service Workers | 1321 Corporate Services Managers | 4314 Hotel Service Managers

### T00394 — Set and exhibit designer
Also called: Installations designer | display coordinator | set designer | exhibit preparator | museum and gallery designer | exhibitions curator
Description: Set and exhibit designers create museum and gallery exhibits and design sets for film and theatre productions. They may consult with directors and do research.
Work activities: create museum and gallery exhibitions; design sets for film, television and theatre; study scripts to determine project needs; create technical drawings and plans; oversee set and exhibit construction and installation; select and source materials; present work to clients; work with other technical professionals
Lexical hints (may be wrong, ignore if they are): 4514 Gallery, Museum and Tour Guides | 2242 Archivists, Curators and Records Managers | 2323 Fashion, Industrial and Jewellery Designers

### T00898 — Sewing machinist
Also called: Sewing machine operator
Description: Sewing machinists use sewing machines to join fabric and create clothing, curtains, tents and other textile products.
Work activities: use sewing machines to join fabric; feed fabric through sewing machines; adjust fabric during sewing; cut fabric pieces to size; remove finished items from machines; check sewn items for quality; monitor machines for problems; change and remove machine parts
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3232 Metal Fitters and Machinists | 5321 Keyboard Operators

### T00032 — Sharemilker
Also called: Contract milker | variable order sharemilker | lower order sharemilker | herd owning sharemilker | 50:50 sharemilker | relief milker
Description: Sharemilkers milk their own cows on a dairy farm owned by someone else, or milk a farm owner’s herd. They receive a share of profits in return.
Work activities: own and manage cows; milk cows for farm owners; manage cow reproduction and rear calves; negotiate profit-sharing contracts with owners; provide labour and equipment for milking; buy and sell livestock for farms; follow health and safety procedures; keep financial and operational records
Lexical hints (may be wrong, ignore if they are): 5111 Contract, Program and Project Administrators | 1213 Livestock Farmers | 3126 Safety Inspectors

### T01063 — Shearer
Also called: Sheep shearer | goat shearer
Description: Shearers cut the wool from sheep with clippers.
Work activities: shear sheep; catch and handle sheep; move sheep; release sheep into counting pen; gather and press wool; keep work areas clean; maintain clippers and combs

### T00763 — Sheet metal worker
Also called: Sheet metal fabricator | sheet metal welder
Description: Sheet metal workers build, install and repair sheet metal products.
Work activities: make metal products, parts and components; repair metal products, parts and components; measure metal for cutting and fitting; mark metal for cutting and bending; assemble sheet metal products and equipment; weld metal parts together; smooth rough metal edges and surfaces; read plans for sheet metal projects
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 1331 Construction Managers | 3126 Safety Inspectors

### T01104 — Shepherd
Also called: Sheep farmer | head shepherd | general shepherd
Description: Shepherds herd sheep, cows and other animals on farms. They provide animal care, farm maintenance and farmland management. They may work with farm dogs.
Work activities: herd sheep, cows and other animals using dogs; provide animal care; build and repair fences; do farm maintenance activities; look after grass for animals to graze; monitor and manage animal health; measure and plan feed supplies; fix and check farm water systems
Lexical hints (may be wrong, ignore if they are): 1213 Livestock Farmers | 3243 Vehicle Painters | 8412 Crop Farm Workers

### T00994 — Ship's master
Also called: Captain | skipper | master mariner | fishing skipper | deep sea fishing skipper | inshore fishing skipper
Description: Ship's masters are in charge of a ship, its crew and any cargo or passengers. On tugboats and pilot vessels they may also guide other ships.
Work activities: read maps and chart courses; operate and steer ships; oversee ship maintenance and repairs; keep passengers, cargo and ships safe; communicate with other vessels; keep crew, passenger, cargo and maintenance records; lead during emergency situations; supervise cargo loading and unloading
Lexical hints (may be wrong, ignore if they are): 8992 Deck and Fishing Hands | 2242 Archivists, Curators and Records Managers | 4514 Gallery, Museum and Tour Guides

### T00900 — Shoemaker
Also called: Cobbler | shoe repairer | footwear repairer | bootmaker | footwear maker | footwear production machine operator
Description: Shoemakers design, make, repair and finish shoes, boots and other footwear.
Work activities: design and make shoes; repair shoes; align shoe parts for assembly; use sewing machines for stitching shoes; mount materials onto shoe-making machines; feed materials through equipment; adjust heat settings for shaping shoes; test machines before starting production
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 1335 Production Managers | 7123 Engineering Production Workers
