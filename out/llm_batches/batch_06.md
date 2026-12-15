# Crosswalk batch 6 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_06.json`. No prose around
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

### T00413 — Communications professional
Also called: Press secretary | advertising specialist | communications advisor | public relations specialist | communications and marketing coordinator | media advisor
Description: Communications professionals plan and develop strategies that promote the public image of an organisation. They may write press releases, articles, and speeches and use social media and advertising.
Work activities: provide educational information to the public; respond to enquiries from media, community or public interest groups; develop promotional strategies or plans; coach others; write advertising or promotional material; collaborate with others in marketing activities; edit written materials; write informational material
Lexical hints (may be wrong, ignore if they are): 2251 Advertising and Marketing Professionals | 2253 Public Relations Professionals | 5212 Secretaries

### T00063 — Compliance manager
Also called: Quality and compliance manager | risk and compliance manager | senior compliance and assurance manager | regulatory and compliance manager | investigations and...
Description: Compliance managers plan and put in place ways to make sure that companies or organisations follow legal and ethical guidelines and standards.
Work activities: make sure businesses follow laws and rules; talk with government agencies; advise on legal requirements; explain company rules and processes; keep compliance documents up to date; check business activities meet rules and standards; train workers on laws and rules; hire and manage staff
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5995 Inspectors and Regulatory Officers

### T00074 — Compliance officer
Also called: Assessment and compliance officer | risk and compliance officer | compliance and privacy officer | compliance adviser | environmental compliance officer |...
Description: Compliance officers make sure organisations operate legally and ethically. They oversee compliance reporting, review policies and advise on possible risks and legal requirements.
Work activities: make sure businesses follow laws and rules; check licenses and permits are correct; identify compliance risks; oversee compliance reporting; oversee hiring and recruitment processes; check buildings, equipment and supplies meet rules; help others to understand laws and rules; report compliance risks and findings
Lexical hints (may be wrong, ignore if they are): 5212 Secretaries | 2343 Environmental Scientists | 2212 Auditors, Company Secretaries and Corporate Treasurers

### T00121 — Computer and information scientist
Also called: change control analyst | information analyst | information and research analyst | IT and business development analyst | information strategist | information...
Description: Computer and information scientists explore and create ways to improve computer systems. They solve complex computing problems and develop new hardware and software.
Work activities: create ways to improve computer systems; solve computing problems; analyse data to fix computer and business issues; design and build computer programs and hardware; check computer network activities; give tasks and schedules to team members; work with others to fix computer problems; study data to find patterns and trends
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2611 ICT Business and Systems Analysts | 2631 Computer Network Professionals

### T00168 — Computer engineer
Also called: Software engineer | ICT technician | test automation engineer | network engineer
Description: Computer engineers design, develop, test and programme computer equipment like servers and circuit boards.
Work activities: design electronic and computer equipment; develop computer systems; write computer programming code; build physical models; use software to create 3D models; test electrical, electronic and mechanical systems; make processes more efficient; create technical plans
Lexical hints (may be wrong, ignore if they are): 2632 ICT Support and Test Engineers | 2333 Electrical Engineers | 3131 ICT Support Technicians

### T00124 — Computer network architect
Also called: Network architect | computer network and systems engineer | enterprise architect | solution architect | computer systems engineer | network architecture...
Description: Computer network architects develop data communication networks for organisations like local area networks. They may recommend software and hardware and design security systems.
Work activities: design data communication systems; develop computer and information security policies; improve computer and data systems; fix computer network problems; monitor computer network performance; analyse data to find and solve problems; create disaster recovery plans; write network operation documents
Lexical hints (may be wrong, ignore if they are): 2631 Computer Network Professionals | 2321 Architects and Landscape Architects | 2333 Electrical Engineers

### T00122 — Computer network support specialist
Also called: Network analyst | network engineer | IT network administrator | network specialist | network administrator | network connections engineer | network support...
Description: Computer network support specialists check, test and maintain an organisation's digital network systems. They may help staff with internet access and make sure networks are secure.
Work activities: check, test and maintain digital network systems; fix computer network problems; set up security to protect computer systems; back up data to prevent information loss; analyse network safety and security risks; help people with computer network issues; install and set up computer programs; test computer systems
Lexical hints (may be wrong, ignore if they are): 2631 Computer Network Professionals | 4117 Welfare Support Workers | 2632 ICT Support and Test Engineers

### T00130 — Computer programmer
Also called: Programmer | network programmer | software engineer | ICT programmer | information systems programmer | IT engine programmer | analyst programmer
Description: Computer programmers develop and manage code and scripts that allow computer applications to run.
Work activities: write computer programming code; create and modify software programs; test software performance; learn different programming languages; fix computer software problems; develop operational documents; train others to use software; learn new tools and technology
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2613 Software and Applications Programmers | 2611 ICT Business and Systems Analysts

### T00118 — Computer systems analyst
Also called: Computer systems analyst | systems analyst | business systems analyst | computer analyst | software analyst | IT consultant | ICT consultant
Description: Computer systems analysts manage an organisation's computer systems and networks. They maintain and check systems, upgrade software and design solutions to solve issues and increase efficiency.
Work activities: study computer systems for improvements; create new technology and improve old systems; keep data safe from cyber threats; check if systems meet business needs; improve internet speed and computer networks; help businesses to use technology; fix errors in computer programs; study how people use computers
Lexical hints (may be wrong, ignore if they are): 2611 ICT Business and Systems Analysts | 2631 Computer Network Professionals | 1351 ICT Managers

### T00799 — Computer, ATM and office machine technician
Also called: ATM technician | electrical appliance technician | field service engineer | printer technician | computer engineering technician | office machinery mechanic |...
Description: Computer, ATM and office machine technicians install, maintain and repair electronic office machines and computer equipment like copiers, monitors, hard drives and printers.
Work activities: install electronic office machines and computer equipment; talk with customers about equipment problems; repair computers, ATMs and office machines; replace worn and damaged machine parts; find faults by taking equipment apart; adjust machines to improve performance; take apart and reassemble machines; travel to sites for repairs
Lexical hints (may be wrong, ignore if they are): 3923 Printers | 2333 Electrical Engineers | 2339 Other Engineering Professionals

### T00629 — Concierge
Also called: Visitor attendant | guest services agent | customer services agent
Description: Concierges provide services to guests at hotels, apartment buildings and retirement villages. They may arrange transport, business and housekeeping requests.
Work activities: welcome and assist guests; arrange services for guests; give directions to places and attractions; share information about local events; make bookings and reservations; sell products and services; help with luggage and belongings; deliver items to guests
Lexical hints (may be wrong, ignore if they are): 4518 Other Personal Service Workers | 4314 Hotel Service Managers | 1321 Corporate Services Managers

### T00742 — Concreter
Also called: Concrete worker | concrete finisher | concrete placer | concrete pump operator | concrete installer
Description: Concreters mix, spread and finish concrete for construction projects like buildings and footpaths.
Work activities: pour concrete into building areas; spread concrete evenly across surfaces; smooth and finish concrete surfaces; mix and apply cement; apply protective coatings to concrete; monitor concrete work for safety; direct workers during concrete jobs; inspect finished concrete
Lexical hints (may be wrong, ignore if they are): 8212 Concreters | 3321 Floor Finishers | 7119 Other Machine Operators

### T00226 — Conservation scientist
Also called: Ecologist | environmental scientist | conservation officer | environmental manager | soil conservator | organic conservation specialist
Description: Conservation scientists do research and develop and manage policies and plans for using land sustainably and protecting natural resources.
Work activities: research sustainability and natural resources policy; solve environmental problems; inspect natural environments; lead projects to protect land, water and wildlife; collect geographical and geological data; help people care for nature; work with other groups and organisations; make sure work meets standards
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 1112 General Managers | 1399 Other Specialist Managers

### T00744 — Construction labourer
Also called: Construction worker | construction site labourer | general labourer
Description: Construction labourers do physical work on building, road and civil construction projects. They may prepare and clean work sites and operate basic tools and equipment.
Work activities: help build structures; operate tools and machinery; install pipes, equipment and building parts; position materials and parts safely; maintain tools and machinery; clean tools, machinery and work areas; place cones and other safety barriers; communicate with other construction workers
Lexical hints (may be wrong, ignore if they are): 8999 Other Miscellaneous Labourers | 1331 Construction Managers | 8211 Building and Plumbing Labourers

### T00038 — Construction manager
Also called: Builder | building contractor | project builder | building site manager | construction site manager | construction site supervisor | construction project...
Description: Construction managers oversee the creation of residential and commercial buildings.
Work activities: manage construction sites; plan and check health and safety rules; assess materials and machinery needed; arrange budgets and manage costs; consult with clients and building professionals; hire and supervise workers and subcontractors; plan building schedules and organise supplies; make sure traffic and environmental rules are followed
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1331 Construction Managers | 1399 Other Specialist Managers

### T00764 — Construction steel worker
Also called: Structural steel installer | welder | fabricator
Description: Construction steel workers assemble and join iron or steel structural frameworks.
Work activities: install metal beams and structures; assemble metal beams and structures; weld and join metal parts together; cut steel parts for installation; check structures are straight and aligned; operate cranes and other lifting equipment; guide crane operators during lifting; load and unload steel materials
Lexical hints (may be wrong, ignore if they are): 8217 Structural Steel Construction Workers | 1331 Construction Managers | 3223 Structural Steel and Welding Trades Workers

### T00478 — Consultant physician
Also called: Medical officer | medical doctor | medical registrar | house doctor | medical specialist
Description: Consultant physicians are medical doctors who manage patient's care in hospitals and medical clinics. They may diagnose, treat or provide continuous care to patients in hospital.
Work activities: diagnose medical conditions; prescribe medication; perform medical interventions; treat chronic diseases and disorders; order and review medical tests; work with other medical professionals; teach medical students; communicate with caregivers and whānau
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T01108 — Content creator
Also called: Digital content creator | influencer | social media influencer | podcaster | streamer | YouTuber | TikTok creator
Description: Content creators produce and share imagery, audio and written content for online platforms.
Work activities: create content; share content; edit content; analyse content performance; plan the publishing of content; set up equipment; work with brands, agents and organisations; communicate with their audience
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 2249 Other Information and Organisation Professionals

### T00417 — Content writer
Also called: Copywriter | content creator | feature writer | content developer | content marketer | digital writer | content advisor
Description: Content writers develop and write copy for media like advertisements, blogs, websites, books and magazines.
Work activities: confer with clients to determine needs; present work to clients for approval; write advertising or promotional material; develop promotional strategies or plans; conduct market research; monitor current trends; obtain copyrights or other legal permissions; edit written materials
Lexical hints (may be wrong, ignore if they are): 2124 Journalists and Other Writers | 2612 Multimedia Specialists and Web Developers | 2251 Advertising and Marketing Professionals

### T01128 — Contracts manager
Also called: Contract manager | contract administrator | procurement manager | supplier relationship manager | contracts lead | contract analyst
Description: Contracts managers draft, negotiate, manage and renew contracts so organisations can work effectively with suppliers.
Work activities: read contracts; review contracts before signing; negotiate contract terms; negotiate contract disputes; work with clients, suppliers, brokers and lawyers; manage relationships with clients and suppliers; monitor contract performance, risks and deadlines; keep contract records and documents
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 5111 Contract, Program and Project Administrators

### T00305 — Conveyancer
Also called: Conveyancing clerk | settlement agent
Description: Conveyancers manage the legal process of transferring ownership of real estate from one person or entity to another.
Work activities: manage property sales and purchases; prepare legal documents and contracts; research legal material; manage settlement fund transfers; communicate with banks and brokers; assist communication between property buyers and sellers; check information in public and personal records; perform anti-money laundering checks
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5991 Conveyancers and Legal Executives | 5513 Payroll Clerks

### T00580 — Cook
Also called: Second cook | restaurant cook | fry cook | takeaways cook | cafe cook | trainee cook
Description: Cooks prepare and cook food in restaurants, cafes and other hospitality places.
Work activities: cook food quickly and efficiently; prepare raw ingredients; arrange food on plates or wrap takeaways; create new recipes and plan menus; decide prices for menu items; order food supplies; organise deliveries; restock shelves and fridges
Lexical hints (may be wrong, ignore if they are): 3514 Cooks | 4312 Cafe Workers | 1411 Cafe and Restaurant Managers

### T00957 — Cooling and freezing equipment operator
Also called: Industrial refrigeration technician | refrigeration service engineer | refrigeration service technician | transport refrigeration service technician |...
Description: Cooling and freezing equipment operators maintain and operate cooling and freezing units and refrigerators to cool and freeze food, blood plasma and chemicals.
Work activities: use cooling and freezing equipment; cool and freeze plasma and chemicals; monitor temperature gauges; monitor equipment; adjust controls to maintain conditions; measure ingredients and substances; weigh finished products
Lexical hints (may be wrong, ignore if they are): 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators | 7219 Other Mobile Plant Operators

### T01052 — Coroner
Also called: Chief coroner
Description: Coroners are experienced lawyers who investigate unexpected, suspicious or violent deaths to establish a cause. They may order autopsies, hold inquiries, or make recommendations.
Work activities: investigate causes of deaths; collect evidence; talk to witnesses; record information for investigations; work with police and other specialists; explain findings to people; write reports and legal documents; supervise staff
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 4413 Police | 5412 Information Officers

### T00016 — Corporate treasurer
Also called: Financial controller | treasurer | treasury manager | assistant treasurer | senior treasury analyst | cash manager
Description: Corporate treasurers control financial activities for an organisation like planning, purchasing and investments.
Work activities: manage financial activities for organisations; oversee cash flow and account management; review and manage financial risks; create budgets, financial reports and forecasts; make decisions on investments and spending; check and report on financial trends; give financial advice to organisations; manage finance teams and staff
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1321 Corporate Services Managers

### T00556 — Corrections officer
Also called: Prison officer | prison guard | correctional officer
Description: Corrections officers are responsible for keeping prisoners safe and secure and motivating them to make changes in their lives.
Work activities: maintain security of people in prisons; help people adjust to life in prison; supervise prisoner's daily routines; ensure the safety of prisoners and officers; move prisoners safely; support prisoner's dignity, rights and wellbeing; respond to prison emergencies; keep accurate reports of incidents
Lexical hints (may be wrong, ignore if they are): 4422 Security Officers and Guards | 3126 Safety Inspectors | 4117 Welfare Support Workers

### T00547 — Corrections supervisor
Also called: Senior corrections officer | principal corrections officer | unit manager (inmate management) | site manager (corrections)
Description: Corrections supervisors manage or supervise correctional officers and jailers.
Work activities: supervise corrections officers and jailers; direct operations in corrections facilities; motivate prisoners to change their behaviour; keep staff and prisoners safe; hire and manage staff; coordinate prisoner activities and programmes; train and mentor staff; conduct prisoner inspections
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6215 Retail Supervisors

### T00615 — Costume attendant
Also called: Costumer | costume designer | costume propmaker | prop and costume maker | theatrical assistant | wardrobe assistant
Description: Costume attendants work for theatre and entertainment productions. They select, fit, change, repair and look after costumes for performers.
Work activities: organise costumes for performers, shows and events; help performers choose the right costumes; prepare costumes before performances; fit costumes to performers; organise costume supplies; hand out costumes and accessories; clean and care for costumes; work with designers and production staff
Lexical hints (may be wrong, ignore if they are): 3611 Animal Attendants and Trainers | 4311 Bar Attendants and Baristas | 3512 Butchers and Smallgoods Makers

### T01051 — Counsellor
Also called: Registered counsellor | guidance counsellor | crisis counsellor | grief counsellor | behavioural counsellor | therapist
Description: Counsellors help people deal with life challenges, increase self-awareness and manage their emotions and behaviours using a range of skills.
Work activities: counsel clients online, in person or by phone; help clients talk about emotions and experiences; teach clients ways to cope; discuss life challenges with clients; research solutions for clients problems; write notes on clients; maintain client records; encourage clients to talk about past experiences
Lexical hints (may be wrong, ignore if they are): 2721 Counsellors | 2544 Registered Nurses | 2524 Occupational Therapists

### T00692 — Courier
Also called: Courier driver | cycle courier | courier contractor | delivery agent
Description: Couriers sort, collect and deliver packages and other items to homes and businesses.
Work activities: deliver mail, parcels and packages; drive vehicles; load parcels into delivery vehicles; unload parcels at delivery locations; record delivery and shipping information; sort parcels before delivery; collect signatures for delivered parcels; communicate with others about deliveries
Lexical hints (may be wrong, ignore if they are): 7321 Delivery Drivers | 7213 Forklift Drivers | 7331 Truck Drivers
