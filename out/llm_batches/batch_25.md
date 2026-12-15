# Crosswalk batch 25 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_25.json`. No prose around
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

### T00789 — Shotfirer
Also called: Explosives technician | blast technician | drill and blast technician
Description: Shotfirers place and detonate explosives to demolish structures or to loosen or remove earth, rock or other materials.
Work activities: use explosives to demolish and move materials; position safety equipment before blasting; guide workers during blasting operations; choose tools and equipment for blasting; mark drilling and blasting locations; pour explosive materials into blast holes; record blasting and environmental information; follow strict explosive health and safety rules
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00984 — Shuttle driver and chauffeur
Also called: Limousine driver | contract car driver | hire car driver | minibus driver | service car driver | van driver
Description: Shuttle drivers and chauffeurs transport passengers on planned and scheduled trips. They may load and unload luggage and collect payment.
Work activities: drive passengers safely to their destination; help passengers with luggage and boarding; collect payment from passengers; communicate with passengers; inspect the shuttle; clean the shuttle; follow road and vehicle safety rules
Lexical hints (may be wrong, ignore if they are): 7321 Delivery Drivers | 7213 Forklift Drivers | 7331 Truck Drivers

### T00846 — Signal technician
Also called: Railway signal technician | signal maintainer
Description: Signal technicians inspect, service and repair electrical railroad track systems and equipment like switches, communication lines and signal lights.
Work activities: inspect railroad track systems and signal equipment; repair electrical wiring and signal equipment; test electrical circuits and signal systems; replace worn or damaged machine parts; repair mechanical parts and equipment; look after maintenance tools; tighten bolts and mechnical fittings; record work activities
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T01054 — Signmaker
Also called: Sign installer | sign maker and installer | signwriter | sign erector
Description: Signmakers design, print and install signs using a range of materials for both indoor and outdoor use.
Work activities: create designs by hand and using software; talk to clients about design ideas; make neon and LED signs; install signs on billboards, cars and buildings; finish signs with chemical sprays or vinyl; prepare price quotes for clients; clean and maintain equipment
Lexical hints (may be wrong, ignore if they are): 3996 Signwriters | 3512 Butchers and Smallgoods Makers | 8214 Insulation and Home Improvement Installers

### T01103 — Ski Patroller
Also called: Ski patrol officer | snowsport patroller | snow safety patroller
Description: Ski patrollers keep skiers and snowboarders safe on ski fields. They may check and maintain ski trails, rescue injured people and manage avalanche risks.
Work activities: patrol ski slopes and trails; make sure skiers and snowboarders are safe; help injured skiers and snowboarders; control avalanches using safe methods; mark hazards and close risky ski areas; rescue lost or stuck skiers; respond to emergencies on ski fields; transport injured people safely
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 2311 Air Transport Professionals | 2312 Marine Transport Professionals

### T00820 — Small engine mechanic
Also called: Small engine technician | outdoor power equipment technician | chainsaw mechanic | lawnmower mechanic
Description: Small engine mechanics service and repair lawnmowers, chainsaws and other outdoor power equipment.
Work activities: service outdoor power equipment; repair outdoor power equipment; replace worn and damaged engine parts; test engines to make sure they work; adjust engines and equipment for performance; lubricate engines to keep them running; record repairs and maintenance work; check equipment for wear and damage
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00055 — Social and community service manager
Also called: Social services manager | community group manager | aged care manager | community services manager | health and welfare services manager | disability services...
Description: Social and community service managers oversee social service programmes and community organisations. They may manage community social services staff.
Work activities: manage social service programmes and teams; create plans to support communities; check how well services are working; supervise and support staff; develop rules and policies for services; create budgets and financial reports; keep records of services and activities; solve problems and complaints
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2724 Social Professionals

### T01136 — Social media specialist
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers

### T00273 — Social science research assistant
Also called: Research assistant | cultural research assistant | assistant research analyst | Māori heritage and research specialist | research associate
Description: Social science research assistants help social scientists with laboratory work, surveys and other research activities.
Work activities: help social scientists with research planning; collect information about people; give people behavioural and health tests; develop and use scientific computer programs; build and use research databases; prepare scientific reports and presentations; prepare documents for laws and regulations; manage project resources
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 3114 Science Technicians

### T00287 — Social worker
Also called: Registered social worker
Description: Social workers provide support and advice to people with personal or social problems and help with community and social issues.
Work activities: support people in need; help people with personal issues; develop treatment plans and strategies; support individual and community needs; help people with work and school issues; talk with community members; maintain client records; arrange physical and mental health services
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 2544 Registered Nurses

### T00255 — Sociologist
Also called: Social scientist | social science researcher | research advisor | etymologist | philologist | cultural advisor | professor of sociology
Description: Sociologists study human society, interactions and social behaviour. They examine the social effects of cultural, political and economic systems and organisations.
Work activities: study human society and behaviour; plan and do social sciences research; analyse research and data; collect information from people; develop research methods; provide advice on laws and community issues; teach students; guide research staff
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 3114 Science Technicians

### T00131 — Software developer
Also called: Computer programmer | web and app developer | software engineer | website developer | full stack developer | front-end developer | back-end developer
Description: Software developers create and maintain computer programs and software.
Work activities: write code for computer software and applications; maintain computer software and applications; discuss clients' computer program needs; develop program specifications; run tests to check systems work; fix problems found in programs; upgrade existing software; manage program updates and releases
Lexical hints (may be wrong, ignore if they are): 2613 Software and Applications Programmers | 2612 Multimedia Specialists and Web Developers | 2631 Computer Network Professionals

### T00217 — Soil and plant scientist
Also called: Agronomist | microbiologist | environmental research scientist | environmental scientist | food scientist | soil scientist | ecologist | horticultural scientist
Description: Soil and plant scientists research different types of soil and how they affect plant growth, crops and pests.
Work activities: research soil, plants and animals; research how water moves; study the weather and climate; find ways of protecting the environment; help people protect nature; improve crop farming methods; analyse environmental data; plan projects and programmes
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 8512 Food Trades Assistants | 7129 Other Stationary Plant Operators

### T00195 — Solar engineer
Also called: Solar project engineer | solar systems engineer
Description: Solar engineers design, oversee and evaluate solar energy projects for residential, commercial or industrial clients.
Work activities: design solar energy projects; set design criteria; create computer models of designs; plan steps for installations; collect site data; review solar projects for environmental impacts; guide staff on projects
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers | 5111 Contract, Program and Project Administrators

### T00765 — Solar installer
Also called: Apprentice electrician | solar electrician | electrician | solar photovoltaic installer | electrician for solar industry
Description: Solar installers assemble, install and maintain solar panel and battery systems on rooftops and other structures. They may also do basic electrical work.
Work activities: install solar panels on buildings; install electrical wiring and equipment; test solar systems to ensure they work; inspect electrical systems for faults; choose safe locations for solar panels; measure and mark solar panel layouts; apply sealants to protect installations; select materials for solar installations
Lexical hints (may be wrong, ignore if they are): 3411 Electricians | 3211 Automotive Electricians | 8214 Insulation and Home Improvement Installers

### T00651 — Solar sales representative
Also called: Solar ambassador | solar sales consultant
Description: Solar sales representatives sell and promote solar products and services.
Work activities: sell solar power products; explain how solar systems work; explain solar costs and savings; change products or services for customer needs; contact potential customers; create solar plans and proposals; take orders from customers; prepare sales agreements and contracts
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 6211 Sales Assistants (General) | 2254 Technical Sales Representatives

### T00499 — Sonographer
Also called: Diagnostic medical sonographer | cardiac ultrasound technician | sonographer medical imaging | ultrasonographer | ultrasound technician | angiographer |...
Description: Sonographers use ultrasound machines to produce and explain body images so that physicians can diagnose and treat medical conditions.
Work activities: conduct ultrasound scans; operate and maintain ultrasound equipment; explain procedures to patients; monitor patients during procedures; analyse medical images; work with other healthcare professionals; train medical students and junior staff; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2512 Medical Imaging Professionals | 2539 Other Medical Practitioners

### T00424 — Sound technician
Also called: Audio technician | sound operator | sound engineer | audio engineer | sound recording equipment controller | radio control room technician
Description: Sound technicians set up, operate and maintain sound recording and transmission equipment for radio and television, podcasts, concerts, movies and other audio productions.
Work activities: operate audio recording equipment; collaborate with others to determine technical details of productions; mix sound inputs; operate control consoles for sound, lighting or video; select materials or props; maintain logs of production activities; notify others of equipment problems; convert data among multiple digital or analogue formats
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00060 — Spa manager
Also called: Beauty spa manager | beauty salon manager | day spa manager | health spa manager | spa therapist | spa attendant | beauty therapist | massage therapist
Description: Spa managers run health or beauty spas. They manage staff and business operations including finances, programmes and customer service.
Work activities: manage and train staff; keep spas clean and safe; plan and run spa services; deal with customer bookings and payments; check and maintain spa equipment; order and manage spa products; promote and sell spa treatments; monitor business performance and costs
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 4511 Beauty Therapists

### T00448 — Speech-language therapist
Also called: Speech-language pathologist | speech therapist | speech and language therapist
Description: Speech-language therapists assess and treat people with speech, swallowing and language problems. They may do research related to speech and language issues.
Work activities: monitor patient progress or responses to treatments; develop treatment plans that use non-medical therapies; prepare reports summarising patient diagnostic or care activities; maintain medical facility records; analyse patient data to determine patient needs or treatment goals; collaborate with health care professionals to plan or provide treatment; schedule patient procedures or appointments; prepare health care training materials
Lexical hints (may be wrong, ignore if they are): 2527 Audiologists and Speech Pathologists or Therapists | 2524 Occupational Therapists | 4113 Diversional Therapists

### T00545 — Speech-language therapy assistant
Also called: Communication support worker
Description: Speech-language therapy assistants help speech-language therapists assess and treat patients.
Work activities: help speech language therapists treat patients; perform administrative and reception duties; keep medical records; run individual and group activities for patients; prepare and maintain therapy materials; help speech language therapists make treatment plans; communicate with whānau and caregivers
Lexical hints (may be wrong, ignore if they are): 4117 Welfare Support Workers | 3131 ICT Support Technicians | 2527 Audiologists and Speech Pathologists or Therapists

### T00403 — Sports coach
Also called: Coach | instructor
Description: Sports coaches train amateur and professional athletes to compete in sport.
Work activities: train amateur and professional sportspeople; coordinate athletic and sporting events; give players career guidance; organise tours and trips; study past game footage; evaluate athletic skills; maintain knowledge of rules and regulations; maintain sporting equipment
Lexical hints (may be wrong, ignore if they are): 4521 Fitness Instructors | 7312 Bus and Coach Drivers | 4523 Sports Coaches, Instructors and Officials

### T01140 — Sports development officer
Lexical hints (may be wrong, ignore if they are): 2233 Training and Development Professionals | 4523 Sports Coaches, Instructors and Officials

### T00482 — Sports medicine physician
Also called: Sport and exercise medicine specialist | sport and exercise medicine physician | sports physician
Description: Sports medicine physicians diagnose, treat and help prevent sporting or activity-based musculoskeletal injuries.
Work activities: diagnose medical conditions; evaluate patient functioning and health; treat musculoskeletal injuries; help prevent sports injuries; educate people about musculoskeletal injuries; give medical advice to professional sportspeople; conduct and review medical tests; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 4523 Sports Coaches, Instructors and Officials | 3112 Medical Technicians

### T01127 — Sports turf manager
Also called: Golf course superintendent | assistant golf course superintendent | head greenkeeper | head curator | parks and open spaces manager | track manager
Description: Sports turf managers lead staff at sports turf facilities. They manage turf surface quality, irrigation, equipment and health and safety requirements to make sure surfaces are suitable.
Work activities: manage sports surface maintenance plans; supervise surface maintenance workers; monitor playing surface quality; manage irrigation, drainage and soil systems; manage fertiliser, weed, pest and disease control programmes; organise machinery maintenance; manage budgets, supplies and work schedules; manage health and safety requirements
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 3623 Greenkeepers

### T00404 — Sports umpire and referee
Also called: Sports official | referee | umpire | timekeeper | linesperson | handicapper | racecouse steward
Description: Sports umpires and referees oversee athletic and sporting events. They make sure rules are followed and the proper decisions and penalties are applied.
Work activities: make decisions in sports games; oversee athletic and sporting events; enforce game rules; apply proper penalties; keep and announce game scores; manage disagreements between athletes; inspect facilities and equipment; write incident reports
Lexical hints (may be wrong, ignore if they are): 4523 Sports Coaches, Instructors and Officials | 1493 Conference and Event Organisers

### T00402 — Sportsperson
Also called: Footballer | golfer | harness driver | jockey | rugby player | hockey player | tennis player
Description: Sportspeople train and compete in athletic events or competitive sports.
Work activities: play sports; practice and train in sports; represent clubs, organisations and country; train and compete with teammates; coach others; maintain fitness; study past game footage; travel overseas to compete
Lexical hints (may be wrong, ignore if they are): 4524 Sportspersons | 7321 Delivery Drivers | 7213 Forklift Drivers

### T00714 — Statistical technician
Also called: Statistical assistant | data technician | statistics officer
Description: Statistical technicians source, enter, check and evaluate data. They also translate their findings into usable information for decision making.
Work activities: analyse operational and research data; enter information into databases; check data for errors; archive information; collect information from surveys and interviews; organise data and research records; prepare reports; create systems for managing data
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00149 — Statistician
Also called: Statistical modeller | statistical analyst | demographer | research statistician | statistics adviser | mathematical statistician | data scientist
Description: Statisticians use mathematical theory to collect, examine and summarise statistical data for organisations, clients and the public.
Work activities: collect and combine data from different sources; assess data quality; prepare data for statistical analysis; use statistical methods to analyse data; build mathematical models; create data graphics; write reports to show data analysis; present statistics to others
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2241 Actuaries, Mathematicians and Statisticians | 2247 Management and Organisation Analysts

### T00761 — Steel fixer
Also called: Precast steel fixer | reinforcing steel fixer | reinforcing iron worker
Description: Steel fixers position and secure steel bars or mesh in concrete to reinforce concrete structures.
Work activities: install steel bars; position steel bars in correct places; cut steel bars for installation; weld steel parts when needed; install supports and safety barriers; tie steel bars securely together; place safety equipment around work areas; read plans for steel fixing work
Lexical hints (may be wrong, ignore if they are): 8217 Structural Steel Construction Workers | 3223 Structural Steel and Welding Trades Workers | 3126 Safety Inspectors
