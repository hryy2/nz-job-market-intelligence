# Crosswalk batch 11 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_11.json`. No prose around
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

### T00109 — Financial risk specialist
Also called: Risk specialist | risk analyst | credit risk manager | property risk manager | financial risk manager | risk administration manager | risk management consultant
Description: Financial risk specialists analyse an organisation's financial risk. They research markets and identify threats to the assets and finances of a business, then design plans to limit risk.
Work activities: analyse financial risks for businesses; create plans to lower financial risks; analyse financial risks in market trends; give advice on managing business risks; use computer models to predict risks; write reports on risk findings; review and update risk plans regularly; meet with clients to discuss risk plans
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2247 Management and Organisation Analysts

### T00385 — Fine artist
Also called: Artist | sculptor | printmaker | painter | digital artist | contemporary artist | performance artist
Description: Fine artists create original artwork using a variety of media and techniques.
Work activities: create artwork using different media and techniques; create commissioned work for clients; use art equipment, tools and machinery; curate and put on exhibitions; build models; develop artistic concepts and themes; write proposals; conduct research
Lexical hints (may be wrong, ignore if they are): 3243 Vehicle Painters | 6391 Models and Sales Demonstrators | 2726 Welfare, Recreation and Community Arts Workers

### T00174 — Fire engineer
Also called: Fire protection engineer | fire risk assessor | fire safety engineer | senior fire engineer
Description: Fire engineers study and design fire protection systems, materials and equipment to protect people and property against fire and related hazards.
Work activities: design fire prevention, detection and control systems; inspect sites and facilities; give health and safety recommendations; ensure fire safety compliance; maintain and repair equipment; install fire response systems; prepare technical reports; find and fix operational problems
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers

### T00553 — Fire investigator
Also called: Fire research scientist | fire research technologist | forensic fire scene investigator | fire inspector
Description: Fire investigators inspect buildings and other sites to detect fire hazards and the cause of fires and explosions.
Work activities: write fire investigation and incident reports; inspect buildings and sites for fire hazards; investigate the cause of fires; process criminal evidence and testify in court; inspect fire fighting and fire prevention equipment; identify and assess trends in fire occurrences; educate people about fire safety; test materials and products for fire regulations
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 2343 Environmental Scientists | 5995 Inspectors and Regulatory Officers

### T00552 — Firefighter
Also called: Rural firefighter
Description: Firefighters control and put out fires and respond to emergencies where life, property or the environment is at risk.
Work activities: fight fires using fire fighting equipment; drive fire engines; assess fires and make response plans; rescue people from dangerous situations; respond to civil emergencies; assist other emergency workers; educate the public about fire safety; maintain fire fighting equipment and vehicles
Lexical hints (may be wrong, ignore if they are): 2332 Civil Engineering Professionals | 3126 Safety Inspectors | 2253 Public Relations Professionals

### T01049 — Fishery officer
Also called: Fisheries officer | fisheries observer | compliance officer | honorary fisheries officer | fisheries surveillance officer
Description: Fishery officers patrol recreational and commercial fishing sites to ensure that everyone is observing fisheries laws.
Work activities: make sure fishers follow catch limits; take legal action against lawbreakers; collect data on fish catches and condition; inspect fishing boats and shops; review and report fishing industry data; educate people on fishing laws; carry out investigations and monitor fishing activities; make sure businesses have fishing permits
Lexical hints (may be wrong, ignore if they are): 8112 Commercial Cleaners | 2712 Judicial and Other Legal Professionals | 8992 Deck and Fishing Hands

### T00726 — Fishing worker
Also called: Fishing hand | fishing crew member | deckhand | fisher | fisherman | fisherperson | skipper
Description: Fishing workers catch and process seafood like fish and shellfish.
Work activities: catch fish using nets and equipment; navigate fishing boats; position fishing equipment; clean fish; sort fish and seafood by type; package seafood for sale; maintain fishing gear and equipment; drive vehicles to fishing work sites
Lexical hints (may be wrong, ignore if they are): 8992 Deck and Fishing Hands | 4411 Defence Force Members - Other Ranks | 6211 Sales Assistants (General)

### T00855 — Fitter
Also called: Machine assembler | maintenance fitter | service technician fitter | mechanical fitter | fitter and turner
Description: Fitters build, modify and maintain engines, turbines and machines used in construction, mining and manufacturing, like power generators.
Work activities: build engines, turbines and machines; cut materials into required sizes; drill holes in parts and materials; set guides and supports for correct assembly; assemble engines, turbines and machines; assemble hydraulic and electromechanical systems; inspect installed parts; maintain machines and systems
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8322 Product Assemblers | 3125 Mechanical Engineering Draftspersons and Technicians

### T00887 — Fitter-welder
Also called: Pipe fitter-welder | fitter fabricator | welder fabricator
Description: Fitter-welders fit, assemble, weld and fabricate metal parts to make production machines and equipment.
Work activities: fit metal parts for machinery; weld metal parts together; align parts for correct fit; assemble metal parts into products; measure finished parts for accuracy; lead and feed materials into equipment; read plans to understand job requirements; follow safety rules
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 8994 Motor Vehicle Parts and Accessories Fitters | 1335 Production Managers

### T00977 — Flight attendant
Also called: Cabin crew member | air steward | air stewardess | air host | air hostess | airline steward
Description: Flight attendants provide services to passengers so they are safe and comfortable on flights. They may explain safety procedures, serve food and respond to emergency incidents.
Work activities: look after passengers during flights; greet passengers as they board; check passengers are seated safely; help passengers store cabin luggage; demonstrate aircraft emergency plans and safety features; prepare and check cabin, catering and drinks; serve and clear away food and drinks; check emergency and safety equipment before flights
Lexical hints (may be wrong, ignore if they are): 2311 Air Transport Professionals | 3611 Animal Attendants and Trainers | 4311 Bar Attendants and Baristas

### T00366 — Flight instructor
Also called: Flying instructor | pilot instructor | aeronautical instructor | aviation instructor | helicopter pilot instructor | flight simulator instructor
Description: Flying instructors teach people how to fly planes, helicopters and other aircraft.
Work activities: teach students how to fly different aircraft; prepare students for pilot licences; teach aviation rules and regulations; conduct pre-flight checks with students; demonstrate flying in different aircraft; debrief students after flights; maintain safety standards; teach navigation and weather reading
Lexical hints (may be wrong, ignore if they are): 4521 Fitness Instructors | 4523 Sports Coaches, Instructors and Officials | 3126 Safety Inspectors

### T00740 — Floor finisher
Also called: Floor polisher | floor restorer | floor sander | carpet vinyl fitter | carpet vinyl layer | timber floor sander | floor sander apprentice
Description: Floor finishers measure, prepare and apply protective or decorative coats of finish to floors and may repair floor coverings.
Work activities: measure, cut and apply floor coverings; sand, smooth and coat floor surfaces; prepare flooring surfaces for finishing; lift floor coverings; inspect floors for condition and repairs; measure and prepare areas to be covered; mark gridlines on sports floor courts; apply sealants or coatings to timber floors
Lexical hints (may be wrong, ignore if they are): 3321 Floor Finishers | 8394 Timber and Wood Process Workers | 3232 Metal Fitters and Machinists

### T00739 — Flooring installer
Also called: Timber flooring installer | resilient flooring installer | floor layer | vinyl layer | carpet and vinyl layer | floor specialist | lino layer
Description: Flooring installers lay and repair flooring like timber, linoleum, vinyl, resin and other manufactured materials.
Work activities: measure, cut and install flooring; uplift floor coverings; sand, smooth and coat floor surfaces; set out gridlines for floor markings; cut and measure flooring material for installation; apply levelling compounds; install moisture control systems; inspect work sites for any repairs
Lexical hints (may be wrong, ignore if they are): 3321 Floor Finishers | 8394 Timber and Wood Process Workers | 8214 Insulation and Home Improvement Installers

### T00390 — Florist
Also called: Floral designer | flower arranger
Description: Florists cut and arrange flowers and other plants for customers and clients. They may also grow and order flowers and run their own business.
Work activities: display and sell flowers; make flower arrangements and bouquets; buy flowers from suppliers and growers; communicate with customers about needs; design and display flowers in a shop; provide flower arrangements for events; develop decorative concepts; arrange flower deliveries
Lexical hints (may be wrong, ignore if they are): 2323 Fashion, Industrial and Jewellery Designers | 2324 Graphic and Web Designers, and Illustrators | 7321 Delivery Drivers

### T00583 — Food preparation worker
Also called: Cafe worker | deli assistant | kitchen hand | hospitality worker | sandwich maker | catering assistant | kitchen assistant
Description: Food preparation workers prepare food and beverages at restaurants, cafes and other hospitality places. They may make sandwiches and salads, and do baking and cooking.
Work activities: wash, peel and cut fruit and vegetables; help chefs with tasks; cook basic food; arrange food for serving; clean and sanitise food preparation areas; follow food safety standards and regulations; restock food and supplies in kitchens; remove rubbish from food preparation areas
Lexical hints (may be wrong, ignore if they are): 4312 Cafe Workers | 4319 Other Hospitality Workers | 8512 Food Trades Assistants

### T00865 — Food processing worker
Also called: Food production worker | food and beverage factory worker | food process worker | food manufacturing worker | food process operator | process and packing...
Description: Food processing workers operate machines that roast, bake, bottle or dry food and beverage products.
Work activities: operate food processing machines safely; package food; inspect food products for quality; monitor machine gauges; adjust temperatures for cooking and cooling; operate pumps to move liquids; record production information; report equipment faults and maintenance
Lexical hints (may be wrong, ignore if they are): 8399 Other Factory Process Workers | 1335 Production Managers | 8311 Food and Drink Factory Workers

### T00265 — Food science technician
Also called: Laboratory technician | dairy laboratory technician | food safety quality technician | laboratory grading technician
Description: Food science technicians help food scientists and technologists research and test food and drink products. They do quality checks and make sure products meet standards.
Work activities: measure and analyse chemical substances; prepare biological samples for analysis; evaluate quality of materials and products; study chemicals found in food; check quality of food products; research methods to improve food products; maintain and clean tools and equipment; train people in technical methods
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 8512 Food Trades Assistants | 3112 Medical Technicians

### T00216 — Food scientist and technologist
Also called: Food scientist | food engineer | packaging technologist | food product development technologist | food technology adviser | food quality consultant | food...
Description: Food scientists and technologists research new food sources and nutritional content, and develop ways to process safe and healthy food. They may create new foods and ways to preserve products.
Work activities: make sure products meet quality standards; develop and improve new foods and drinks; test and refine food and drink samples; analyse food for nutritional content; choose ingredients for recipes; improve how food and drinks are made; develop and improve food packaging
Lexical hints (may be wrong, ignore if they are): 8393 Product Quality Controllers | 8512 Food Trades Assistants | 2343 Environmental Scientists

### T00576 — Food service worker supervisor
Also called: Head waiter | restaurant supervisor | host | catering supervisor
Description: Food service worker supervisors manage staff who prepare and serve food.
Work activities: manage kitchen workers; manage food service operations; train food service staff; balance daily payments; process customer payments; explain menus to customers; clean food preparation areas and equipment; prepare food and drink when needed
Lexical hints (may be wrong, ignore if they are): 4315 Waiters | 8512 Food Trades Assistants | 6215 Retail Supervisors

### T01050 — Foreign policy officer
Also called: Diplomat | ambassador | consul
Description: Foreign policy officers represent New Zealand’s interests overseas and advise the Government on foreign affairs and trade issues.
Work activities: develop foreign policies; promote New Zealand overseas; report on government decisions and money matters; propose solutions to international issues; work with local officials overseas; enable selling of New Zealand goods; give advice about environmental policies; write reports about international trade
Lexical hints (may be wrong, ignore if they are): 1324 Policy and Planning Managers | 2244 Intelligence and Policy Analysts | 3999 Other Miscellaneous Technicians and Trades Workers

### T01068 — Forensic scientist
Also called: DNA analyst | toxicologist | crime scene examiner | firearms examiner | illicit drug analyst
Description: Forensic scientists use their scientific knowledge and skills to investigate crimes and help the police find or exclude suspects.
Work activities: analyse hair, blood and other body fluids; examine objects like glass, bullets and tools; test body tissues for poisons; identify drugs in body fluids or crime scenes; visit crime scenes to collect evidence; write reports on findings; present evidence in court; take notes and draw crime scene maps
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2346 Medical Laboratory Scientists | 2322 Surveyors and Spatial Scientists

### T00275 — Forensic specialist
Also called: Criminologist | fingerprint officer | handwriting expert | electronic crime analyst | document examiner | forensic toxicologist | forensic technician
Description: Forensic specialists identify, collect, test and analyse physical and digital evidence in criminal investigations. They may testify in court as expert witnesses.
Work activities: identify and document physical and digital evidence; use and maintain lab and field equipment; use cameras and video tools; analyse evidence to solve crimes; explain evidence in court; work on research with scientists; record and interpret research data; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 3423 Electronics Trades Workers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00274 — Forest and conservation technician
Also called: Forest products development technician | forestry science technician | forest technical officer | forest technician | biodiversity and conservation technician...
Description: Forest and conservation technicians help scientists to manage, improve and protect forests and wildlife habitats. They collect and analyse samples and data.
Work activities: help scientists protect forests and wildlife habitats; check the condition of forests and natural environments; manage agricultural and forestry operations; record research data; survey and cultivate land; give advice on forest emergencies; develop information databases; supervise and train other workers
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 8413 Forestry and Logging Workers | 3112 Medical Technicians

### T00554 — Forest fire inspector and prevention specialist
Also called: Forest fire protection specialist | wildfire specialist | specialist adviser wildfire | forest and rural fire management advisor
Description: Forest fire inspectors and prevention specialists enforce fire regulations, inspect forests for fire hazards and recommend prevention measures.
Work activities: enforce fire regulations; inspect forests for fire hazards; recommend fire prevention measures; educate people about fire safety; coordinate wildfire responses; assess fire behaviour and characteristics; plan controlled burns; train people to fight wildfires
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers | 2247 Management and Organisation Analysts

### T00229 — Forest manager
Also called: Forester | forestry operations supervisor | technical forester | forest planner | silviculturist
Description: Forest managers plan, maintain and protect forests and forest resources for public and commercial use. They oversee tree planting projects, conserving wildlife habitats and timber harvesting.
Work activities: maintain forests; inspect environments; measure trees, soil and water; manage forestry work; create plans to manage resources; lead projects and programmes; make sure environmental law is followed; plan environmental research
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 8413 Forestry and Logging Workers

### T00727 — Forestry and logging worker
Also called: Tree faller | cross cutter | log maker | log scaler | forest mensuration worker | forestry harvesting worker | forestry silviculture worker
Description: Forestry and logging workers plant, maintain, measure, cut and clear trees from forests.
Work activities: cut down, plant, prune and thin forest trees; prepare and care for forestry land; fertilise land and spray for weeds; measure and track tree growth; gather data about tree crops; choose trees to cut down; check log quality and cut to size; cut, measure and grade logs
Lexical hints (may be wrong, ignore if they are): 8413 Forestry and Logging Workers | 7211 Agricultural, Forestry and Horticultural Plant Operators | 3512 Butchers and Smallgoods Makers

### T00729 — Forestry equipment operator
Also called: Machine operator | log loader operator | skidder operator | harvester operator | loader operator | processor operator
Description: Forestry equipment operators drive, operate and maintain machines used for harvesting trees, processing logs, loading vehicles, forest clearing and road construction.
Work activities: operate forestry machinery and equipment; cut trees and logs; load logs onto trucks; clear trees and vegetation from work areas; inspect forestry equipment; maintain forestry machinery and equipment; communicate with forestry workers; drive forestry vehicles around work sites
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8413 Forestry and Logging Workers | 7211 Agricultural, Forestry and Horticultural Plant Operators

### T00870 — Forge operator
Also called: Blacksmith | farrier | spring maker | spring and wire maker | plastics worker | forging press operator | hammer operator
Description: Forge operators use forging and plastic-forming machines to shape or form metal or plastic parts and products.
Work activities: use machines to forge metal and plastic; use forming and cutting equipment; mount tools and attachments on equipment; run test cycles before production; trim excess material from forged parts; measure finished parts; monitor machines for problems; communicate with other workers
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 3512 Butchers and Smallgoods Makers

### T01011 — Forklift operator
Also called: Forklift driver
Description: Forklift operators use forklifts or industrial trucks to move heavy materials around warehouses, factories, construction sites and similar locations.
Work activities: drive and operate forklifts; lift and move items using forklifts; follow health and safety rules; maintain and service forklifts; keep cargo areas clean and tidy; manage load weights; keep track of goods movements; report stock and safety issues
Lexical hints (may be wrong, ignore if they are): 7213 Forklift Drivers | 7119 Other Machine Operators | 7331 Truck Drivers

### T00117 — Fraud investigator
Also called: Fraud examiner | fraud analyst | internal fraud coordinator | investigator | senior serious fraud investigator | team leader revenue fraud
Description: Fraud investigators check claims of fraud. They collect evidence, take statements, make reports and direct fraud detection and prevention planning.
Work activities: investigate reports of fraud and scams; collect evidence of fraud; check financial records for unusual activity; work with police and other agencies; interview people to get information; write reports on investigation findings; give fraud prevention advice; track new types of fraud and scams
Lexical hints (may be wrong, ignore if they are): 2244 Intelligence and Policy Analysts | 2247 Management and Organisation Analysts | 2611 ICT Business and Systems Analysts
