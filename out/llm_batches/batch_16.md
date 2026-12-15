# Crosswalk batch 16 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_16.json`. No prose around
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

### T01022 — Loader operator
Also called: Bobcat operator | front-end loader operator | loader driver
Description: Loader operators use motorised loaders to move and load soil, rock and other materials.
Work activities: move soil, rock and other materials; operate heavy machinery; install machine parts safely; inspect vehicles and cargo before loading; make sure loads are handled safely; check job instructions; talk with team members; label materials for identification
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7321 Delivery Drivers | 7213 Forklift Drivers

### T00112 — Loan administrator
Also called: Lending specialist | lending support officer | lending consultant | loan officer | loan specialist | loan consultant | lending and sales specialist
Description: Loan administrators process applications for credit and loans through banks and other financial organisations. They may deal with mortgage, business and investment loan applications.
Work activities: assess loan applications; process and approve loans; make sure loans are repaid; update loan records and payment details; answer questions about loans and payments; work with banks and lenders on loan plans; remind people about upcoming payments; help fix issues with loan accounts
Lexical hints (may be wrong, ignore if they are): 6211 Sales Assistants (General) | 6113 Sales Representatives | 4117 Welfare Support Workers

### T00683 — Loan officer
Also called: Lending officer | lending administrator | loan clerk
Description: Loan officers interview applicants to collect personal and financial information to complete loan applications.
Work activities: interview customers about their loan needs; collect customer personal and financial information; assess loan applications; prepare loan forms and documents; determine the value of assets; keep customer loan records updated; tell customers about loan decisions; write letters and loan documents
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5513 Payroll Clerks | 5511 Accounting Clerks

### T00843 — Locksmith
Also called: Automotive locksmith
Description: Locksmiths install, repair and replace locks, keys, safes, electronic locking devices and access control systems for buildings and vehicles and security systems.
Work activities: install locks; repair locks and keys; unlock doors when people are locked out; cut keys to fit locks; make replacement lock parts; drill holes for locks and fittings; install door hardware and security fittings; set guides and supports on machines
Lexical hints (may be wrong, ignore if they are): 3211 Automotive Electricians | 7119 Other Machine Operators | 3423 Electronics Trades Workers

### T00730 — Log scaler and quality controller
Also called: Log assessor | log scaler | quality controller | timber measurer | log grader | grader
Description: Log scalers and quality controllers inspect logs for defects and measure, record and track logs to check their value, quantity and location.
Work activities: inspect logs for quality; measure logs; grade logs; mark logs for identification; record and track logs; direct log handling and transport; communicate with forestry workers; drive vehicles around worksites
Lexical hints (may be wrong, ignore if they are): 8393 Product Quality Controllers | 8394 Timber and Wood Process Workers | 3126 Safety Inspectors

### T00084 — Logistics specialist
Also called: Logistics coordinator | logistics administrator | logistics manager | inventory and logistics controller | customer logistics specialist | operations logistics...
Description: Logistics specialists oversee the import and export of an organisation's materials and products. They manage stock control, customer relations, and transporter and supplier activities.
Work activities: manage importing and exporting of goods; oversee stock, transport and suppliers; build relationships with customers and partners; manage staff; prepare plans and documents for logistics; review how logistics processes work; organise space, equipment and materials for goods; organise deliveries, storage and orders of goods
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00064 — Loss prevention specialist
Also called: Loss prevention officer | loss control manager | loss prevention director | loss prevention manager | retail loss prevention specialist | asset protection...
Description: Loss prevention specialists plan and run security programmes for organisations to prevent the loss of merchandise, money or assets.
Work activities: stop theft and protect business property; manage security tasks and systems; check financial records follow rules; train staff on security and safety; collect information from staff and customers; create emergency response plans; plan better ways to prevent losses; find risks and reduce damage
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1421 Retail Managers

### T00884 — Machine setter
Also called: Production machine setter | multiple machine tool setters | metal machine setter | carpet making machine setter | knitting machine setter
Description: Machine setters set up, adjust and operate production machinery and tools like drills, mills, lathes and grinding machines.
Work activities: set up production machinery; operate production machinery; mount tools and attachments onto machines; select machines and tools for jobs; set machine controls for grinding; adjust machine settings; monitor machines for problems; review drawings to understand set up steps
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7119 Other Machine Operators | 7123 Engineering Production Workers

### T00502 — Magnetic resonance imaging (MRI) technologist
Also called: Magnetic resonance technologist | medical imaging technologist
Description: Magnetic resonance imaging (MRI) technologists operate scanners to produce images to help physicians diagnose and treat patients' medical conditions.
Work activities: operate MRI machines; analyse medical images; prepare patients for scans; explain medical procedures to patients; collect information from patients and whānau; work with other medical professionals; follow health and safety rules; prepare diagnostic reports
Lexical hints (may be wrong, ignore if they are): 2512 Medical Imaging Professionals | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00698 — Mail and parcel sorter
Also called: Mail officer | postal sorter | processing officer
Description: Mail and parcel sorters prepare, sort and load mail and parcels for distribution at postal agencies and mail processing centres.
Work activities: sort mail and parcels correctly; send mail to the right destination; distribute incoming mail to the right people; label parcels and containers clearly; package items for shipping; check shipping forms and labels; use computers and sorting equipment; operate mail sorting machines
Lexical hints (may be wrong, ignore if they are): 5612 Couriers and Postal Deliverers | 7113 Paper and Wood Processing Machine Operators | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators

### T00710 — Mail clerk
Also called: Mailroom assistant | mailroom administrator | mail officer | mailroom officer | mail handler | mail distribution clerk
Description: Mail clerks process mail for large organisations. They sort and deliver incoming mail, and address and package outgoing mail.
Work activities: sort incoming mail and parcels; send mail to correct destinations; prepare outgoing mail for delivery; package items for shipping; check parcels for damage; verify shipping forms and labels; weigh parcels for postage costs; unload mail and delivery items
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5513 Payroll Clerks | 5511 Accounting Clerks

### T00847 — Maintenance assistant
Also called: Repairs assistant | mechanic's assistant | maintenance and service assistant | maintenance hand
Description: Maintenance assistants do basic repairs and routine tasks. They may give out tools and materials, clean work areas and lift equipment.
Work activities: repair machinery and equipment; test machinery and equipment; install replacement machine and equipment parts; monitor machines to find problems; assemble machinery and equipment; lubricate equipment to keep it working; clean tools, equipment and work areas; keep work areas safe and tidy
Lexical hints (may be wrong, ignore if they are): 3212 Motor Mechanics | 4518 Other Personal Service Workers | 1321 Corporate Services Managers

### T00828 — Maintenance engineer
Also called: Industrial mechanic | plant engineer | maintenance fitter | mechanical fitter | millwright
Description: Maintenance engineers install, maintain and repair factory equipment and other industrial machinery.
Work activities: install factory equipment; maintain factory equipment; repair and replace damaged machine parts; assemble equipment parts and machinery; adjust equipment and machinery; lubricate machinery to keep it going; clean tools, parts and equipment; record installation and repair work
Lexical hints (may be wrong, ignore if they are): 2335 Industrial, Mechanical and Production Engineers | 2333 Electrical Engineers | 3212 Motor Mechanics

### T00798 — Maintenance supervisor
Also called: Facility maintenance supervisor | mechanical supervisor | mechanical manager | mechanical foreman | property maintenance supervisor | maintenance coordinator
Description: Maintenance supervisors manage mechanics and maintenance staff. They may monitor work areas and equipment and provide health and safety training.
Work activities: supervise maintenance workers and their tasks; follow health and safety rules in work areas; inspect completed repairs for proper operation; train workers in maintenance procedures; coordinate work with maintenance teams; maintain machinery and work equipment; read plans and technical diagrams; estimate repair and material costs
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 6215 Retail Supervisors

### T00839 — Maintenance technician
Also called: Maintenance officer | repair person | handyperson | maintenance mechanic | odd job person
Description: Maintenance technicians repair and maintain machines, mechanical equipment and buildings.
Work activities: repair machines and equipment; inspect machines and equipment for problems; replace damaged machine parts; test equipment; adjust equipment; maintain tools and work equipment; read instructions for repairs; order tools, parts and supplies
Lexical hints (may be wrong, ignore if they are): 8993 Handypersons | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00624 — Make-up artist
Also called: Theatrical make-up artist | special effects make-up artist | make-up consultant | prosthetics specialist
Description: Make-up artists apply make-up to change or enhance the way people look. They may work in fashion, film, theatre or personal services.
Work activities: apply make-up to clients; create special make-up effects; discuss make-up needs with clients; assess client skin before applying make-up; clean and prepare skin for make-up; order make-up and beauty supplies; keep make-up tools clean and safe; recommend skincare and beauty products
Lexical hints (may be wrong, ignore if they are): 4234 Special Care Workers | 4518 Other Personal Service Workers | 5211 Personal Assistants

### T00088 — Management consultant
Also called: Business consultant | business analyst | business adviser | business development adviser | business development consultant | management adviser | performance...
Description: Management consultants work with organisations to solve problems and recommend improvements to strengthen business performance.
Work activities: advise organisations about improving business performance; analyse business and financial information; research and write reports on businesses; review jobs by watching and asking questions; collect information on business performance; plan training for staff and managers; train staff in compliance processes; discuss business plans and policies
Lexical hints (may be wrong, ignore if they are): 2247 Management and Organisation Analysts | 2611 ICT Business and Systems Analysts | 2233 Training and Development Professionals

### T00178 — Manufacturing engineer
Also called: Process engineer | manufacturing process engineer | manufacturing design engineer | manufacturing project engineer | manufacturing production engineer
Description: Manufacturing engineers design and develop manufacturing systems, equipment and processes. They may monitor production processes to make sure they are safe and economical.
Work activities: design and develop manufacturing equipment and systems; improve processes and systems; find and fix operational problems; improve equipment efficiency; write and record technical information; draw equipment plans and designs; write detailed reports; give technical expertise and advice
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 7123 Engineering Production Workers | 2333 Electrical Engineers

### T00962 — Manufacturing potter
Also called: Potter | ceramic artist | production potter | ceramics worker | pottery process worker
Description: Manufacturing potters process clay and make ceramic, pottery and stoneware products. They may glaze and fire pieces in kilns or furnaces to dry and finish clay products.
Work activities: shape clay to make pottery products; glaze and fire ceramic pieces; use kilns, furnaces and other heating equipment; mix ingredients to create glazes; apply decorative and protective finishes; position raw materials on equipment; adjust pottery equipment; maintain pottery equipment
Lexical hints (may be wrong, ignore if they are): 1335 Production Managers | 8399 Other Factory Process Workers | 7123 Engineering Production Workers

### K00006 — Māori carver
Also called: Classical Māori carver
Description: Māori carvers use Māori symbols and patterns to carve cultural stories, genealogy and other ideas onto materials like wood, stone and bone.
Work activities: develop design concepts for carvings; work with clients to discuss and revise designs; research special designs and symbols; select and prepare carving material; manage orders and schedule carving projects; create detailed and technical illustrations; carve original objects for exhibtion and commercial purposes; work with community experts to get advice
Lexical hints (may be wrong, ignore if they are): 4234 Special Care Workers | 8112 Commercial Cleaners | 2254 Technical Sales Representatives

### K00001 — Māori cultural adviser
Also called: Chief Māori adviser | principal adviser Māori strategy | Māori development manager | general manager Māori | Māori engagement adviser | deputy chief executive...
Description: Māori cultural advisers help organisations to engage and work with Māori by developing and applying cultural capability.
Work activities: develop and support cultural competency and capability; design and implement cultural programmes; establish a cultural competency strategy and approach; promote Māori principles and values; support te reo Māori use; promote diversity and cultural inclusiveness; implement the Māori worldview; build relationships with iwi and crown agencies
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1343 School Principals

### K00002 — Māori medium teacher
Also called: Māori immersion school teacher | kura Māori immersion teacher | Māori medium senior teacher
Description: Māori medium teachers use te reo Māori, tikanga Māori and mātauranga Māori through kaupapa Māori to lead the spiritual, cultural, mental, relational and physical development of ākonga.
Work activities: teach in te reo Māori and apply tikanga; develop Māori medium curriculum techniques and materials; assess ākonga abilities and interests; plan and develop learning activities and resources; support ākonga development through learning activities; monitor learning activities; record ākonga development and achievements; teach cultural activities following the school's protocol
Lexical hints (may be wrong, ignore if they are): 2412 Primary School Teachers | 2414 Secondary School Teachers | 1343 School Principals

### T00996 — Marine engineer
Also called: Marine engineering officer | ship’s engineer | naval engineer | marine electro-technical officer | able seafarer engineer
Description: Marine engineers operate and maintain engines and mechanical and electronic equipment on ships and boats.
Work activities: maintain ship engines, systems and equipment; find and fix mechanical issues; maintain ship electrical and mechanical systems; oversee ship building; install ship engines, systems and equipment; test alarms and controls; supervise and train crew members; order ship parts and supplies
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 2333 Electrical Engineers | 2312 Marine Transport Professionals

### T00818 — Marine technician
Also called: Mechanical marine technician | electrical marine technician | marine engine fitter | marine mechanic
Description: Marine technicians service and repair engines or electrical and mechanical equipment on ships and boats.
Work activities: service equipment on boats and ships; repair equipment on boats and ships; replace worn and damaged parts; adjust parts to improve performance; test equipment to check it works; record repair and maintenance work; talk to marine workers about equipment problems; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 2312 Marine Transport Professionals | 3125 Mechanical Engineering Draftspersons and Technicians

### T00093 — Market research analyst
Also called: Market researcher | market research executive | research executive | research director
Description: Market research analysts collect and analyse data and information, and make recommendations to businesses about marketing.
Work activities: research and report on market trends; analyse customer needs and purchases; learn about industry changes and rules; run surveys to collect information; check how well business plans work; track business and sales performance; review market conditions and competition; discuss marketing plans with managers
Lexical hints (may be wrong, ignore if they are): 1111 Chief Executives and Managing Directors | 2244 Intelligence and Policy Analysts | 2247 Management and Organisation Analysts

### T00007 — Marketing manager
Also called: Digital marketing manager | marketing and communications manager
Description: Marketing managers create and oversee an organisation's marketing policies and plans to increase brand awareness and sales.
Work activities: develop marketing plans and strategies; promote and build brands; analyse data to guide decisions; create marketing campaigns and content; advise on pricing and sales methods; manage marketing and customer service activities; organise events to promote products; run social media channels and ads
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2251 Advertising and Marketing Professionals

### T00094 — Marketing specialist
Also called: Marketing strategist | marketing executive | marketing assistant | digital marketing specialist | content marketing specialist | social media marketing...
Description: Marketing specialists promote products and services using marketing strategies. They develop and run marketing plans and campaigns.
Work activities: use marketing ideas to promote brands; develop marketing campaigns and materials; run social media channels; manage digital ads and promotions; research customer needs and trends; track and improve campaign results; write and design content for websites; organise events, workshops and webinars
Lexical hints (may be wrong, ignore if they are): 2724 Social Professionals | 2725 Social Workers | 2251 Advertising and Marketing Professionals

### T00536 — Massage therapist
Also called: Masseuse | masseur | massage practitioner | spa therapist
Description: Massage therapists provide healing massages to clients to treat health problems, relieve pain and improve relaxation.
Work activities: massage clients; consult with clients; assess injury, pain and mobility issues; make treatment plans; provide therapeutic treatments; educate clients about anatomy and health; maintain a clean and tidy treatment environment; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 4116 Massage Therapists | 2539 Other Medical Practitioners | 2524 Occupational Therapists

### T00180 — Materials engineer
Also called: Corrosion engineer | metallurgist | sheetmetal engineer | armament engineer | hydrometallurgical engineer | metallographer | process engineer
Description: Materials engineers design, develop and test new and improved machinery, processes and materials used to make products. They may review new products and advise on suitable materials.
Work activities: design materials, machinery and processes; test materials, machinery and processes; analyse data to guide design decisions; oversee material creation; monitor how materials are used; plan how materials should be used; review plans for environmental impacts
Lexical hints (may be wrong, ignore if they are): 3222 Sheetmetal Trades Workers | 2333 Electrical Engineers | 8399 Other Factory Process Workers

### T00970 — Materials handling machine operator supervisor
Also called: Forklift operator supervisor | materials handling technician supervisor | bulk materials handling plant operator | materials handling service technician |...
Description: Materials handling machine operator supervisors manage or supervise employees who load and unload material using machines or equipment in warehouses, worksites and manufacturing plants.
Work activities: supervise workers during daily operations; train workers to use equipment safely; plan work operations; direct material handling and moving; review worker schedules; inspect facilities for safety; monitor work areas for hazards; resolve operational problems
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators
