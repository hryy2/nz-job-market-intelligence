# Crosswalk batch 18 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_18.json`. No prose around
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

### T01097 — Mine and quarry manager
Also called: Coal transport manager | mine production manager | site senior executive | tunnel manager | underviewer | coal mine deputy | mine superintendent
Description: Mine and quarry managers supervise mine and quarry workers, do safety checks and plan activities in mines and quarries.
Work activities: oversee quarrying or tunnelling operations; plan quarry or mine production; ensure laws and safety standards are followed; monitor environmental impacts of operations; check rock and mineral quality; hire and train staff; manage budgets, accounts and sales; communicate with suppliers and clients
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1335 Production Managers

### T00184 — Mining engineer
Also called: Coal mining engineer | consultant mining engineer | mine superintendent | open pit mining engineer | underground mining engineer | mining engineering...
Description: Mining engineers design and develop mines and systems to extract minerals and metals for processing. They survey potential mining sites and supervise the construction of mines.
Work activities: design mines; plan how mines operate; choose tools and machinery for mining; fix problems affecting mine systems; make sure mines meet safety standards; provide safety guidance to workers; calculate the cost of mining; write reports on mining operations
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1332 Engineering Managers | 1335 Production Managers

### T00787 — Mining machinery operator
Also called: Coal miner | gold miner | miner | quarry worker | underground miner | iron sand miner | open pit miner
Description: Mining machinery operators maintain and use equipment to dig and move coal, ore and other rocks onto carts, conveyors or shuttles.
Work activities: use mining machinery to dig ore; drive and operate heavy machinery; position machinery safely at work sites; inspect mining equipment for problems; test air quality for worker safety; choose safe locations for mining work; follow health and safety rules; report equipment problems and hazards
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7129 Other Stationary Plant Operators

### T00296 — Minister of religion
Also called: Chaplain | clergyman | pastor | priest | rabbi | christian minister | Catholic priest | imam
Description: Ministers of religion carry out religious ceremonies and provide spiritual and moral education and guidance to members of a religious group.
Work activities: give speeches and sermons; lead classes and community events; give advice and guidance to community members; develop religious educational programmes; manage organisational and programme finances; interpret religious information for others; visit and support people in the community; promote community and social service programmes
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 5412 Information Officers

### T00937 — Mixing machine operator
Also called: Mixer operator | blender operator | chemical production operator
Description: Mixing machine operators operate industrial mixing equipment to make paint, cosmetics and other products.
Work activities: operate industrial mixing machines; mix substances to make products; measure ingredients; load materials into equipment; monitor machines; collect samples for testing; weigh finished products; measure finished products
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 1335 Production Managers | 7123 Engineering Production Workers

### T00654 — Model
Also called: Brand ambassador
Description: Models wear and display clothing and other products to showcase brands and designers in fashion shows, magazines and commercials. They may also model for photographers and artists.
Work activities: model clothes, accessories and products; present products at events and promotions; set up products and props; research filming and photoshoot locations; share updates with managers and agents; travel to jobs and events; monitor work expenses and payments
Lexical hints (may be wrong, ignore if they are): 6391 Models and Sales Demonstrators | 1112 General Managers | 1399 Other Specialist Managers

### T00880 — Model maker
Also called: Architectural model maker | special effects model builder | scale model maker | wood model maker | metal model maker | model builder
Description: Model makers use tools and machinery to make models and templates of objects and products from wood, metal, plastic and other materials.
Work activities: make models from materials; use tools and machinery; cut materials into required shapes; shape materials using hand tools; drill holes in model parts; assemble model parts; inspect finished models for quality; design tools and fixtures
Lexical hints (may be wrong, ignore if they are): 4234 Special Care Workers | 6391 Models and Sales Demonstrators | 3512 Butchers and Smallgoods Makers

### T00223 — Molecular biologist
Also called: Biotechnologist | biochemist | cellular biologist | molecular biochemist | molecular geneticist | biochemistry scientist | molecular pathology scientist
Description: Molecular biologists study the cells and molecules of living organisms and how they interact. They do experiments in product development and the diagnosis and treatment of disease.
Work activities: study living cells and molecules; analyse biological samples; record research and data results; plan biological research; research microbiological processes and structures; prepare reports and presentations; write proposals and applications; teach science to students
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2346 Medical Laboratory Scientists | 2322 Surveyors and Spatial Scientists

### T01065 — Mortgage broker
Also called: Mortgage adviser | mortgage consultant | home loan broker
Description: Mortgage brokers offer financial advice to people wanting to buy a house or property and help them apply for a home loan.
Work activities: advise people on buying a home; research mortgage options and rates; help people apply for loans; assess peoples finances; plan repayment schedules; organise reports, valuations and insurance; research the property market
Lexical hints (may be wrong, ignore if they are): 2221 Financial Brokers | 8214 Insulation and Home Improvement Installers | 2223 Financial Investment Advisers and Managers

### T01143 — Motion designer
Lexical hints (may be wrong, ignore if they are): 2323 Fashion, Industrial and Jewellery Designers | 2324 Graphic and Web Designers, and Illustrators

### T00995 — Motorboat operator
Also called: Boatmaster | launch master | day skipper | water taxi operator | charter boat operator | jet boat operator | fishing charter operator
Description: Motorboat operators run small, motor-driven boats that carry only a few passengers. They may do fishing charters, tours and harbour patrols.
Work activities: drive small boats; follow water safety rules; take people on fishing and recreation trips; manage emergencies on the water; tell others about hazards; secure boats to docks and wharves; maintain and check boat engines; arrange engine and equipment maintenance
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 8992 Deck and Fishing Hands

### T00819 — Motorcycle mechanic
Also called: Motorbike mechanic | motorcycle technician
Description: Motorcycle mechanics service and repair motorcycles, scooters, mopeds, trail bikes and similar vehicles.
Work activities: repair motorcycles and similar vehicles; service motorcycles and similar vehicles; inspect motorycycles for problems and damage; adjust motorcycles to improve performance; measure engine and equipment performance; test motorcycles for safety; talk with customers about motorcycle issues; explain motorcycle care to customers
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T01115 — Museum and gallery host
Also called: Front of house museum and gallery assistant | museum and gallery retail assistant | museum and gallery tour guide | museum and gallery education assistant |...
Description: Museum and gallery hosts help visitors, run events and maintain gallery and museum spaces. They may sell tickets, food, drink and merchandise.
Work activities: give tours and information to visitors; help people to enjoy and experience exhibits; work with artists, designers, creators and experts; sell tickets, food, drink and merchandise; maintain museum and gallery spaces; help run in-house and commercial events; give advice on other cultural attractions; ensure health and safety rules are followed
Lexical hints (may be wrong, ignore if they are): 4514 Gallery, Museum and Tour Guides | 1421 Retail Managers | 1344 Other Education Managers

### T00373 — Museum technician and conservator
Also called: Art conservator | art gallery conservator | conservator | gallery and museum technician | museum registrar | photo conservator | book conservator | photo...
Description: Museum technicians and conservators restore, maintain, conserve and prepare objects in museum or institutional collections for storage, research or exhibition.
Work activities: prepare materials for preservation; classify and organise artworks and historical objects; manage safe storage of historical objects; manage exhibit transportation and installation; monitor exhibits for damage and issues; maintain records; repair and restore artwork and historical objects; develop maintenance and preservation policies
Lexical hints (may be wrong, ignore if they are): 4514 Gallery, Museum and Tour Guides | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T01093 — Music composer
Also called: Composer | music arranger | orchestrator | lyric writer | songwriter | melodist | media composer
Description: Music composers write and arrange original works of music for orchestras, musicians, musical groups and instrumental performances.
Work activities: write sheet music; compose music pieces; work with musicians and artists; record and produce music; prepare and perform music; study musical compositions; record and produce music; arrange music for performance
Lexical hints (may be wrong, ignore if they are): 2124 Journalists and Other Writers | 2242 Archivists, Curators and Records Managers

### T01092 — Music director
Also called: Choral director | orchestra director | head of music | musical producer
Description: Music directors lead orchestras and other musical groups during performances and recording sessions. They may organise auditions, select songs and music for musicians, and provide musical training and feedback.
Work activities: lead musical rehearsals and performances; develop and communicate a vision for productions; choose musical pieces for performances; audition and hire performers; direct and choreograph performances; manage budgets for productions; manage production grants and contracts; develop business plans for productions
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 2123 Film, Television, Radio and Stage Directors | 1335 Production Managers

### T00452 — Music therapist
Also called: Registered music therapist
Description: Music therapists plan, manage and deliver programmes that use music to improve people's wellbeing. They support people's needs and promote change and healing.
Work activities: treat patients using psychological therapies; develop treatment plans that use non-medical therapies; interact with patients to build rapport or provide emotional support; develop medical treatment plans; establish treatment goals; prepare reports summarising patient diagnostic or care activities; record patient medical histories; evaluate patient functioning, capabilities, or health
Lexical hints (may be wrong, ignore if they are): 2524 Occupational Therapists | 4113 Diversional Therapists | 4116 Massage Therapists

### T00836 — Musical instrument repairer and tuner
Also called: Musical instrument repair technician
Description: Musical instrument repairers and tuners repair and tune brass, percussion, string and woodwind instruments. They may specialise in one instrument, like piano tuning and repairs.
Work activities: repair damaged musical instruments; tune instruments for correct sound; replace worn and broken instrument parts; align parts to fit correctly; test instruments to check they work; lubricate moving instrument parts; adjust instruments to sound better; talk to customers about maintaining their instrument
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00408 — Musician
Also called: Instrumental musician | singer
Description: Musicians play music or sing for live audiences and in recording studios. They may also write, arrange and conduct music.
Work activities: perform music live; rehearse in groups and bands; practise playing instruments; record music; read sheet music; teach others songs and musical pieces; tour nationally and overseas; transport and set up musical equipment
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 2312 Marine Transport Professionals | 5912 Transport and Despatch Clerks

### T00625 — Nail technician
Also called: Manicurist | pedicurist
Description: Nail technicians clean and shape clients fingernails and toenails. They also polish and decorate nails.
Work activities: shape, file and polish customer nails; apply nail art and decorations; clean customer nails; assess customer nails and nail health; give nail care advice; recommend suitable nail products; book and manage appointments; clean tools and equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00633 — Nanny or child carer
Also called: Early childhood educator | home educator | au pair | after school carer | nanny | child carer | babysitter
Description: Nannies and child carers provide care and supervision for infants, toddlers and children in private homes. They may organise activities for children and provide support and advice to parents.
Work activities: provide care for and supervise infants; keep children safe at all times; organise games and activities; prepare meals and snacks; teach everyday life skills; teach good hygiene habits; follow daily routines and schedules; provide basic care when needed
Lexical hints (may be wrong, ignore if they are): 4211 Child Carers | 2411 Early Childhood (Pre-primary School) Teachers | 1343 School Principals

### T00050 — Natural sciences manager
Also called: Laboratory manager | environmental issues manager | environmental manager | hazard substances manager | natural and physical science manager | natural...
Description: Natural sciences managers supervise and direct research and development in life sciences, physical sciences, mathematics and statistics for a research institute or university.
Work activities: manage research projects for organisations; lead and support research teams; manage staff performance; hire and train science workers; plan and improve research methods; analyse data to make decisions; create and update research plans; write reports on research progress
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2349 Other Natural and Physical Science Professionals

### T00490 — Naturopath
Also called: Alternative health practitioner | Chinese medicine practitioner | medical herbalist | homeopath | natural health therapist | kinesiologist | reiki healer
Description: Naturopaths diagnose and treat health problems with natural therapies, nutritional and lifestyle advice and herbal medicines.
Work activities: diagnose medical conditions; give patients holistic health treatments; use natural therapies to treat patients; advise diet and lifestyle changes; recommend herbal medicines; order and review tests; work with other medical professionals; prescribe medications
Lexical hints (may be wrong, ignore if they are): 2539 Other Medical Practitioners | 3112 Medical Technicians | 2531 General Practitioners and Resident Medical Officers

