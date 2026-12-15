# Crosswalk batch 3 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_03.json`. No prose around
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

### T01105 — Asset manager
Also called: Infrastructure asset manager | financial asset manager | wealth manager | investment manager | property asset manager
Description: Asset managers ensure physical assets like property, infrastructure and equipment are in good condition, or manage financial assets like investments so they grow in value.
Work activities: plan maintenance of buildings, roads and other assets; manage and track investments to grow wealth; find and fix risks for assets; cut costs on assets; analyse data to improve asset use; budget for repairs and new assets; follow legal and safety rules; work with communities and businesses
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2223 Financial Investment Advisers and Managers

### T00796 — Assistant driller
Also called: Offsider | labourer | rig assistant | derrick hand | roughneck | roustabout
Description: Assistant drillers help mining or drilling workers with basic tasks. They may unload and load materials, supply equipment or machine parts and remove debris after extraction.
Work activities: help drillers with tasks; maintain drilling equipment and tools; load and unload drilling materials; monitor drilling work for safety; use basic drilling and mining equipment; collect rock and soil samples; guide machinery into correct position; drive trucks and drilling vehicles
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 8211 Building and Plumbing Labourers | 8414 Garden and Nursery Labourers

### T01118 — Assistant psychologist
Lexical hints (may be wrong, ignore if they are): 2723 Psychologists

### T00233 — Astronomer
Also called: Astrophysicist | astrometrist | radio astronomer
Description: Astronomers observe and study objects in space like stars, planets and galaxies using telescopes, mathematics, physics and data collection.
Work activities: study stars, planets and galaxies; measure light, radiation and temperature; analyse data; work with scientists and specialists; lead projects; prepare reports and presentations; write proposals and applications; measure environments characteristics
Lexical hints (may be wrong, ignore if they are): 2123 Film, Television, Radio and Stage Directors | 2343 Environmental Scientists | 2613 Software and Applications Programmers

### T01044 — Auctioneer
Also called: Licensed auctioneer | real estate auctioneer | fruit and produce auctioneer | auto auctioneer | art and antiques auctioneer | stock and station agent
Description: Auctioneers sell goods, property or livestock on behalf of the owner to people offering the highest price at auctions.
Work activities: sell things on behalf of others; advertise upcoming auctions or sales; organise item lists and databases; give information about items being sold; negotiate prices; lead sales and customer service activities; record and report auction results; work with customers to make sales easier
Lexical hints (may be wrong, ignore if they are): 6121 Real Estate Sales Agents | 2726 Welfare, Recreation and Community Arts Workers | 5412 Information Officers

### T00422 — Audio visual technician
Also called: Audio visual tech | audio video technician | audio and video equipment technician | AV tech | performing arts entertainment and events technician
Description: Audio visual technicians set up, use and maintain equipment like cameras, microphones, video screens, projectors, live feeds, lighting and speakers.
Work activities: notify others of equipment problems; maintain recording or broadcasting equipment; convert data among multiple digital or analogue formats; maintain records, documents, or other files; coordinate activities of production personnel; operate communications, transmissions, or broadcasting equipment; monitor broadcasting operations to ensure proper functioning; mix sound inputs
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00463 — Audiologist
Description: Audiologists manage the treatment of people with hearing, balance or other ear-related problems. They may fit hearing aids and do research related to hearing issues.
Work activities: test patient hearing; fit hearing aids; diagnose and treat balance problems; analyse test data to diagnose patients; check and adjust audio equipment and aids; develop treatment plans; research hearing problems; remove wax from patient ears
Lexical hints (may be wrong, ignore if they are): 2527 Audiologists and Speech Pathologists or Therapists | 2632 ICT Support and Test Engineers | 5996 Insurance Investigators, Loss Adjusters and Risk Surveyors

### T00516 — Audiometrist
Also called: Audio vision tester | audiometric technician | hearing aid fitter | junior house audiology technician | vision and hearing tester
Description: Audiometrists test peoples' hearing and select and fit hearing aids. They may take ear impressions and prepare, design and modify ear molds, and advise about hearing aid use.
Work activities: test people's hearing; explain hearing test results to patients; recommend different hearing aids; fit and adjust hearing aids; teach patients how to use hearing aids; monitor hearing changes over time; help people manage hearing loss; repair basic hearing aid issues
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00808 — Audiovisual equipment repairer
Also called: Equipment servicer | radio and television repairer | audio equipment repairer | television technician | brown goods serviceperson
Description: Audiovisual equipment repairers install, service and repair televisions, stereos, radios and other audiovisual equipment.
Work activities: install audiovisual equipment like stereos and radios; repair audiovisual and electronic equipment; inspect equipment to find problems; take equipment apart for repairs; test equipment to make sure it works; adjust equipment to improve performance; talk with customers about equipment problems; explain equipment use to customers and workers
Lexical hints (may be wrong, ignore if they are): 2123 Film, Television, Radio and Stage Directors | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00812 — Auto glass technician
Also called: Automotive glazier | windscreen technician | auto glass repairer | autoglazier | windscreen fitter
Description: Auto glass technicians replace or repair broken windscreens and windows in cars and other vehicles.
Work activities: follow repair instructions and job details; inspect vehicle frames for glass damage; remove broken glass from vehicles; repair window seals and fittings; adjust windows to fit; prepare surface before installing glass; clean vehicle glass and surfaces; put vehicle parts back after repairs
Lexical hints (may be wrong, ignore if they are): 3331 Glaziers | 3112 Medical Technicians | 3211 Automotive Electricians

### T00807 — Automotive electrician
Also called: Vehicle electrician
Description: Automotive electricians install, diagnose and repair electrical wiring and audio, security and navigation equipment in motor vehicles.
Work activities: install electrical equipment in vehicles; inspect vehicle electrical systems for faults; repair vehicle electrical and electronic equipment; test electrical systems to ensure operation; lay cables to connect vehicle systems; solder wires and electrical connections; drill holes for electrical installations; install protective insulation around wiring
Lexical hints (may be wrong, ignore if they are): 3211 Automotive Electricians | 3411 Electricians | 3243 Vehicle Painters

### T00813 — Automotive technician
Also called: Mechanic | automotive mechanic | heavy vehicle technician | light vehicle technician | diesel mechanic | motorcycle mechanic | motorcycle technician
Description: Automotive technicians inspect, service and repair vehicle motors, mechanical parts and systems.
Work activities: repair and service vehicles; inspect vehicles for problems; replace worn and damaged parts; test vehicles to check they work; drive vehicles to find faults; read work orders to understand problems; record details of parts and repairs; estimate costs for repairs and materials
Lexical hints (may be wrong, ignore if they are): 3211 Automotive Electricians | 3212 Motor Mechanics | 3243 Vehicle Painters

### T01003 — Aviation inspector
Also called: Airworthiness inspector | air transport inspector | flight operations inspector | air accident inspector | unmanned aviation inspector
Description: Aviation inspectors review all procedures, equipment and systems on aircraft to make sure aviation safety regulations are followed. They may inspect flight logs and investigate accidents.
Work activities: review aircraft equipment, systems and procedures; make sure flight safety rules are followed; investigate flight incidents and safety concerns; issue flight licences and safety certificates; suggest fixes and improvements; record aircraft services and repairs; plan and schedule aircraft inspections
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers

### T00802 — Avionics technician
Also called: CNS Technician | avionic integration technician | aircraft electrician | aircraft engine mechanic | aircraft engineering serviceman | avionics mechanic |...
Description: Avionics technicians install, maintain and repair electronic aerospace equipment like radar, communications, navigation and computer systems.
Work activities: install aerospace equipment; maintain aerospace equipment; repair aerospace equipment and systems; replace damaged parts; test aerospace equipment for safety; adjust equipment to improve performance; inspect aircraft and equipment; follow specifications when setting up work
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 3411 Electricians | 3129 Other Building and Engineering Technicians

### T00861 — Baker
Also called: Confectioner | craft baker | pastry chef | pastrycook | artisan baker | commercial baker | trade baker
Description: Bakers mix and prepare ingredients to bake breads, biscuits, cakes, pies, pastries and other baked goods.
Work activities: bake breads, pies and other goods; measure ingredients for each recipe; prepare ingredients for mixing; mix doughs and batters; operate ovens and baking equipment; adjust oven temperatures during baking; inspect baked goods for quality; monitor ovens to prevent baking problems
Lexical hints (may be wrong, ignore if they are): 3511 Bakers and Pastrycooks | 3513 Chefs | 3999 Other Miscellaneous Technicians and Trades Workers

### T00671 — Banking assistant
Also called: Personal banker | customer service banker | bank teller
Description: Banking assistants process the basic financial transactions of bank customers. They may process customer deposits and withdrawals, collect loan payments and update customer accounts.
Work activities: help customers with banking questions; check financial records; respond to customer problems; count and prepare cash for banking; enter customer information into computer systems; answer phone calls; calculate money totals and payments; order office supplies and equipment
Lexical hints (may be wrong, ignore if they are): 4518 Other Personal Service Workers | 5211 Personal Assistants | 1492 Call or Contact Centre and Customer Service Managers

### T00684 — Banking services representative
Also called: Banking customer service consultant | customer service banker | bank worker
Description: Banking services representatives assist new or existing customers of a bank. They provide information about banking services and lending rates.
Work activities: help customers with banking services; process customer deposits and payments; process banking transactions and payments; explain banking rules and procedures; gather customer personal and financial information; enter customer information into computer systems; ask customers questions; direct customers to the right banking specialist
Lexical hints (may be wrong, ignore if they are): 4518 Other Personal Service Workers | 6113 Sales Representatives | 1321 Corporate Services Managers

### T01116 — Bar manager
Also called: Duty manager | bar supervisor | food and beverage manager
Description: Bar managers run bar shifts, manage staff, serve customers and maintain service standards. They make sure alcohol is served responsibly.
Work activities: manage staff; ensure laws and regulations are followed; write and cost drink menus; prepare and serve drinks; greet and seat customers; resolve customer requests and issues; monitor customer intoxication; manage payments and banking
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00586 — Barista
Also called: Coffee worker | waiter
Description: Baristas prepare, make and serve specialty coffee and other beverages. They may serve counter food and take payments for orders from customers.
Work activities: make coffee and other drinks; take customer orders; process customer payments; use, clean and maintain coffee machines; clean service area; restock supplies; set up displays and promotional items
Lexical hints (may be wrong, ignore if they are): 4315 Waiters | 4311 Bar Attendants and Baristas | 8311 Food and Drink Factory Workers

### T00584 — Bartender
Also called: Barperson | bar operator | mixologist
Description: Bartenders mix and serve drinks at bars, restaurants and other venues.
Work activities: prepare, mix and serve drinks; take customer orders; collect and wash glasses; process customer payments; communicate with customers; ensure liquor laws are met; enforce health and safety standards; stock bars with drink supplies
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 4311 Bar Attendants and Baristas | 5321 Keyboard Operators

### T00627 — Beauty therapist
Also called: Aesthetician | beautician | skin therapist | laser therapist | skin and laser therapist | spray tan technician | eyelash technician
Description: Beauty therapists provide treatments to improve the health and appearance of skin, including facial and full-body treatments, massage, waxing and laser hair removal.
Work activities: provide skin treatments; improve the appearance of skin and hair; use beauty tools and equipment; assess client skin and hair; apply products to clients hair and body; provide advice to clients; teach health and hygiene practices; maintain client information and service records
Lexical hints (may be wrong, ignore if they are): 4511 Beauty Therapists | 4116 Massage Therapists | 2524 Occupational Therapists

### T01071 — Beekeeper
Also called: Apiarist | bee farmer | honey producer | honey farmer | apiculturist
Description: Beekeepers manage beehives in apiaries that produce honey, wax, pollen and other bee products.
Work activities: check hives and treat bee diseases; make sure bees have enough food; build and maintain hives; harvest honey from hives and combs; move hives to different locations; breed queen bees; rent hives for pollination services; package honey and products for processing
Lexical hints (may be wrong, ignore if they are): 1213 Livestock Farmers | 1335 Production Managers | 7123 Engineering Production Workers

### T00821 — Bicycle mechanic
Also called: Bike mechanic | bike technician | bike fitter
Description: Bicycle mechanics assemble, repair and service bicycles. They may also help people select and fit bicycles and parts.
Work activities: repair and service bicycles; adjust brakes, gears and bicycle parts; install bicycle parts and accessories; inspect bicycles for problems and wear; take bicycles apart; assemble bicycle parts and components; order bicycle parts and supplies; explain repairs and bicycle care to customers
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00218 — Biochemist
Also called: Cellular biochemist | metabolic scientist | enzymologist | molecular biochemist | clinical biochemist | biological chemist | research biochemist
Description: Biochemists study the chemical structure and function of animals, plants and micro-organisms like bacteria and viruses. They use this research to develop medical, industrial and agricultural products.
Work activities: study animals, plants and microorganisms; run scientific experiments; plan biological experiments; analyse biological samples; set up scientific equipment; improve research methods; guide lab staff; teach university students
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2346 Medical Laboratory Scientists | 2322 Surveyors and Spatial Scientists

### T00222 — Bioinformatics scientist
Also called: Bioinformatician
Description: Bioinformatics scientists research and develop datasets of biological information for commercial or scientific use. They may design biological databases and develop programmes.
Work activities: research biological information; research genetics; analyse biological samples; develop technical and scientific databases; create computer programs for research; help scientists use computer tools; solve design and development problems; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2346 Medical Laboratory Scientists | 2322 Surveyors and Spatial Scientists

### T00155 — Bioinformatics technician
Also called: Bioinformatician
Description: Bioinformatics technicians use information technology to collect, analyse and store biological data. They may develop databases for processing and analysing medical information.
Work activities: collect and organise biological data; use digital tools to analyse biological data; create and maintain large electronic databases; assess data quality; find and fix software problems; develop new ways to manage data; write computer programming code; prepare data reports
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00266 — Biological technician
Also called: Science technician | laboratory technician | quality control technician | school science technician | botanical technician | entomology technician |...
Description: Biological technicians help biologists and medical scientists by collecting data and samples, observing experiments and recording results.
Work activities: research microbiological and chemical processes and structures; collect data and samples; prepare and test biological samples; study chemicals found in living things; set up laboratory and field equipment; record and interpret research data; make sure lab work meets standards; maintain and clean tools and equipment
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 3112 Medical Technicians | 2346 Medical Laboratory Scientists

### T00225 — Biologist
Also called: Biological scientist | life scientist | marine biologist | aquatic biologist | marine scientist | wildlife biologist
Description: Biologists study plant and animal life and how they interact with their environment and other living things.
Work activities: study plant and animal life; collect environmental samples and data; sort plants and animals into ecosystem groups; share environmental discoveries; research ecosystem processes with other teams; supervise scientists and technical staff; write proposals
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2312 Marine Transport Professionals | 2346 Medical Laboratory Scientists

### T00163 — Biomedical engineer
Also called: Bioengineer | biotronics engineer | prosthetist | orthotist | biomedical engineering technologist | bioprocess engineer | clinical engineer
Description: Biomedical engineers design and develop medical equipment and products, and machines for diagnosing medical problems. They also install and maintain biomedical equipment.
Work activities: design medical equipment, products and machines; test medical equipment, products and machines; develop software for medical equipment; create computer simulations of medical systems; analyse data to check equipment performance; write instructions for using equipment; train workers to use equipment; explain technical information to suppliers and agencies
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 2333 Electrical Engineers

### T00835 — Biomedical equipment technician
Also called: Medical equipment repairer | medical equipment service technician | biomedical technician
Description: Biomedical equipment technicians install, inspect and repair biomedical devices and equipment in hospitals and other medical facilities.
Work activities: install biomedical devices; test equipment to check it works; calibrate equipment; replace device and equipment parts; maintain biomedical devices and equipment; lubricate equipment to keep it working; record repair and maintenance work; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals
