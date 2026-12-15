# Crosswalk batch 9 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_09.json`. No prose around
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

### T00803 — Electric motor technician
Also called: Electric motor service technician | armature winder | electric motor rewinder | dynamo fitter | electric motor fitter
Description: Electric motor technicians install, service and repair electrical motors, wiring and switches in equipment like electric golf carts or power tools.
Work activities: install electrical motors and parts in equipment; inspect electrical motors for damage; repair electrical motors and equipment; test motors to make sure they work; adjust motors to improve performance; use hoists to lift heavy motors; communicate with workers during repairs; record repairs and maintenance work
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 3112 Medical Technicians | 4518 Other Personal Service Workers

### T00853 — Electrical and electromechanical assembler
Also called: Electronics assembler | electric and electronic equipment assembler | electric equipment assembler | electrical goods assembler
Description: Electrical and electromechanical assemblers put together or modify and repair electric or electronic equipment or devices.
Work activities: assemble electrical and electronic equipment; align parts for correct assembly; solder wires and small components; test equipment to make sure it works; repair faulty parts and assemblies; weld parts together; review assembly drawings; label products with identifying information
Lexical hints (may be wrong, ignore if they are): 8322 Product Assemblers | 2333 Electrical Engineers | 3423 Electronics Trades Workers

### T00197 — Electrical and electronic draughter
Also called: Electrical draughtsperson | electrical draftsperson | electronics draughtsperson | electronics draftsperson | CAD technician | CAD technical officer
Description: Electrical and electronic draughters create technical drawings of the wiring and circuit board systems used to build, install or repair electrical systems or electronic devices and equipment.
Work activities: create drawings of wiring and circuit board systems; use computers to create technical drawings; document details of electrical designs; make sure drawings are accurate; fix problems in electrical drawings and designs; review briefs to plan design work; work with staff to develop designs
Lexical hints (may be wrong, ignore if they are): 3123 Electrical Engineering Draftspersons and Technicians | 2333 Electrical Engineers | 3423 Electronics Trades Workers

### T00202 — Electrical and electronic engineering technician
Also called: Electrical engineering technical officer | electrical instrument technician | metering technician | power systems technician | process control technician |...
Description: Electrical and electronic engineering technicians design, interpret and develop circuitry, controls and machinery.
Work activities: develop circuitry, controls and machinery; install equipment and systems; assemble parts and equipment; test systems and equipment; maintain systems and equipment; check designs for accuracy; analyse test results; read technical documents to plan work
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 3123 Electrical Engineering Draftspersons and Technicians | 1332 Engineering Managers

### T00169 — Electrical engineer
Also called: Instrumentation engineer | power systems engineer | control systems engineer | reliability engineer
Description: Electrical engineers design, build, install and maintain electrical equipment and systems.
Work activities: design electrical equipment, facilities and systems; test, fix and upgrade existing electrical systems; draw technical plans; use software to create models; oversee construction of facilities; develop health and safety procedures; inspect sites and facilities; write technical reports
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 3422 Electrical Distribution Trades Workers | 3123 Electrical Engineering Draftspersons and Technicians

### T00768 — Electrical trade assistant
Also called: Electrical worker | electrical assistant
Description: Electrical trade assistants do basic electrical work to help electricians and other technicians.
Work activities: help install electrical wiring and equipment; inspect electrical systems for problems; repair basic electrical faults; test electrical equipment to ensure safety; thread cables through pipes and walls; measure materials for electrical installations; drill holes for electrical wiring; cut metal parts for installations
Lexical hints (may be wrong, ignore if they are): 3999 Other Miscellaneous Technicians and Trades Workers | 3422 Electrical Distribution Trades Workers | 2333 Electrical Engineers

### T00750 — Electrician
Also called: Electrical contractor | electrical worker | electrical fitter | sparky
Description: Electricians test, install, maintain and repair electrical systems and equipment.
Work activities: repair and install electrical wiring and equipment; read electrical diagrams and plans; check for mistakes in diagrams; safety-test completed work; keep records of issues and work; prepare job quotes; follow safety regulations; check systems for faults
Lexical hints (may be wrong, ignore if they are): 3411 Electricians | 2333 Electrical Engineers | 3211 Automotive Electricians

### T00203 — Electromechanical and mechatronics technician
Also called: Electromechanical technician | mechatronics technician | industrial radiographer | electrical and instrumentation technician
Description: Electromechanical and mechatronics technicians test, operate and maintain robotic or electromechanical equipment and systems.
Work activities: test robotic and electromechanical equipment; design machines and equipment; programme robotic equipment; assemble parts; install electrical and electronic systems; adjust equipment for accuracy; maintain equipment and systems; record test results
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 3112 Medical Technicians | 3123 Electrical Engineering Draftspersons and Technicians

### T00170 — Electronics engineer
Also called: Automation engineer | robotics engineer | electronic hardware engineer | radio frequency engineer
Description: Electronics engineers design and develop electronic equipment and systems like radios and televisions, and navigation and telecommunication systems.
Work activities: design electronic equipment, instruments and systems; improve existing electronic systems; create technical drawings of electronics; test and fix electronic equipment; develop project budgets and requirements; write technical documents; develop operational procedures; write technical and operational reports
Lexical hints (may be wrong, ignore if they are): 3423 Electronics Trades Workers | 2333 Electrical Engineers | 2632 ICT Support and Test Engineers

### T00890 — Electroplater
Also called: Plating machine operator
Description: Electroplaters use chemical plating and coating processes to protect or decorate materials and products with metal finishes.
Work activities: coat metal surfaces using electroplating; immerse parts in cleaning and plating solutions; adjust electrical flow; operate plating and coating equipment; remove plated items from equipment; inspect plated surfaces for quality; trim excess material from finished parts; grind surfaces to improve finish
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7113 Paper and Wood Processing Machine Operators

### T00618 — Embalmer
Also called: Funeral director | undertaker
Description: Embalmers prepare bodies for burial according to family wishes and legal requirements.
Work activities: embalm and preserve the deceased; prepare the deceased for viewing; apply makeup and grooming products; handle caskets with care and respect; assist with funeral home services; clean equipment and work areas; keep preparation rooms clean and safe; collect information for funeral records
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 2123 Film, Television, Radio and Stage Directors | 5412 Information Officers

### T00693 — Emergency dispatcher
Also called: Emergency medical dispatcher | fire and emergency dispatcher | police dispatcher | emergency call handler
Description: Emergency dispatchers answer calls from the public and send out emergency services like police, firefighters and paramedics.
Work activities: answer emergency calls from the public; organise police, fire or ambulance help; give basic emergency instructions to callers; communicate with emergency workers and teams; gather important information from callers; enter emergency details into computer systems; relay information between emergency services; keep records of emergency calls
Lexical hints (may be wrong, ignore if they are): 4413 Police | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00056 — Emergency management adviser
Also called: Emergency management officer | emergency management advisor | emergency response trainer | civil defence adviser | earthquake response | national emergency...
Description: Emergency management advisers prepare plans and training programmes for responding to natural disasters like earthquakes, and emergencies such as hazardous spills.
Work activities: plan for and respond to emergencies; prepare communities for disasters; create emergency response plans; train people to deal with emergencies; give advice on staying safe; set up and run emergency centres; research dangers to communities; test emergency plans with exercises
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2332 Civil Engineering Professionals

### T00504 — Emergency medical technician (EMT)
Also called: Paramedical aide | patient transport officer | event medic | ambulance officer | emergency medical assistant
Description: Emergency medical technicians (EMTs) respond to medical emergencies and provide care and transport for sick or injured people.
Work activities: respond to medical emergencies; give immediate care to patients; transport patients to and from hospital; administer first aid; perform CPR and other life support techniques; work with other medical and emergency professionals; support patients during emergencies; maintain medical equipment and supplies
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2311 Air Transport Professionals | 2539 Other Medical Practitioners

### T00467 — Emergency medicine specialist
Also called: Emergency medicine doctor | ED doctor | emergency medicine physician | emergency medicine consultant | emergency medicine resident | emergency medicine...
Description: Emergency medicine specialists diagnose and treat critical illnesses and injuries in hospital emergency departments and medical clinics.
Work activities: diagnose medical conditions; make treatment plans; attend emergencies in hospital; perform emergency procedures; order and review medical tests; prescribe medication; work with other medical professionals; communicate with caregivers and whānau
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 2531 General Practitioners and Resident Medical Officers | 3112 Medical Technicians

### T00083 — Employment relations adviser
Also called: Human resources adviser | workplace relations adviser | employment relations adviser | employee relations adviser | labour relations adviser | union official |...
Description: Employment relations advisers give advice about issues between employers and employees. They may negotiate contract agreements, attend grievance hearings and handle employee complaints.
Work activities: give advice about workplace issues and disputes; help solve problems between workers and bosses; negotiate and write work agreements; arrange and lead workplace meetings; check businesses follow employment laws; collect and review evidence for disputes; train workers on workplace rights and rules; advise managers on work laws and policies
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 1323 Human Resource Managers | 5994 Human Resource Clerks

### T00546 — Endoscopy technician
Description: Endoscopy technicians support physicians and nurses by preparing, cleaning and maintaining the equipment used during endoscopy procedures.
Work activities: prepare equipment used in endoscopies; maintain medical equipment and instruments; clean and sterilise medical equipment; prepare patients for endoscopies; assist doctors and nurses during endoscopies; explain medical procedures to patients; maintain accurate records of procedures; operate medical equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00774 — Energy auditor
Also called: Carbon auditor | energy efficiency consultant | energy manager | energy analyst
Description: Energy auditors inspect homes, buildings and systems to evaluate how much energy they are using, and recommend ways to make them more efficient.
Work activities: inspect homes and buildings for energy usage; analyse energy use and power costs; suggest ways to save energy; check equipment meets energy standards; calculate energy savings from improvements; research environmentally friendly energy solutions; test building materials and insulation; assess costs of energy-saving projects
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00188 — Energy engineer
Also called: Industrial energy engineer | energy systems engineer | electrical engineer | energy and carbon auditor | renewable energy engineer | innovation engineer
Description: Energy engineers design and develop systems that convert and distribute energy. They make sure energy is used and stored efficiently by organisations.
Work activities: design energy systems; create computer models to test energy designs; inspect equipment and systems; analyse energy usage data; monitor energy use; research ways to save energy; review plans for environmental impacts; guide others on sustainable energy
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers | 3422 Electrical Distribution Trades Workers

### T00021 — Energy production manager
Also called: Geothermal production manager | hydroelectric production manager | wind energy operations manager | biofuel production manager | renewable energy production...
Description: Energy production managers oversee power generation facilities and energy production operations. They may manage staff, processes, equipment and policies.
Work activities: oversee energy production plants and services; apply rules and regulations; direct maintenance and repair work; manage workers and production teams; make sure health and safety rules are met; make sure energy work follows standards; manage energy production activities; report on compliance matters
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1335 Production Managers | 1399 Other Specialist Managers

### T01090 — Engineering manager
Also called: Manufacturing engineering manager | engineering project manager | maintenance engineering manager | engineering technical manager | project engineer
Description: Engineering managers oversee the design and construction of engineering projects. They manage staff and resources, research and development, and the delivery of projects.
Work activities: manage engineering projects; enforce engineering standards; coordinate with clients about project requirements; collaborate with project teams; develop and design engineering processes; allocate resources for engineering projects; manage budgets
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1332 Engineering Managers | 1399 Other Specialist Managers

### T00881 — Engineering patternmaker
Also called: Metal profile cutter
Description: Engineering patternmakers create models or templates for metal or plastic foundry patterns and moulds used for making castings and products.
Work activities: create patterns for casting metal parts; cut materials to create shapes; shape materials; smooth surfaces and edges; place materials into moulds; remove materials from moulds; operate heating equipment; lift materials using cranes and hoists
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 7123 Engineering Production Workers

### T00958 — Engraver
Also called: Jewellery engraver | glass engraver | metal engraver
Description: Engravers inscribe text and designs on jewellery, metal, glass, wood, plastic and other surfaces.
Work activities: inscribe text and designs on surfaces; cut materials into required shapes; polish finished pieces; apply protective and decorative finishes; inspect finished pieces for quality; design templates and patterns; review instructions and drawings; mix solutions for cleaning and finishing products
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 2323 Fashion, Industrial and Jewellery Designers | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators

### T00512 — Enrolled nurse
Also called: NZDF medical assistant
Description: Enrolled nurses care for patients in hospitals, nursing homes and other health centres. They work under the supervision of a registered nurse.
Work activities: assist registered nurses to give treatment; give patients medication; apply bandages, dressings and splints; help patients with hygiene and daily living; teach patients, caregivers and whānau to manage illnesses; maintain a clean work place; give physical and emotional support to patients; educate the public on health topics
Lexical hints (may be wrong, ignore if they are): 2543 Nurse Managers | 3112 Medical Technicians | 4114 Enrolled and Mothercraft Nurses

### T00047 — Entertainment and recreation manager
Also called: Entertainment manager | entertainment centre manager | sports centre manager | amusement park manager | cruise ship manager | recreation manager | club manager
Description: Entertainment and recreation managers plan entertainment and recreational activities for facilities like cinemas, cruise ships and amusement parks.
Work activities: plan activities and events; plan and organise staff timetables and shifts; make sure safety rules are followed; create and update business plans; work with staff to run events well; make sure customers understand the services; check and clean equipment and spaces; consult with other managers and staff
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T01121 — Environmental adviser
Also called: Environmental consultant | environmental officer | environmental specialist | environmental planner
Description: Environmental advisers help organisations reduce their environmental impact and follow regulations and laws. They advise people on environmental issues so they can make informed decisions that protect natural resources.
Work activities: advise on environmental issues and practices; ensure environmental regulations and laws are followed; monitor environmental risks and impacts; develop environmental management plans; collect information through audits and inspections; write reports on environmental risks and solutions; review technical reports; provide environmental training to staff
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2513 Occupational and Environmental Health Professionals | 2491 Education Advisers and Reviewers

### T01043 — Environmental and public health officer
Also called: Health protection officer | public health officer | food safety and public health officer
Description: Environmental and public health officers investigate, monitor and advise on food and alcohol safety, disease prevention, disease outbreaks and environmental hazards.
Work activities: investigate disease outbreaks and prevent spread; check food safety in businesses and schools; identify health risks and recommend solutions; make sure buildings meet health standards; assess and manage land pollution; collect samples to test for pollution; issue legal notices and give court evidence; help create health policies
Lexical hints (may be wrong, ignore if they are): 2513 Occupational and Environmental Health Professionals | 2343 Environmental Scientists | 2253 Public Relations Professionals

### T00075 — Environmental compliance officer
Also called: Conservation officer | environmental regulatory advisor | environmental protection officer | resource management officer | farm sustainability services...
Description: Environmental compliance officers check job sites and pollution sources to make sure organisations and projects follow environmental regulations and laws.
Work activities: enforce environmental laws; respond to noise and animal control complaints; issue trespass notices; advise people about sustainability and environmental issues; respond to environmental crises; develop environmental policies and plans; investigate and report on environmental legal matters; find and record evidence for court cases
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 5995 Inspectors and Regulatory Officers | 2231 Human Resource Professionals

### T00247 — Environmental economist
Also called: Natural resource economist | land economist | climate change economist | environmental and climate change economist
Description: Environmental economists study the economic impacts of environmental protection and the use of natural resources.
Work activities: study the economy and environmental protection; predict economic, political and social trends; research environmental impacts of activities and policies; check regulations and policy; collect environmental data and samples; develop sustainability plans and projects; promote environmental sustainability and conservation; create models of environmental conditions
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2231 Human Resource Professionals | 1323 Human Resource Managers

### T00172 — Environmental engineer
Also called: Natural resources engineer | environment project engineer | environmental remediation engineer | conservation engineer | rivers engineer | civil and...
Description: Environmental engineers research, assess and manage the impact of human activity on the environment. They develop ways to dispose of waste and environmental hazards and to decrease pollution.
Work activities: design environmental control systems; investigate environmental impacts of projects; measure air, water and soil pollution; analyse environmental data; give sustainability advice and recommendations; inspect sites and facilities; prepare environmental reports; maintain operational records
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2231 Human Resource Professionals | 2333 Electrical Engineers
