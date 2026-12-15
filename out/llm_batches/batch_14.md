# Crosswalk batch 14 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_14.json`. No prose around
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

### T00593 — Housekeeping supervisor
Also called: Head housekeeper | housekeeping manager | executive housekeeper | housekeeping team leader | accommodation supervisor | cleaning supervisor
Description: Housekeeping supervisors manage or supervise cleaning staff in places like hotels, hospitals, schools and offices.
Work activities: inspect rooms to ensure standards are met; manage and guide housekeeping teams; assign work schedules and tasks to staff; train staff in cleaning and safety procedures; investigate and resolve staff and customer issues; ensure health and safety standards are met; restock and order cleaning supplies; ensure maintenance and repairs are done
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 8114 Housekeepers

### T00176 — Human factors specialist
Also called: Ergonomist | human factors adviser
Description: Human factors specialists study human behaviour and performance in order to design facilities, equipment and environments that enhance people's wellbeing.
Work activities: design environments that improve people’s wellbeing; study how people interact with systems; design, develop and test ergonomic equipment; inspect sites and facilities; make systems, equipment and places user friendly; develop research and testing methods; collect and analyse data; give health and safety advice
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 1323 Human Resource Managers | 5994 Human Resource Clerks

### T00686 — Human resources assistant
Also called: Human resources adviser | human resources administrator | human resources coordinator | people and culture adviser
Description: Human resources assistants manage staff records in an organisation and help recruit new employees. They may check references and previous employment and work with job applicants.
Work activities: help hire new employees; manage staff records; explain workplace rules and policies; collect information from job applicants; help employees with pay and benefits; search records for employee information; prepare staff identification and documents; assist with interviews
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 1323 Human Resource Managers | 5994 Human Resource Clerks

### T00029 — Human resources manager
Also called: Human resource manager | HR manager | recruitment manager | employee relations manager | performance and retention manager | people and capability manager |...
Description: Human resources managers oversee recruitment, performance, pay, wellbeing, training and development, employment relations and policies for the staff of an organisation.
Work activities: manage hiring and recruiting of staff; oversee staff performance and wellbeing; provide advice on employment laws; review and update human resources policies; advise managers on recruitment plans; discuss terms of employment with staff; manage and train staff; review and update job descriptions
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1323 Human Resource Managers | 1399 Other Specialist Managers

### T00081 — Human resources specialist
Also called: Human resources adviser | human resources consultant | human resources coordinator | human resources representative | recruitment consultant
Description: Human resources specialists recruit, screen and interview workers. They may manage employee relations, rights and training.
Work activities: interview, check backgrounds and hire job applicants; manage staff relations and rights; explain workplace regulations, policies and procedures; oversee staff hiring and recruitment tasks; manage pay and benefits for workers; make sure companies follow employment laws; keep records and data of workers; make sure hiring processes follow rules
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 1323 Human Resource Managers | 5994 Human Resource Clerks

### T00922 — Hydroelectric plant technician
Also called: Hydro technician | hydro power technician
Description: Hydroelectric plant technicians monitor and control hydropower generation plants and machinery like turbines, pumps, valves and controls.
Work activities: control hydropower plant systems and machinery; operate turbines and energy production equipment; monitor equipment to ensure safe operation; operate pumps to control water flow; inspect hydropower equipment; maintain equipment; fix problems with machines and systems; record power production information
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00270 — Hydrologic technician
Also called: Hydrology technician | hydrological technical officer | environmental monitoring officer | science technician
Description: Hydrologic technicians help hydrologists research, design and develop water resources and distribution systems. They collect and analyse samples and data, and maintain and operate equipment.
Work activities: help hydrologists with research; collect and analyse environmental samples and data; analyse costs and benefits of water projects; use research to solve water problems; give advice on protecting water and nature; give advice on water emergencies; share environmental information; clean and maintain equipment
Lexical hints (may be wrong, ignore if they are): 3114 Science Technicians | 2343 Environmental Scientists | 3112 Medical Technicians

### T00243 — Hydrologist
Also called: Environmental hydrologist | water resource scientist | hydraulic modeller | hydrogeologist | surface water scientist | oceanographer | flood risk scientist
Description: Hydrologists study water distribution and how the surrounding environment affects its quality and quantity. They may research, develop and maintain safe and sustainable water management strategies.
Work activities: study water distribution and management; measure water flow, rainfall and temperature; research water processes and features; record research data; plan environmental research; analyse environmental data; research impacts of conservation initiatives; supervise scientists and workers
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2231 Human Resource Professionals | 2513 Occupational and Environmental Health Professionals

### T01047 — Immigration adviser
Also called: Licensed immigration adviser | immigration consultant | migration agent | migration consultant
Description: Immigration advisers give advice to people wanting to live, work or study in New Zealand.
Work activities: give immigration advice to people; talk to people to gather information; explain visa and travel procedures; check passports and other documents; help people fill out forms; prepare legal papers and reports; build relationships with professionals
Lexical hints (may be wrong, ignore if they are): 4516 Tourism and Travel Advisers | 2491 Education Advisers and Reviewers | 2223 Financial Investment Advisers and Managers

### T01091 — Immigration officer
Also called: Immigration specialist | technical advisor
Description: Immigration officers control the entry of people from other countries into New Zealand. They assess visa applications from people who want to visit, study, work or live in New Zealand.
Work activities: answer immigration questions; review and approve residency applications; issue visas; interview applicants; investigate breaches of immigration law; explain immigration laws to migrants; explain decisions to applicants; manage workload for applications
Lexical hints (may be wrong, ignore if they are): 2254 Technical Sales Representatives | 2613 Software and Applications Programmers | 2242 Archivists, Curators and Records Managers

### T00388 — Industrial designer
Also called: Product designer | product design engineer | industrial design engineer | manufacturing designer | furniture designer | product developer
Description: Industrial designers research and develop concepts and designs for manufactured products like vehicles, furniture and appliances.
Work activities: design manufactured products; develop design concepts; create technical drawings; work with others to develop designs; present work to clients; estimate project costs; oversee construction and installation activities; make models
Lexical hints (may be wrong, ignore if they are): 2323 Fashion, Industrial and Jewellery Designers | 8322 Product Assemblers | 2335 Industrial, Mechanical and Production Engineers

### T00805 — Industrial electrician
Also called: Industrial electrical technician | industrial maintenance electrician | plant maintenance electrician | automation electrician
Description: Industrial electricians install, test and repair electrical equipment like industrial controls and manufacturing machinery.
Work activities: install industrial electrical equipment; test electrical systems to ensure safety; repair industrial electrical equipment and systems; adjust equipment to improve performance; maintain electrical tools and machinery; climb structures using ladders and rigging; enter system information into computers; explain equipment and machinery use to workers
Lexical hints (may be wrong, ignore if they are): 3411 Electricians | 2333 Electrical Engineers | 3211 Automotive Electricians

### T00175 — Industrial engineer
Also called: Industrial systems engineer | operations engineer | production engineer | continuous improvement engineer | process engineer | efficiency engineer | facilities...
Description: Industrial engineers design, develop and review the use of staff, facilities, equipment and materials to manage industrial production processes. They may recommend improvements to operations.
Work activities: improve efficiency of production systems; design industrial production facilities and equipment; create graphics and models; prepare budgets; develop new processes; analyse data to find problems; communicate technical information to others; discuss plans and designs with clients
Lexical hints (may be wrong, ignore if they are): 2335 Industrial, Mechanical and Production Engineers | 1335 Production Managers | 7123 Engineering Production Workers

### T00825 — Industrial measurement and control technician
Also called: Valve technician | control valve technician | control systems technician | IMC technician
Description: Industrial measurement and control technicians install, test, and repair mechanical regulating and controlling devices like electric meters, gas regulators, thermostats and safety valves.
Work activities: install regulation and control devices; repair regulation and control devices; inspect electrical systems for faults; adjust equipment for accurate readings; test equipment to check it's working; control power connections during maintenance; enter system information into computers; communicate with workers
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00018 — Industrial production manager
Also called: Production planner | technical manager | quality manager | factory manager | production operations manager | plant manager
Description: Industrial production managers plan and direct work activities and resources to make products that meet budget, quality and supply demands.
Work activities: manage production processes; set production goals, timetables and budgets; plan and direct production to meet goals; make sure products meet quality standards; monitor factory safety standards; order materials and equipment; manage equipment repairs and upgrades; develop new products and processes
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1335 Production Managers | 1399 Other Specialist Managers

### T00950 — Industrial spraypainter and automotive refinisher
Also called: Industrial spray painter | car painter | automotive spray painter | car spray painter apprentice | vehicle painter | auto refinisher | vehicle refinisher
Description: Industrial spraypainters and automotive refinishers prepare and paint surfaces using painting machines and equipment. They may powder coat or resurface industrial parts and machinery.
Work activities: prepare surfaces for painting and refinishing; operate spray painting and coating equipment; adjust spray controls for even coverage; connect paint and air supply lines; load paint into equipment; mount spray tools and attachments; feed parts through painting equipment; remove painted parts from equipment
Lexical hints (may be wrong, ignore if they are): 3243 Vehicle Painters | 3211 Automotive Electricians | 8111 Car Detailers

### T00120 — Information security analyst
Also called: Security consultant | cyber security analyst | security administrator | cyber security consultant | cyber security specialist | ICT risk specialist | database...
Description: Information security analysts maintain the security of an organisation's computer networks and data. They check for security risks and issues and protect digital information and systems.
Work activities: protect computer systems from cyber attacks; check computer networks for security risks; set up safety measures to stop hacking; monitor systems for suspicious activity; fix security issues and weaknesses; follow data protection rules and laws; teach staff how to keep data safe; research new threats and security updates
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2621 Database and Systems Administrators, and ICT Security Specialists | 2249 Other Information and Organisation Professionals

### T00141 — Information security engineer
Also called: IT and security engineer | security engineer | infrastructure security engineer | cyber security engineer | solutions engineer
Description: Information security engineers plan, build and manage security technology to protect data and devices.
Work activities: plan and build security technology; analyse system, network and data security; find and fix computer security issues; write security policies; monitor networks for cyber attacks; run cyber security training sessions; write technical reports; research new technology
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2249 Other Information and Organisation Professionals | 2333 Electrical Engineers

### T00144 — Information technology architect
Also called: Solution architect | infrastructure architect | software architect | applications architect | security architect | integration architect | systems architect
Description: Information technology architects design and set up computer network infrastructures.
Work activities: assess information technology needs; create information technology plans; design and set up computer systems; research new technology; write technical documents; develop training plans; analyse computer system security; test computer system performance
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2613 Software and Applications Programmers | 2321 Architects and Landscape Architects

### T00123 — Information technology helpdesk and support technician
Also called: Desktop support technician | information systems technician | computer systems technician | IT customer support officer | network support technician | IT...
Description: Information technology helpdesk and support technicians give technical support to computer users. They may set up computer equipment and resolve technology problems.
Work activities: fix computer and software problems; help people with computer issues; set up computers and other devices; check internet and network connections; update and install new software; reset passwords and unlock accounts; explain how to use software programs; test systems to find faults
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2631 Computer Network Professionals | 3131 ICT Support Technicians

### T00014 — Information technology manager
Also called: IT manager | technology manager | information systems manager | ICT manager | IT services manager | IT support manager
Description: Information technology managers oversee computer and information technology services for organisations and technical teams.
Work activities: oversee computer and IT services; review and suggest IT equipment and software; plan and purchase IT equipment and software; develop computer and IT systems; supervise installation and repair of IT systems; manage IT staff; prepare budgets and reports; manage technology projects and services
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5412 Information Officers

### T00145 — Information technology project manager
Also called: IT project manager | scrum master | technical project lead | senior manager IT projects | senior information technology project manager | information...
Description: Information technology project managers oversee an organisation's information technology (IT) projects. They manage technical staff, plan projects and ensure deadlines and budgets are met.
Work activities: oversee information technology projects; write project plans; prepare project budgets; manage staff; coordinate different teams; prepare project reports; research customer needs; troubleshoot information technology issues
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5412 Information Officers

### T00377 — Instructional coordinator
Also called: Instructional designer | learning designer | course designer | digital and instructional designer | content and instructional designer | learning and...
Description: Instructional coordinators oversee school curriculums and teaching guidelines. They may develop or design instructional material and may train teachers.
Work activities: develop instructional material; design courses and subject materials; advise on school curriculums and teaching guidelines; train and coach teachers; work with other professionals; modify teaching materials for student needs; work with experts to create teaching courses; maintain teaching and educational standards
Lexical hints (may be wrong, ignore if they are): 1344 Other Education Managers | 2233 Training and Development Professionals | 4221 Education Aides

### T00646 — Insurance adviser
Also called: Insurance agent | insurance broker
Description: Insurance advisers give advice about insurance and sell life, property, health, automotive and other types of insurance to clients.
Work activities: check clients' insurance needs and goals; suggest the right insurance for clients; explain insurance options, coverage and costs; calculate and negotiate insurance premiums; prepare sales and other contracts; assess condition of property and products; follow industry rules and laws; record client information and maintain data security
Lexical hints (may be wrong, ignore if they are): 2221 Financial Brokers | 2491 Education Advisers and Reviewers | 4516 Tourism and Travel Advisers

### T00709 — Insurance claims officer
Also called: Claims officer | claims assessor | claims handler | claims specialist
Description: Insurance claims officers decide whether or not an insurance company will pay out a claim.
Work activities: review insurance claims; check claim details for accuracy; gather information and supporting documents; calculate claim costs and payments; enter claim information into computer systems; prepare insurance forms and documents; discuss claims with customers; send claim information and updates
Lexical hints (may be wrong, ignore if they are): 8911 Freight and Furniture Handlers | 5523 Insurance, Money Market and Statistical Clerks | 5996 Insurance Investigators, Loss Adjusters and Risk Surveyors

### T00072 — Insurance loss adjuster and investigator
Also called: Insurance loss adjuster | insurance investigator | insurance assessor | accident claims assessor | accident claims officer | claims investigator | insurance...
Description: Insurance loss adjusters and investigators assess, review and calculate insurance claims.
Work activities: investigate and estimate insurance claims; assess damage to property, vehicles and equipment; estimate repair and replacement costs; agree claim agreements with claimants; decide cause of damage or loss; assess insurance policy coverage; approve payments for claims; write detailed claim reports
Lexical hints (may be wrong, ignore if they are): 5996 Insurance Investigators, Loss Adjusters and Risk Surveyors | 5523 Insurance, Money Market and Statistical Clerks | 3243 Vehicle Painters

### T00108 — Insurance underwriter
Also called: Insurance risk surveyor
Description: Insurance underwriters assess an insurance company's risk when insuring people and property.
Work activities: assess risks related to insurance; decide if people can get insurance; set prices for insurance policies; read and review insurance applications; follow insurance laws and standards; research risks using reports and data; work with brokers and agents on policies; update insurance rules and guidelines
Lexical hints (may be wrong, ignore if they are): 5996 Insurance Investigators, Loss Adjusters and Risk Surveyors | 2322 Surveyors and Spatial Scientists | 5523 Insurance, Money Market and Statistical Clerks

### T00559 — Intelligence officer
Also called: Intelligence analyst | intelligence specialist | intelligence operator | electronic warfare operator | information systems operator | communication systems...
Description: Intelligence officers collect and analyse information on people, places and events that may be a threat to businesses or national and international security.
Work activities: collect and analyse information; prepare and share intelligence reports; work on cases with police and lawyers; interview people to gather information; monitor phone calls; follow up on intelligence reports; manage informants and process their information; review and improve intelligence processes
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2244 Intelligence and Policy Analysts | 3423 Electronics Trades Workers

### T00392 — Interior designer
Also called: Interior stylist | commercial interior designer | residential interior designer | interior architect | design consultant | retail interior designer | kitchen...
Description: Interior designers work with clients to plan, design, decorate and furnish rooms and building interiors.
Work activities: plan interior layouts and designs; select fabrics, furniture and materials; oversee construction and installation; use software to create 3D models; create detailed technical drawings; design lighting layouts; visit sites and showrooms; discuss plans with clients
Lexical hints (may be wrong, ignore if they are): 1421 Retail Managers | 8112 Commercial Cleaners | 6215 Retail Supervisors

### T00469 — Internal medicine physician
Also called: Clinical pharmacologist | endocrinologist | gastroenterologist | geriatric specialist | haematologist | cancer specialist | medical oncologist
Description: Internal medicine physicians diagnose and provide nonsurgical treatment for diseases and injuries of internal organ systems.
Work activities: see patients for specialist appointments; assess and admit patients to hospital; order and interpret tests; make treatment plans; prescribe medication; perform medical procedures; work with other medical professionals; teach medical students
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 3112 Medical Technicians | 2539 Other Medical Practitioners