### T00179 — Naval architect
Also called: Marine architect | marine designer | yacht designer | boat designer | naval engineer | ship designer
Description: Naval architects plan and design ships, boats and yachts and supervise their building and repair.
Work activities: design ships, boats and yachts; oversee vessel building and repair; manage engineers and technicians; check equipment and systems; set project schedules; review documents; prepare contracts, disclosures and applications
Lexical hints (may be wrong, ignore if they are): 2321 Architects and Landscape Architects | 2333 Electrical Engineers | 2312 Marine Transport Professionals

### T01079 — Navy officer
Also called: Naval officer | naval warfare officer
Description: Navy officers drive and manage ships, train navy sailors, manage field exercises and lead sailors in combat, peacekeeping missions, border patrols and disaster relief.
Work activities: patrol borders to stop crime and threats; help in rescues and disaster relief; take part in peacekeeping missions; board and search suspicious ships; use and maintain military equipment; train in navigation, first aid and fitness; participate in wartime training exercises; load and unload supplies at sea
Lexical hints (may be wrong, ignore if they are): 4521 Fitness Instructors | 2233 Training and Development Professionals | 1336 Supply, Distribution and Procurement Managers

### T01076 — Navy sailor
Also called: Naval rating | naval rater | navy seaman
Description: Navy sailors work together to defend their country, keep the peace, patrol borders and provide disaster relief.
Work activities: carry out border patrols and security operations; assist in rescues and disaster relief; instruct and lead sailors during assignment; organise and provide training; teach fitness, first aid and combat; use and maintain navy equipment; manage budgets and resources; join parades and ceremonial events
Lexical hints (may be wrong, ignore if they are): 4521 Fitness Instructors | 2233 Training and Development Professionals | 2231 Human Resource Professionals

### T01144 — Needs an occupation
Also called: TBC
Description: Environmental advisers help organisations reduce their environmental impact and follow regulations and laws. They advise people on environmental issues so they can make informed decisions that protect natural resources.
Work activities: advise on environmental issues and practices; ensure environmental regulations and laws are followed; monitor environmental risks and impacts; develop environmental management plans; collect information through audits and inspections; write reports on environmental risks and solutions; review technical reports; provide environmental training to staff
Lexical hints (may be wrong, ignore if they are): 2249 Other Information and Organisation Professionals | 5412 Information Officers | 2247 Management and Organisation Analysts

### T00470 — Neurologist
Description: Neurologists manage the treatment of disorders and diseases of the brain and nervous system. They examine patients and diagnose and treat neurological disorders.
Work activities: see patients for specialist appointments; diagnose and treat neurological conditions; order and review tests; make treatment plans; order and review brain imaging; prescribe medication; work with other medical professionals; teach medical students
Lexical hints (may be wrong, ignore if they are): 2512 Medical Imaging Professionals | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00518 — Neurophysiology technologist
Also called: Neurophysiology technician | neurodiagnostic technologist | neurophysiology scientist | neurosciences research technician
Description: Neurophysiology technologists help neurologists to diagnose brain disease and injury by testing patients' brain and nerve function.
Work activities: test patient nervous system functioning; explain tests and procedures to patients; record brain activity; measure nerve responses; analyse test results; assist neurologists with diagnosis; monitor patients during sleep studies; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2343 Environmental Scientists | 3999 Other Miscellaneous Technicians and Trades Workers

### T00212 — Non-destructive testing technician
Also called: NDT technician | NDT specialist | non-destructive examination technician | field trials officer | gas examiner | pipe testing technician | pressure testing...
Description: Non-destructive testing technicians use x-ray, ultrasound or related equipment to test materials and objects for faults and structural flaws in ways that don't cause damage.
Work activities: test materials and objects for faults; set up testing equipment; operate testing equipment; test machines and equipment; record results; choose equipment for projects; supervise engineers and other staff
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians
