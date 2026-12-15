# Crosswalk batch 12 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_12.json`. No prose around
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

### T00691 — Freight forwarder
Also called: Freight operator | freight coordinator | airfreight operator | cargo forwarder
Description: Freight forwarders research shipping and storage rates and organise shipments with transport companies.
Work activities: organise shipments and transport; plan the best shipping routes; track shipments; record shipping and delivery information; prepare shipping forms and documents; load and unload freight when needed; arrange approvals for international shipments; solve shipping and delivery problems
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8911 Freight and Furniture Handlers | 5321 Keyboard Operators

### T01013 — Freight handler and stevedore
Also called: Freight sorter | freight loader | driver assistant | dock worker | loader | material handler
Description: Freight handlers and stevedores move and unload freight, luggage and other materials and do general labour.
Work activities: move freight, luggage and other materials; load and unload cargo; label goods for delivery and storage; secure cargo so it doesn’t move; operate forklifts, cranes and hoists; position cargo and equipment; follow loading instructions; record details of shipments and cargo
Lexical hints (may be wrong, ignore if they are): 8911 Freight and Furniture Handlers | 7321 Delivery Drivers | 7213 Forklift Drivers

### T01109 — Fruit production worker
Also called: Fruit picker | orchard hand | orchard worker | pruner | harvester | canopy maintenance worker | thinner
Description: Fruit production workers pick, prune, thin, maintain and irrigate fruit plants. They may use machinery to harvest, spray, fertilise and mow orchards.
Work activities: harvest fruit; plant, prune, graft and maintain fruit trees; monitor plant and tree health; spray and apply fertiliser and treatments; feed bees and collect flowers for pollen; operate tractors and other orchard machinery; maintain orchard structures, grounds and equipment; keep accurate work records
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 2335 Industrial, Mechanical and Production Engineers

### T00090 — Fundraiser
Also called: Fundraising coordinator | digital fundraiser | telefunder | door-to-door fundraising collector | tele funds raiser | community fundraiser | philanthropy officer
Description: Fundraisers organise and take part in campaigns and activities to raise funds for special projects or non-profit organisations.
Work activities: plan and run fundraising campaigns and events; build relationships with donors and sponsors; create plans to raise money; prepare proposals to ask for funding; manage fundraising budgets and spending; check financial records are accurate; update donor and fundraising records; oversee staff and volunteers
Lexical hints (may be wrong, ignore if they are): 5993 Debt Collectors | 2726 Welfare, Recreation and Community Arts Workers | 2249 Other Information and Organisation Professionals

### T00010 — Fundraising manager
Also called: Community development and fundraising manager | marketing and fundraising manager | event and fundraising manager | future gifts and fundraising manager |...
Description: Fundraising managers work for non-profit organisations and plan and coordinate publicity activities that increase financial contributions.
Work activities: plan and coordinate ways to raise money; develop fundraising plans; arrange funding and sponsorship for events; manage fundraising budgets and costs; promote activities to media and target groups; create and manage fundraising documents; book venues and equipment for events; develop marketing material for events
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2251 Advertising and Marketing Professionals

### T00620 — Funeral assistant
Also called: Funeral attendant | chapel or memorial attendant | funeral director's assistant | funeral trainee | mortuary assistant
Description: Funeral assistants set up funeral ceremonies and guide guests. They may do casket and flower arrangements and maintain funeral equipment.
Work activities: set up funeral ceremonies and services; welcome and assist grieving families; help move and carry caskets; assist with funeral day arrangements; transport the deceased when needed; drive vehicles for funeral services; help prepare the deceased respectfully; keep funeral facilities clean and tidy
Lexical hints (may be wrong, ignore if they are): 3611 Animal Attendants and Trainers | 4311 Bar Attendants and Baristas | 1111 Chief Executives and Managing Directors

### T00621 — Funeral director
Also called: Undertaker | funeral arranger | mortician
Description: Funeral directors support bereaved whānau by arranging and directing funerals and tangihanga according to family wishes.
Work activities: organise funeral services and arrangements; support families through difficult times; meet with families to discuss needs; coordinate funeral day activities; supervise funeral home staff; prepare and handle required paperwork; arrange transport for the deceased; handle caskets and funeral equipment
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 2123 Film, Television, Radio and Stage Directors | 2311 Air Transport Professionals

### T00941 — Furnace, kiln, oven, dryer and kettle operator
Also called: Furnace operator | kiln operator | glass oven operator | dryer operator | kettle operator | foundry operator | kettleman | metal operator
Description: Furnace, kiln, oven, dryer and kettle operators use equipment to heat and cool glass, dry timber, cure rubber and remove moisture from materials and foods.
Work activities: operate furnaces, kilns, ovens and dryers; heat and cool materials; adjust temperature controls; calibrate gauges; inspect materials and finished products; measure materials and products; mark products; record temperatures
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 3232 Metal Fitters and Machinists

### T00912 — Furniture finisher
Also called: French polisher | furniture restorer
Description: Furniture finishers apply coatings like stain, lacquer, paint, oil and varnish to furniture. They may also prepare and repair surfaces to be finished.
Work activities: apply protective finishes to furniture; apply decorative coatings; prepare surfaces for sanding and shaping; fill cracks and surface imperfections; mix stains, paints and finishing products; select finishes and materials; inspect finished furniture for quality; repair damaged furniture surfaces
Lexical hints (may be wrong, ignore if they are): 3321 Floor Finishers | 8911 Freight and Furniture Handlers | 8393 Product Quality Controllers

### T01060 — Furniture mover
Also called: Furniture remover | removalist | house mover | furniture packer
Description: Furniture movers pack furniture and equipment and move it between houses, offices and storage places.
Work activities: load and secure items safely; unload and unpack items; carry furniture and boxes; wrap and pack goods carefully; put furniture together; keep a record of items; check items for damage; drive a truck or van
Lexical hints (may be wrong, ignore if they are): 8321 Packers | 8911 Freight and Furniture Handlers | 5121 Office Managers

### T00668 — Gambling cashier
Also called: Casino cashier | cashier | betting clerk
Description: Gambling cashiers sell gambling chips, tokens or tickets at casinos and pay out winnings. They may manage accounts and record financial transactions.
Work activities: handle customer bets and winnings; count and manage cash safely; check transactions are correct; keep money and gaming areas secure; balance cash and sales records; explain rules to customers; keep financial records up to date; sell gaming products and services
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5513 Payroll Clerks | 5511 Accounting Clerks

### T00046 — Gambling manager
Also called: Gaming manager | casino manager | casino duty manager | bar and gaming manager | TAB manager | betting manager | lotteries manager
Description: Gambling managers oversee gambling operations, security, staff and customer service in casinos.
Work activities: manage gambling activities, security and staff; make sure safety rules are followed; handle customer problems and complaints; oversee finances and cash flows; set prices and betting limits; plan and organise staff timetables and shifts; train and guide staff about rules; keep records of staff and activities
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1322 Finance Managers

### T00567 — Gambling surveillance officer
Also called: Casino enforcement agent | gaming surveillance observer | gaming surveillance agent
Description: Gambling surveillance officers monitor and investigate casino and gambling operations to detect illegal activities like cheating or theft.
Work activities: monitor gambling operations for rule breaches; observe customer and staff activities; operate surveillance equipment; gather evidence of suspicious activity; check compliance with gambling regulations; record surveillance findings; report incidents to supervisors; inspect surveillance equipment for faults
Lexical hints (may be wrong, ignore if they are): 6121 Real Estate Sales Agents | 6215 Retail Supervisors | 2242 Archivists, Curators and Records Managers

### T00609 — Gambling table games dealer
Also called: Gaming worker | casino worker | croupier | table games dealer
Description: Gambling table games dealers operate and control table games played at casinos and other gambling establishments. They may calculate and pay out bets.
Work activities: run table games; welcome players to gaming tables; explain game rules to players; answer customer questions; calculate winnings and payouts; handle bets and gaming transactions; check gaming equipment works properly; keep gaming records up to date
Lexical hints (may be wrong, ignore if they are): 2222 Financial Dealers | 2242 Archivists, Curators and Records Managers | 1492 Call or Contact Centre and Customer Service Managers

### T00600 — Gardener
Also called: Maintenance gardener | garden caretaker | garden labourer | lead gardener
Description: Gardeners maintain and develop outdoor properties, gardens, lawns and parks.
Work activities: maintain gardens and outdoor areas; plant, grow and maintain trees and plants; water and fertilise plants and trees; use gardening tools and equipment; maintain garden paths and planted areas; support plants using stakes, netting and fences; identify and control plant pests and diseases; maintain gardening tools and equipment
Lexical hints (may be wrong, ignore if they are): 3622 Gardeners | 8991 Caretakers | 8999 Other Miscellaneous Labourers

### T01018 — Gas compressor operator
Also called: Gas plant operator | compressor technician | gas carboniser operator | gas chargehand | gas compressor turbine operator
Description: Gas compressor operators maintain and use compressor engines, pumps and other equipment to recover and control gases like butane and hydrogen.
Work activities: control pumps and compressors to move gas; monitor machine gauges and screens; record gas flow and pressure information; collect gas samples; test samples for safety; clean machines and tools; keep work areas safe and clean
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators

### T00926 — Gas plant operator
Also called: Gas operator controller | plant operator | systems controller | production operator | gas control technician
Description: Gas plant operators monitor and control plant operations and systems, and the storage and distribution of natural gas.
Work activities: control gas plant operations and systems; use natural gas processing equipment; monitor equipment to ensure safe operation; adjust controls to manage gas flow; inspect equipment for faults; maintain equipment and machinery; clean equipment and work areas; record production information
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators

### T00758 — Gasfitter
Also called: Pipefitter | plumber | steamfitter
Description: Gasfitters assemble, install, maintain and repair gas or pipe systems. They usually work on hot water and heating systems, cooking equipment or gas appliances.
Work activities: install gas pipes and fittings; inspect gas systems for leaks; repair gas pipes and equipment; plan layouts for gas installations; weld metal pipes and fittings; cut metal pipes for installation; draw simple installation diagrams; clean tools and work areas
Lexical hints (may be wrong, ignore if they are): 3341 Plumbers | 3126 Safety Inspectors | 4115 Indigenous Health Workers

### T00003 — General manager
Also called: Operations manager | franchise manager | franchise operator
Description: General managers plan, direct or oversee the operations of companies or organisations. They make policies, manage daily operations, and plan the use of materials and human resources.
Work activities: manage daily business functions; create and apply plans for business growth; set key performance goals; explore data to guide decisions; review financial records; manage sales, marketing and customer service; hire and train key staff; monitor team performance
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00468 — General practitioner
Also called: Doctor | GP | family doctor | family physician
Description: General practitioners (GPs) diagnose and advise patients about health problems to prevent and treat common diseases, injuries, and mental and physical illnesses.
Work activities: offer advice on health issues and prevention; consult with patients to diagnose health issues; provide long term care to patients; prescribe and give medicines; refer patients to specialists when needed; maintain medical records of patients; screen high-risk groups for diseases; perform minor surgery
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers

### T00523 — Genetic counsellor
Also called: Certified genetic counsellor | associate genetic counsellor | senior genetic counsellor
Description: Genetic counsellors assess an individual or family risk for genetic disorders, illness and defects. They advise and support family members at risk.
Work activities: develop medical treatment plans; collect patients' personal and family medical history; educate people about genetic conditions; give emotional support to patients and whānau; help people understand complex medical information; counsel and advise expecting parents; work with other medical professionals; help people live with genetic conditions
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 5211 Personal Assistants | 5412 Information Officers

### T00224 — Geneticist
Also called: Cell geneticist | clinical geneticist | molecular geneticist | DNA sequencer | genomic investigator | synthetic biologist | research geneticist
Description: Geneticists study genes and inherited traits passed down through generations in humans and other living organisms. They may treat patients with genetic disorders.
Work activities: study genes and traits; analyse biological samples; plan biological research; record research and data results; interpret research; read scientific articles; prepare reports, presentations, proposals and applications; supervise scientists and lab staff
Lexical hints (may be wrong, ignore if they are): 5996 Insurance Investigators, Loss Adjusters and Risk Surveyors | 2231 Human Resource Professionals | 2343 Environmental Scientists

### T00258 — Geographer
Also called: Oceanographer | geographic information specialist | human geographer | digital geographer | professor of geography
Description: Geographers study the Earth's regions, physical features, climate and inhabitants.
Work activities: study the Earth; collect geographic field data; study archive data; create maps; use computer tools to study places; provide advice on land and resources; teach social science students; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2231 Human Resource Professionals | 1323 Human Resource Managers

### T00269 — Geological technician
Also called: Geological technical officer | geotechnician | geoscience technician | Earth science technician | Earth science technical officer | seismology technician |...
Description: Geological technicians help scientists and engineers analyse geological samples and extract resources like minerals.
Work activities: collect and record geological samples and data; research rocks, soil, and geological processes; use laboratory and field equipment; analyse geological samples and data; create maps; lead project activities; supervise other science workers; support scientists and engineers
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00242 — Geologist
Also called: Earth scientist | geoscientist | geotechnical scientist | engineering geologist | paleontologist | environmental geologist
Description: Geologists study the history, nature, materials and processes of the Earth. They advise on natural hazards and how to develop or use land and resources.
Work activities: research geological features and processes; design scientific research studies; interpret and share research discoveries; measure environmental processes; analyse environmental and geographical data; create maps; prepare scientific reports and presentations; share environmental research results
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2339 Other Engineering Professionals | 1332 Engineering Managers

### T00138 — Geospatial specialist
Also called: Geographic information systems technician | GIS technician | geospatial analyst | geospatial data specialist | geographic information systems analyst |...
Description: Geospatial specialists help scientists and related professionals to develop and use geographic information systems.
Work activities: use geographic equipment, technology and systems; give technical support; create electronic maps; analyse geographic data; write reports; assess data quality; build scientific and mathematical models; create graphics, tables and graphs
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2249 Other Information and Organisation Professionals | 2611 ICT Business and Systems Analysts

### T00849 — Geothermal technician
Also called: Geothermal maintenance technician | geothermal field technician | geothermal production technician | geothermal service technician | geothermal plant operator
Description: Geothermal technicians operate, maintain and repair equipment at geothermal power plants. They may install and service residential and commercial geothermal heating systems.
Work activities: operate geothermal equipment; repair and maintain geothermal machinery and equipment; install heating and cooling equipment; adjust machinery and equipment; design equipment setups and layouts; document operational activities; communicate with geothermal plant workers; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators

### T00961 — Glass blower
Also called: Scientific glassblower | neon glass bender | glass tube bender
Description: Glass blowers heat, shape and cast molten glass to create products like stemware, tubing and sculptures. Scientific glass blowers make and repair glassware for laboratories.
Work activities: shape hot glass to make products; heat glass to prepare and finish pieces; place materials into moulds; select materials for glassmaking; adjust temperature controls on equipment; use heating and drying equipment; measure finished glass pieces; record product information
Lexical hints (may be wrong, ignore if they are): 7111 Clay, Concrete, Glass and Stone Processing Machine Operators | 5412 Information Officers | 8322 Product Assemblers

### T01059 — Glass process worker
Also called: Glass processor | glass process technician | fibreglass process worker
Description: Glass process workers prepare and process glass to make windows, mirrors and other products used in building and construction.
Work activities: make windows, mirrors and other glass products; cut glass to size and shapes; maintain work equipment and machinery; strengthen glass; make double-glazed glass panels; smooth the edges of glass; take and check measurements
Lexical hints (may be wrong, ignore if they are): 8399 Other Factory Process Workers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00751 — Glazier
Also called: Auto glazier | glass installer | window glass specialist
Description: Glaziers install, replace and repair windows, doors, mirrors and other glass surfaces in houses, commercial buildings, vehicles and boats.
Work activities: install glass in windows and other surfaces; cut glass to correct sizes; measure and mark installation areas; seal gaps around installed glass; install metal frames and supports; make glass and frame parts; choose glass and building materials; talk with customers about glass work
Lexical hints (may be wrong, ignore if they are): 3331 Glaziers | 8214 Insulation and Home Improvement Installers | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators
