# Crosswalk batch 20 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_20.json`. No prose around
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

### T00949 — Painting, coating and decorating worker
Also called: Decorator | painter | coating and decorating worker | powder coater | structural steel painter | metal sprayer | glass decorator | metal sprayer | brush hand
Description: Painting, coating and decorating workers prepare surfaces and apply paint and coatings to decorate and protect products like furniture, glass, pottery, jewellery and toys.
Work activities: paint products; prepare surfaces for painting; use paint brushes and other equipment; decorate products with patterns and designs; mix paint and coatings; select paints and materials; dry painted products; inspect finished surfaces for quality
Lexical hints (may be wrong, ignore if they are): 3322 Painting Trades Workers | 8217 Structural Steel Construction Workers | 3243 Vehicle Painters

### T00963 — Paper products machine operator
Also called: Paper processing machine operator | packaging machine operator | cardboard box maker | paper machine operator
Description: Paper products machine operators use paper processing machines to make packaging and other products from paper and fibreboard materials.
Work activities: use paper processing machines; make packaging and other paper products; feed materials through machines; adjust machine controls; set machine guides and stops; cut materials for paper products; check finished products for flaws; monitor machines for errors
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7113 Paper and Wood Processing Machine Operators | 8322 Product Assemblers

### T00505 — Paramedic
Also called: Intensive care paramedic | ambulance paramedic | flight paramedic
Description: Paramedics assess injuries and illnesses and provide emergency medical care. They may use medical equipment and give medication or life support.
Work activities: respond to medical emergencies; transport patients to and from hospital; give medicine to patients; perform advanced life support techniques; support patients during emergencies; communicate with other medical and emergency professionals; drive ambulances; communicate with whānau and caregivers
Lexical hints (may be wrong, ignore if they are): 4111 Ambulance Officers and Paramedics | 4234 Special Care Workers | 4233 Nursing Support and Personal Care Workers

### T00998 — Parking attendant
Also called: Private parking attendant | parking lot attendant
Description: Parking attendants monitor parked vehicles in private and public car parks.
Work activities: monitor parked vehicles; keep drivers and passengers safe; take parking payments; drive vehicles; check vehicles for issues; watch for hazards; give parking information; keep work areas clean
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 3611 Animal Attendants and Trainers | 4311 Bar Attendants and Baristas

### T00561 — Parking officer
Also called: Parking warden | parking inspector
Description: Parking officers issue tickets and fines for illegally parked and unregistered vehicles.
Work activities: give tickets for illegally parked vehicles; organise towing of illegally parked vehicles; organise clamping of illegally parked vehicles; patrol parking areas for safety; locate suspicious vehicles; check vehicle registration and warrant of fitness; educate people about parking laws; train parking staff
Lexical hints (may be wrong, ignore if they are): 3126 Safety Inspectors | 5995 Inspectors and Regulatory Officers | 4521 Fitness Instructors

### T00643 — Parts salesperson
Also called: Parts interpreter | parts manager | automotive parts sales representative | car parts salesperson
Description: Parts salespeople sell automotive and electronic parts and equipment in shops. They may provide customer service and price, order and restock products.
Work activities: sell automotive and electronic parts; find the right parts for customers; explain what different parts do; answer customer questions; take parts orders; arrange delivery of parts; process sales and payments; check parts are in stock
Lexical hints (may be wrong, ignore if they are): 6211 Sales Assistants (General) | 6113 Sales Representatives | 6219 Other Sales Assistants and Salespersons

### T01005 — Passenger attendant
Also called: Cabin attendant | train ticket collector | onboard hospitality attendant | ship steward | bus ticket inspector | railway guard | travel attendant
Description: Passenger attendants provide services to passengers so they are safe and comfortable on ferries, buses, trains and at stations and terminals. They may collect tickets or fares from passengers.
Work activities: make sure passengers are comfortable and safe; help passengers board buses, ferries and trains; collect and check tickets and fares; give travel and route information; follow vehicle safety rules; signal drivers when to move; move luggage and supplies; record travel details
Lexical hints (may be wrong, ignore if they are): 4319 Other Hospitality Workers | 3126 Safety Inspectors | 4422 Security Officers and Guards

### T00971 — Passenger attendant supervisor
Also called: Cabin crew manager | inflight service manager | deputy service manager
Description: Passenger attendant supervisors manage or oversee passenger attendants who work on ships, planes and trains.
Work activities: manage passenger attendants; explain safety and workplace rules; inspect facilities, equipment and supplies; make sure equipment works properly; evaluate attendant performance; order supplies and equipment; train passenger attendants; stay informed about business operations
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6215 Retail Supervisors

### T01100 — Patent attorney
Also called: Intellectual property lawyer | IP lawyer | patent lawyer | trademarks lawyer | intellectual property solicitor
Description: Patent attorneys legally protect intellectual property like inventions, logos and names. They obtain patents, trademarks and copyrights, and represent clients in court.
Work activities: advise on copyright for new inventions; explain copyright and patent law options; prepare and file patent applications; manage patent approval process; track patents and renewals; enforce patent rights against misuse; protect patents from misuse; negotiate patent usage deals
Lexical hints (may be wrong, ignore if they are): 2713 Solicitors | 8399 Other Factory Process Workers | 5992 Court and Legal Clerks

### T00473 — Pathologist
Also called: Anatomical pathologist | microbiologist | chemical pathologist | genetic pathologist | forensic pathologist | haematologist | immunopathologist
Description: Pathologists are doctors who diagnose and study human diseases and conditions. They diagnose health problems by testing tissue and fluid samples taken from patients.
Work activities: analyse samples to diagnose diseases; write medical reports; oversee medical laboratories; research and study diseases; conduct post-mortem examinations; work with other medical professionals; educate communities about diseases; teach medical students
Lexical hints (may be wrong, ignore if they are): 2527 Audiologists and Speech Pathologists or Therapists | 3992 Chemical, Gas, Petroleum and Power Generation Plant Operators | 2346 Medical Laboratory Scientists

### T00908 — Patternmaker
Also called: Pattern designer | pattern cutter | pattern technician
Description: Patternmakers turn designs for clothes and other items into patterns.
Work activities: design patterns for products; calculate sizes and measurements for patterns; position patterns on materials; mark materials; draw cutting and sewing guide lines; programme machines for pattern cutting; assemble sample garments and products; check finished patterns for accuracy
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00091 — Payroll consultant
Also called: Payroll specialist | payroll analyst | payroll processing consultant | payroll customer service consultant | payroll compliance specialist | payroll adviser
Description: Payroll consultants review an organisation’s payroll system. They may research and develop policies, salary levels and superannuation plans.
Work activities: review and improve payroll systems; make sure payroll systems follow laws; advise businesses on pay and benefits; analyse job roles and pay structures; manage payroll processes and data; prepare payroll reports for businesses; set up payroll management methods; assess how payroll policies work
Lexical hints (may be wrong, ignore if they are): 5513 Payroll Clerks | 4518 Other Personal Service Workers | 2247 Management and Organisation Analysts

### T00028 — Payroll manager
Also called: Finance and payroll manager | accounts payroll manager | manager remuneration | payroll and benefits manager | payroll team leader | payroll supervisor
Description: Payroll managers make sure payroll processes are completed. They manage payroll departments and identify and make changes.
Work activities: manage payroll teams and systems for organisations; calculate pay, tax and deductions; approve and sign off staff pay; arrange for staff to be paid; check staff hours worked and leave taken; manage compensation and benefits packages; keep staff records up to date; make sure organisations comply with laws
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1322 Finance Managers

### T00669 — Payroll officer
Also called: Payroll adviser | payroll administrator | payroll coordinator | payroll assistant | payroll clerk
Description: Payroll officers manage employee payroll information and arrange payment of salaries and wages.
Work activities: make sure employees get paid correctly; check staff work hours and leave; calculate pay and deductions; prepare and send payslips; check and share payroll reports; enter information into computer systems; keep staff records up to date; organise documents and records
Lexical hints (may be wrong, ignore if they are): 5513 Payroll Clerks | 5311 General Clerks | 5511 Accounting Clerks

### T00140 — Penetration tester
Also called: Penetration and vulnerability tester | ethical hacker | offensive security professional | offensive security certified professional | cyber security...
Description: Penetration testers design and run simulated cyber attacks to test for security weaknesses in computer systems, databases, networks and web applications.
Work activities: analyse system, network and data security; design and run cyber security tests; find security weaknesses in computer systems; develop security policies; teach cyber security standards; research different types of cyber attacks; analyse data to find criminal activity; write technical reports
Lexical hints (may be wrong, ignore if they are): 4422 Security Officers and Guards | 2621 Database and Systems Administrators, and ICT Security Specialists | 2631 Computer Network Professionals

### T00702 — Personal assistant
Also called: Executive assistant | EA | PA | executive secretary | virtual assistant | team administrator | support officer
Description: Personal assistants provide administrative, secretarial and general support to managers and colleagues. They may organise travel, take minutes and manage calendars.
Work activities: manage schedules and daily appointments; organise meetings and important activities; arrange travel and accommodation bookings; answer phone calls and messages; prepare business documents; help with office and administrative tasks; coordinate tasks with different people; prepare reports
Lexical hints (may be wrong, ignore if they are): 5211 Personal Assistants | 5212 Secretaries | 4518 Other Personal Service Workers

### T00102 — Personal property valuer
Also called: Antique valuer | registered valuer | appraiser | valuation adviser | jewellery valuer
Description: Personal property valuers appraise and estimate the value of personal or business items like jewellery, art, antiques and equipment.
Work activities: estimate the value of personal and business items; do insurance valuations; find information to provide services to clients; inspect items for damage or defects; follow legal and ethical guidelines for valuations; write documentation for appraised items; create databases to store records; maintain information in databases
Lexical hints (may be wrong, ignore if they are): 5211 Personal Assistants | 4518 Other Personal Service Workers | 2544 Registered Nurses

### T00599 — Pest control technician
Also called: Trapper | hunter-trapper | pest controller | pest control officer | pest control specialist | exterminator | fumigator
Description: Pest control technicians trap and kill animal and insect pests. They may work in homes and buildings or in conservation.
Work activities: control pests using chemicals, traps and bait; inspect buildings and properties for pests; identify and record pests; develop and apply pest control plans; suggest pest control products to clients; estimate costs for pest control; treat plants or surfaces with protective chemicals; clean work areas
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00601 — Pesticide handler
Also called: Spray operator | agricultural spray operator | sprayer | landscape operator | garden maintenance weedsprayer | herbicide sprayer | pesticide sprayer
Description: Pesticide handlers apply herbicides, fungicides and insecticides to trees, plants, soil and crops to prevent or control weeds, diseases and insects.
Work activities: apply pest control products to plants and trees; inspect plants for pest problems; prepare chemicals for safe use; operate spraying and maintenance equipment; check application results; maintain and repair equipment; teach safe work practices to staff; clean equipment and work areas safely
Lexical hints (may be wrong, ignore if they are): 2321 Architects and Landscape Architects | 7119 Other Machine Operators | 8911 Freight and Furniture Handlers

### T01114 — Pet groomer
Also called: Pet stylist | animal groomer | dog groomer
Description: Pet groomers care for, wash, trim and style dogs, cats and other domestic pets. They may give pet care advice.
Work activities: wash pets; brush, comb and detangle fur; trim and style fur; trim and file pet nails; provide pet day care services; give advice to pet owners; communicate with customers; book appointments and manage schedules
Lexical hints (may be wrong, ignore if they are): 3611 Animal Attendants and Trainers | 8113 Domestic Cleaners | 4234 Special Care Workers

### T00186 — Petroleum engineer
Also called: Petrophysical engineer | gas engineer | oil refinery engineer | pipeline engineer | well engineer | drilling engineer | mud engineer
Description: Petroleum engineers design, develop and oversee drilling operations used to extract underground oil and gas reserves. They also locate underground reserves and develop sustainable extraction methods.
Work activities: design drilling operations; oversee oil and gas extraction; monitor drilling output; test how drilling equipment performs; fix problems affecting drilling; supervise staff; analyse site data
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2632 ICT Support and Test Engineers | 2335 Industrial, Mechanical and Production Engineers

### T00927 — Petroleum operator
Also called: Production operator | refinery operator | pipeline controller | control room operator | process panel operator | oil and gas refinery operator | terminal...
Description: Petroleum operators maintain and operate equipment used to pump, refine and process oil and petroleum products.
Work activities: operate equipment to process petroleum products; adjust controls to manage liquid flow; monitor equipment for issues; test products for quality; plan production steps; record production information; follow safety rules
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 7119 Other Machine Operators

### T00438 — Pharmacist
Also called: Clinical pharmacist | community pharmacist | hospital pharmacist | industrial pharmacist | health service pharmacist
Description: Pharmacists provide a range of clinical services including vaccinations, minor ailment consultations, and reviewing the suitability of medicines. They also prepare and dispense prescription medicines, provide information to patients, and may sell retail health care products.
Work activities: prepare and give out medicines; give advice on medicines and health; carry out vaccinations; supervise pharmacy staff and check their work; offer health test services; keep records and take stock of medicines; give advice about healthy lifestyle choices; design policies and procedures for medicines
Lexical hints (may be wrong, ignore if they are): 2515 Pharmacists | 1342 Health and Welfare Services Managers | 4518 Other Personal Service Workers

### T00541 — Pharmacy assistant
Also called: Retail pharmacy assistant | pharmacy shop assistant | pharmacy sales assistant | pharmacy sales person
Description: Pharmacy assistants help pharmacists by doing administrative and customer service tasks.
Work activities: help pharmacists fill prescriptions; explain medicine use to patients; take payments and talk to customers; monitor levels of supplies and equipment; help customers find products they need; do administrative tasks; keep the pharmacy organised and tidy; maintain medical records
Lexical hints (may be wrong, ignore if they are): 6214 Pharmacy Sales Assistants | 6211 Sales Assistants (General) | 1421 Retail Managers

### T00507 — Pharmacy technician
Also called: Dispensary assistant | community pharmacy technician | dispensary technician | hospital pharmacy technician | pharmaceutical assistant
Description: Pharmacy technicians prepare medications under the supervision of a pharmacist. They may pack and label prescriptions and help with other pharmacy duties.
Work activities: prepare and dispense medicine; order, receive and manage stock; prepare invoices and receipts; serve pharmacy customers; record and process patient medical histories; assist pharmacists; advise customers on non-prescription medicines; maintain customer databases
Lexical hints (may be wrong, ignore if they are): 6214 Pharmacy Sales Assistants | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00426 — Photographer
Also called: Photojournalist | wedding photographer | fashion photographer | commercial photographer | news photographer | sports photographer | aerial photographer
Description: Photographers use cameras to take photos of people, places and things, then edit and process them to create high quality images.
Work activities: set up still or video cameras or related equipment; determine technical requirements of productions or projects; convert data among multiple digital or analogue formats; operate still or video cameras or related equipment; create computer-generated graphics or animation; apply finishes to artwork, crafts, or displays; maintain records, documents, or other files; maintain inventories of materials, equipment, or products
Lexical hints (may be wrong, ignore if they are): 8112 Commercial Cleaners | 2323 Fashion, Industrial and Jewellery Designers | 4523 Sports Coaches, Instructors and Officials

### T00952 — Photographic developer and printer
Also called: Photo centre worker | photo laboratory technician | photo studio assistant
Description: Photographic developers and printers develop and process photographic images from film or digital media. They may also edit images.
Work activities: develop film and digital photos; edit images; print photos; load digital images onto computers; read work orders for print requirements; load paper and supplies into machines; inspect prints for quality; mix chemical solutions for film processing
Lexical hints (may be wrong, ignore if they are): 3923 Printers | 3112 Medical Technicians | 2612 Multimedia Specialists and Web Developers

### T00191 — Photonics engineer
Also called: Optical engineer | optics engineer
Description: Photonics engineers design and develop technologies that use particles of light for energy like lasers, fibre optics and scanners.
Work activities: design technology that uses light; build prototypes of photonics devices; test photonics systems and devices; analyse data to understand photonics systems; prepare project plans; write reports, proposals and evaluations; find new uses for photonics technology
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2632 ICT Support and Test Engineers | 2335 Industrial, Mechanical and Production Engineers

### T00213 — Photonics technician
Also called: Fibre optics technician | laser optics technician | optics technician | optic fibre technician | optic fibre drawer
Description: Photonics technicians build, install and repair fibre optic and optical equipment like lasers, lenses and microscopes.
Work activities: build optical equipment; adjust optical equipment; maintain optical equipment; help design new equipment; analyse data; record results; write instructions; keep work areas clean
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00439 — Physician associate
Description: Physician associates examine and treat patients under the supervision of a physician. They may prescribe therapy and carry out diagnostic tests.
Work activities: diagnose medical conditions; collect medical information from patients, family members, or other medical professionals; examine patients to assess general physical condition; analyse test data or images to inform diagnosis or treatment; record patient medical histories; prescribe treatments or therapies; prescribe medications; order medical diagnostic or clinical tests
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 5412 Information Officers | 2519 Other Health Diagnostic and Promotion Professionals
