# Crosswalk batch 29 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_29.json`. No prose around
it. One object per occupation below, all 14 of them, in order:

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

## Tahatū occupations in this batch (14)

### T00134 — Web designer
Also called: User experience designer | user interface designer | UX/UI designer | product service designer | website designer | digital designer
Description: Web designers design the way websites and software applications look and work, based on what users need.
Work activities: design websites and software applications; work with others to improve user experience; develop models of user experience; improve website accessibility; write computer programming code; analyse website user data; research customer needs; test websites and software applications
Lexical hints (may be wrong, ignore if they are): 2324 Graphic and Web Designers, and Illustrators | 8322 Product Assemblers | 4518 Other Personal Service Workers

### T00133 — Web developer
Also called: Full stack developer | front-end developer | back-end developer | UX/UI developer | developer | coder | intranet developer | web editor
Description: Web developers manage the development of websites and web-based applications. They oversee the coding, design and layout to create efficient and user-friendly websites.
Work activities: design websites and software applications; write computer programming code; improve website user experience; collect and analyse website data; update website content; improve data security; test websites and software applications; learn new tools and technologies
Lexical hints (may be wrong, ignore if they are): 2612 Multimedia Specialists and Web Developers | 2324 Graphic and Web Designers, and Illustrators | 2613 Software and Applications Programmers

### T00886 — Welder
Also called: Fabrication welder | fitter welder
Description: Welders use handheld or remotely-controlled equipment to join, cut and repair metal.
Work activities: operate welding equipment; weld metal parts together; repair damaged metal parts; set up welding equipment; adjust gas flow and heat settings; grind welds for smooth finishes; measure finished work for accuracy; mark parts for identification
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 8994 Motor Vehicle Parts and Accessories Fitters | 3126 Safety Inspectors

### T01020 — Wellhead pumper
Also called: Gas or petroleum operator | oil and gas well treatment operator | oil | gas and pipe tester | petroleum and gas refining and pumping operator | wellhead...
Description: Wellhead pumpers use power pumps and other equipment to pipe oil or gas from wells in oil fields.
Work activities: control pumps to move oil and gas; measure oil, gas and water pumped; read gauges and screens; set up tools, machines and equipment; check and monitor equipment for problems; repair tools, machines and equipment; keep work areas safe
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3992 Chemical, Gas, Petroleum and Power Generation Plant Operators | 5321 Keyboard Operators

### T00652 — Wholesale and manufacturing sales representative
Also called: Manufacturers sales agent | manufacturers representative | wholesale sales manager | wholesaler
Description: Wholesale and manufacturing sales representatives sell and promote wholesaler or manufacturer products.
Work activities: sell wholesale and manufacturing products; recommend the best products to customers; explain products and their features; answer customer questions; negotiate prices and sales terms; prepare quotes and sales estimates; coordinate sales promotions and campaigns; check stock levels and availability
Lexical hints (may be wrong, ignore if they are): 6113 Sales Representatives | 6211 Sales Assistants (General) | 1112 General Managers

### T00070 — Wholesale and retail buyer
Also called: Buyer | purchasing officer | procurement specialist | retail buyer | wholesale buyer | merchandise buyer
Description: Wholesale and retail buyers buy products for retail or wholesale businesses. They may manage orders, sales reports, pricing, quality control and payments.
Work activities: buy products for retail or wholesale businesses; research and find new suppliers; negotiate prices and contracts with suppliers; order goods and services for businesses; manage payment and delivery records; keep up with market trends and demand; analyse sales reports and adjust strategies; communicate with suppliers and service providers
Lexical hints (may be wrong, ignore if they are): 1421 Retail Managers | 6215 Retail Supervisors | 1499 Other Hospitality, Retail and Service Managers

### T00194 — Wind energy engineer
Also called: Renewable energy engineer
Description: Wind energy engineers design, develop and oversee wind turbine components, systems and sites.
Work activities: design wind turbine parts, systems and sites; test wind technology; create diagrams of wind energy systems; improve the use of wind power; oversee wind energy production; make sure projects meet safety standards; guide staff on projects
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2335 Industrial, Mechanical and Production Engineers | 2632 ICT Support and Test Engineers

### T00840 — Wind turbine technician
Also called: Wind farm maintenance technician | wind farm technician | maintenance technician
Description: Wind turbine technicians install, inspect, operate and repair wind turbines. They may respond to emergency repair callouts.
Work activities: install wind turbines; repair wind turbines and power systems; inspect wind turbine parts for damage; replace faulty parts; test electrical systems for safety; test mechanical systems for operation; climb wind turbines to reach work areas; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 8412 Crop Farm Workers

### T00335 — Winemaker
Also called: Wine maker | vintner | oenologist | viticulturist
Description: Winemakers make wine from grapes and other fruit.
Work activities: make wine from grapes; develop new wine styles; research ways to improve wine quality; assess grape quality; improve wine-making processes and techniques; supervise cellar staff; control wine fermentation; filter, bottle and package wine
Lexical hints (may be wrong, ignore if they are): 3512 Butchers and Smallgoods Makers | 8399 Other Factory Process Workers | 4115 Indigenous Health Workers

### T00915 — Wood sawing machine operator
Also called: Sawmilling operator | timber machinist | timber operator | wood processing worker | beam saw operator | docking saw operator
Description: Wood sawing machine operators set up and operate wood sawing machines, like band saws, rip saws and table or panel saws.
Work activities: operate wood-sawing machines; inspect logs and raw timber; set machine controls for cutting; set guides and stops; mount saw blades and attachments; monitor machines for safe operation; clear machine jams; trim excess wood from pieces
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8394 Timber and Wood Process Workers | 7113 Paper and Wood Processing Machine Operators

### T00916 — Woodworking machine operator
Also called: Wood machinist | woodworking machine setter | furniture maker | joinery machinist | chipper operator | edge bander operator | wood and wood products labourer
Description: Woodworking machine operators set up and operate woodworking machines such as saws, drill presses, lathes, routers, sanders and wood nailing machines.
Work activities: operate woodworking machines and equipment; select wood and materials for jobs; mount tools and attachments onto machines; feed wood through machines; run test cuts to check settings; adjust machine settings; monitor machines for issues; inspect wood before and after processing
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8999 Other Miscellaneous Labourers | 7113 Paper and Wood Processing Machine Operators

### T00719 — Wool classer
Also called: Fleece classer | wool grader | wool sorter
Description: Wool classers sort wool into categories and make sure wool is clean and labelled with the right information for sale.
Work activities: sort wool; keep different wool types separated; make sure wool is clean; inspect wool for quality; measure wool for length; label wool; package wool for sales; record wool information
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 6211 Sales Assistants (General) | 3126 Safety Inspectors

### T01069 — Youth worker
Also called: Rangatahi development worker | youth advocate | youth facilitator | youth leader | youth pastor | youth officer | youth support worker
Description: Youth workers support young people to improve their health, education, training and employment opportunities.
Work activities: build relationships with youth, families and whānau; provide support, information and resources to youth; help youth access social services; plan and run youth programmes; connect with communities, schools and employers; write reports about youth; apply for funding; manage budgets and resources
Lexical hints (may be wrong, ignore if they are): 2233 Training and Development Professionals | 4117 Welfare Support Workers | 3131 ICT Support Technicians

### T00220 — Zoologist
Also called: Biologist | marine biologist | wildlife biologist | apicultural scientist | zoology researcher | mammologist | ornithologist
Description: Zoologists study animals and wildlife and how they interact with other species and environments.
Work activities: study animals and wildlife; measure water, air and soil features; research environmental impacts; look after animals and their habitats; teach people about animals and wildlife; make sure people follow environmental laws; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2312 Marine Transport Professionals | 2542 Nurse Educators and Researchers
