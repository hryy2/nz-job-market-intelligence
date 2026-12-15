# Crosswalk batch 7 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_07.json`. No prose around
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

### T00675 — Court, local government and licence officer
Also called: Court registrar | clerk of court | court orderly | collections registry officer
Description: Court, local government and licence officers do clerical tasks for courts, local councils or government licensing agencies, like drafting council policies and issuing licences.
Work activities: explain laws, rules and application processes; check forms and documents for accuracy; draft official documents; process documents; interview people to collect information; prepare and issue licences; coordinate office and public service activities; create guides and public information materials
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5992 Court and Legal Clerks | 5613 Filing and Registry Clerks

### T00384 — Craft artist
Also called: Ceramic artist | fibre artist | carver | craftsperson | textile artist | weaver | wood carver
Description: Craft artists design and create handmade objects for sale and exhibition using techniques like carving, weaving and moulding.
Work activities: create objects for sale and exhibition; prepare objects for display; develop artistic and design concepts; choose materials; promote products and activities; build models; create patterns and templates; draw technical illustrations
Lexical hints (may be wrong, ignore if they are): 8394 Timber and Wood Process Workers | 7113 Paper and Wood Processing Machine Operators | 6211 Sales Assistants (General)

### T01008 — Crane operator
Also called: Container crane operator | mobile crane operator | tower crane operator | craneman
Description: Crane operators use mechanical cranes and cable equipment to lift and move materials, machines or products on construction sites and wharves or in factories.
Work activities: operate and drive cranes; set up and secure cranes; do regular crane maintenance checks; make sure loads are safe; look for and deal with hazards; follow ground crew instructions; check crane tires, water, oil and fuel; create plans to lift different load types
Lexical hints (may be wrong, ignore if they are): 7219 Other Mobile Plant Operators | 7119 Other Machine Operators | 7121 Crane, Hoist and Lift Operators

### T00418 — Creative writer
Also called: Writer | author | poet | novelist | playwright | dramatist | children's writer
Description: Creative writers produce original written works like books, editorial articles, screenplays and poems.
Work activities: write material for artistic or entertainment purposes; edit written materials; discuss production content and progress with others; determine presentation subjects or content; conduct research to inform art, designs, or other work; co-ordinate artistic activities; obtain copyrights or other legal permissions; promote products, activities, or organisations
Lexical hints (may be wrong, ignore if they are): 2124 Journalists and Other Writers | 4211 Child Carers | 1335 Production Managers

### T00105 — Credit analyst
Also called: Credit assessor | senior credit risk analyst | contracts and credit analyst | credit solutions specialist | senior collections analyst | lead credit analyst |...
Description: Credit analysts handle credit applications. They check customer suitability, credit and payment history and finances to decide their ability to repay loans.
Work activities: assess financial position of clients; analyse business and financial data; assess risks to business activities; examine financial records; prepare financial documents, reports and budgets; prepare contracts and other transaction documents; study market conditions and trends; give advice about finances
Lexical hints (may be wrong, ignore if they are): 5522 Credit and Loans Officers (Aus) or Finance Clerks (NZ) | 2244 Intelligence and Policy Analysts | 2247 Management and Organisation Analysts

### T00619 — Crematory operator
Also called: Crematorium worker | funeral worker
Description: Crematory operators provide cremation services for funeral homes and crematoriums. They may prepare bodies for cremation and maintain crematory equipment.
Work activities: operate cremation equipment; prepare the deceased for cremation; monitor and adjust cremation temperatures; handle caskets with care and respect; explain services to families; clean and maintain equipment; keep work areas clean and safe; keep accurate cremation records
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 7129 Other Stationary Plant Operators

### T00034 — Crop farmer and manager
Also called: Crop manager | field crop grower | flower grower | horticultural contractor | mixed crop farmer | vegetable grower | grape grower
Description: Crop farmers and managers plan and oversee plant crop production on farms and in hothouses.
Work activities: plan which crops to grow; plant seeds and check crop growth; make sure crops are watered and fertilised; manage sprinkler systems and frost protection; arrange picking, grading and transport; train and supervise workers and contractors; buy seeds, fertiliser and farm supplies; maintain and repair farm equipment
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 8412 Crop Farm Workers

### T00722 — Crop worker
Also called: Orchard worker | orchard hand | vineyard worker | pruner | market garden worker | picker
Description: Crop workers plant, grow and harvest fruit, vegetables and other crops on farms and in market gardens, orchards and vineyards.
Work activities: plant crops, trees and other plants; harvest crops, fruit and vegetables; water crops using irrigation systems; inspect plants for growth and health; package crops for transport and sale; transport crops, equipment and supplies; mark crops for sorting and tracking; sell crops
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 8414 Garden and Nursery Labourers | 8992 Deck and Fishing Hands

### T00935 — Crushing, grinding and polishing machine operator
Also called: Crusher operator | stone crusher | concrete grinder | sand blaster | quarry crusher | glass processing machine operator | concrete batching plant operator
Description: Crushing, grinding and polishing machine operators use machines to crush, grind or polish materials like glass, grain or stone.
Work activities: crush, grind and polish materials; operate machinery and equipment; place materials into processing equipment; clear machine jams; measure and weigh finished materials; test materials for quality; read material and product orders; maintain machinery and equipment
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators | 7113 Paper and Wood Processing Machine Operators

### T00372 — Curator
Also called: Art curator | art gallery and museum curator | humanities curator | curator Māori | natural science curator | exhibitions curator | New Zealand and Pacific...
Description: Curators select, organise and maintain collections of artwork and historical and valuable items for places like museums, galleries and universities.
Work activities: create exhibitions of objects and artworks; evaluate artworks and historical objects; work with artists, dealers, museums and galleries; negotiate artwork buying, borrowing and lending; plan community programmes and activities; manage the preservation of artwork; manage budgets; write articles, papers and books
Lexical hints (may be wrong, ignore if they are): 2349 Other Natural and Physical Science Professionals | 3114 Science Technicians | 4514 Gallery, Museum and Tour Guides

### T00677 — Customer service representative
Also called: Customer service rep | customer care representative | contact centre worker | call centre representative | customer enquiries representative | call centre...
Description: Customer service representatives respond to enquiries and questions, deal with complaints, provide information about products and services, take orders and process returns.
Work activities: respond to enquiries; help customers with questions and problems; explain products and services; direct customers to the right person; process payments; keep customer and payment records; prepare forms and customer documents; send updates and notices to customers
Lexical hints (may be wrong, ignore if they are): 5411 Call or Contact Centre Workers | 1492 Call or Contact Centre and Customer Service Managers | 6113 Sales Representatives

### T00079 — Customs broker
Also called: Customs agent | import-export clerk
Description: Customs brokers handle customs paperwork, taxes and duties for clients who import and export products. They also manage the transportation and storage of goods.
Work activities: prepare customs paperwork; arrange clearance and collection of goods; find cost-effective ways to transport goods; work with transport companies to track goods; give advice to transport companies about customs rules; check documents and clear goods through customs; organise insurance duties and tax payments; group goods using international tariff-coding system
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 2221 Financial Brokers | 5513 Payroll Clerks

### T00563 — Customs officer
Also called: Assistant customs officer
Description: Customs officers control and inspect goods, ships, planes and people travelling to and from New Zealand and support customs laws and regulations.
Work activities: inspect baggage, vehicles and people; check travel documents are valid; interview travellers about their activities; identify suspicious objects and vehicles; seize prohibited and dangerous items; investigate suspicious and illegal activities; detain suspected offenders; explain customs laws to travellers
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 3243 Vehicle Painters | 4117 Welfare Support Workers

### T00939 — Cutting machine operator
Also called: Concrete processing worker | stone splitter | power shear operator | concrete cutter | cutting machine operator | CNC machine operator | cutter plastics and...
Description: Cutting machine operators use machines and tools to cut materials and products like glass, concrete, stone, metal, plastic, paper or insulating material.
Work activities: cut materials using machines; run test cuts; study drawings to set up cuts; measure cut pieces; weigh finished pieces; draw guidelines on materials; monitor cutting machines; move materials using hoists
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators | 7113 Paper and Wood Processing Machine Operators

### T00723 — Dairy farm assistant
Also called: Milking assistant
Description: Dairy farm assistants help farmers with a variety of tasks, including caring for and milking cows, repairs and maintenance, and other farming activities.
Work activities: milk cows; check milk production meets farm targets; feed and care for cows and calves; manage cattle health and breeding; control pests and weeds; maintain farm machinery and vehicles; follow health and safety rules; work with vets and farm advisers
Lexical hints (may be wrong, ignore if they are): 8412 Crop Farm Workers | 5122 Practice Managers | 1335 Production Managers

### T00031 — Dairy farm manager
Description: Dairy farm managers supervise staff and oversee dairy farming operations like milking and feeding cows and monitoring animal health.
Work activities: manage the breeding and health of cows; plan and manage food for cows; oversee cow milking and feeding operations; supervise and train farm workers; test and monitor cows and herds; maintain and repair farm equipment; keep financial and farming records; follow health and safety procedures
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 8412 Crop Farm Workers

### T00933 — Dairy processing operator
Also called: Dairy factory worker | butter maker | cheese factory worker | milk processing worker | milk treater | pasteuriser operator | dairy plant operator
Description: Dairy processing operators use equipment to produce a wide range of dairy products like cheese, butter, yoghurt and milk powder.
Work activities: create dairy products; use pumps and mixing equipment; load ingredients into machines; adjust machine controls; inspect equipment before and during use; test products for quality; follow food safety and hygiene rules
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 7129 Other Stationary Plant Operators | 7212 Earthmoving Plant Operators

### T00405 — Dancer
Also called: Ballet dancer | contemporary dancer | performer | ballroom dancer | commercial dancer | jazz dancer | hip hop dancer
Description: Dancers perform choreographed routines to music using body movements to express ideas and emotions. They may perform in dance recitals, theatre productions, gigs, television shows and films.
Work activities: perform dances; learn choreography; choreograph new dances; rehearse dances; audition for roles; develop performance concepts; train others to dance; maintain fitness
Lexical hints (may be wrong, ignore if they are): 8112 Commercial Cleaners | 1335 Production Managers | 4521 Fitness Instructors

### T01061 — Data analyst
Also called: Data quality analyst | operations analyst | systems analyst | data intelligence specialist | data and insights consultant | business intelligence analyst
Description: Data analysts help organisations collect and examine data to improve an organisation's operations.
Work activities: make sure data is reliable; find useful and accurate data; analyse data trends and patterns; understand data to get insights; talk to clients about needs; prepare reports and evaluations; use data software for analysis
Lexical hints (may be wrong, ignore if they are): 2611 ICT Business and Systems Analysts | 2244 Intelligence and Policy Analysts | 2247 Management and Organisation Analysts

### T00706 — Data entry operator
Also called: Data entry administrator | data entry specialist | data entry clerk | data transcriber | word processing operator
Description: Data entry operators copy or transcribe information that is spoken or written.
Work activities: enter information into computer systems; check data for errors; organise data and documentation; keep accurate operational records; check numbers and transaction information; store files and records; provide information to people; operate office equipment
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 7119 Other Machine Operators | 5513 Payroll Clerks

### T00151 — Data scientist
Also called: Data analyst | market research analyst | business intelligence analyst | data warehouse analyst | data modeller | data steward | AI specialist
Description: Data scientists analyse and interpret data using digital tools and techniques. They extract meaning from datasets and create data reports.
Work activities: collect and organise data; assess data quality; find trends, patterns and insights from data; use computer programming code to analyse data; build statistical models; prepare data reports; create graphs, charts and infographics; present information to others
Lexical hints (may be wrong, ignore if they are): 2244 Intelligence and Policy Analysts | 2343 Environmental Scientists | 2611 ICT Business and Systems Analysts

### T00128 — Data warehousing specialist
Also called: Data warehouse designer | data warehouse engineer | data warehouse analyst | data warehouse solution architect | data warehouse business analyst | data...
Description: Data warehousing specialists manage an organisation's data warehousing activities. They may develop computer programmes, processes and procedures for data management.
Work activities: design and build data storage systems; create and improve software programs; analyse data; set data management standards; assess data quality; create process diagrams and charts; build system models; write computer programming code
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2611 ICT Business and Systems Analysts

### T00126 — Database administrator
Also called: SQL database administrator | database specialist | database manager | data administrator | data management facilitator | database adviser
Description: Database administrators manage an organisation's computer databases. They oversee troubleshooting, upgrades, data backups and security.
Work activities: manage databases; create computer system security policies; assess database performance; create data backups; improve software performance; write computer programming code; fix database problems; develop database requirements
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2621 Database and Systems Administrators, and ICT Security Specialists

### T00127 — Database architect
Also called: Database engineer | database analyst | information architect | database developer | developer programmer | database consultant | system engineer
Description: Database architects design, review and develop databases for organisations.
Work activities: design electronic databases; organise and manage data; build information system models; create modelling and simulation programs; develop database specifications; measure database performance; write technical documents; train others to use databases
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 2249 Other Information and Organisation Professionals | 2321 Architects and Landscape Architects

### T00665 — Debt collector
Also called: Repossession agent | recovery agent | field debt collector
Description: Debt collectors locate businesses or people about payment of outstanding accounts. They may collect payments or arrange legal action if payment isn't made.
Work activities: contact people about overdue payments; arrange payment plans with customers; collect payments that are owed; discuss account details with customers; check customer payment records; find information about customers; solve customer questions or complaints; keep account records up to date
Lexical hints (may be wrong, ignore if they are): 5993 Debt Collectors | 6121 Real Estate Sales Agents | 5412 Information Officers

### T00993 — Deckhand
Also called: Deck crew | deck rating | ferry hand | fishing hand | tug hand | able seafarer
Description: Deckhands help operate ships and other sailing vessels. They may handle cargo and do routine cleaning and maintenance.
Work activities: help operate ships and other vessels; handle cargo; secure boats to docks and wharves; monitor surroundings for hazards; check equipment to make sure it works; clean ship areas; maintain ship equipment; control pumps and other equipment
Lexical hints (may be wrong, ignore if they are): 8992 Deck and Fishing Hands | 3991 Boat Builders and Shipwrights | 2242 Archivists, Curators and Records Managers

### T00979 — Delivery driver
Also called: Distributor | goods deliverer | van driver | grocery deliverer | fast food delivery driver | online delivery driver | laundry driver
Description: Delivery drivers collect and deliver products and materials like food, laundry and freight to homes and businesses. They may take orders, collect payments, and load goods.
Work activities: deliver products to people; load goods onto vehicles; drive vehicles; collect payments for delivery; record delivery details; maintain delivery vehicles; clean vehicles and equipment
Lexical hints (may be wrong, ignore if they are): 7321 Delivery Drivers | 8115 Laundry Workers | 8512 Food Trades Assistants

### T00653 — Demonstrator
Also called: Brand ambassador
Description: Demonstrators display and demonstrate products and answer questions from potential customers. They may take orders and encourage retail buyers to stock the demonstrated product.
Work activities: show customers how products work; explain products and answer questions; recommend products to customers; sell products and services; give out samples and brochures; set up product displays; research products being promoted; record sales and transactions
Lexical hints (may be wrong, ignore if they are): 6391 Models and Sales Demonstrators | 6211 Sales Assistants (General) | 1421 Retail Managers

### T00537 — Dental assistant
Also called: Dental surgery assistant | orthodontic auxiliary
Description: Dental assistants help dentists with patient care and treatment. They also prepare and clean equipment, schedule appointments and give oral health care advice to patients.
Work activities: assist dentists to perform procedures; sterilise and prepare equipment; maintain medical records; use medical equipment; explain procedures to patients and whānau; prepare rooms for dental procedures; perform suctioning during dental procedures; do reception duties
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 4112 Dental Hygienists, Technicians and Therapists | 3112 Medical Technicians

### T00945 — Dental technician
Also called: Clinical dental technician
Description: Dental technicians create and repair dentures or dental appliances used to treat, replace or protect damaged, badly positioned or missing teeth.
Work activities: create dental appliances; cast moulds from patient mouth shapes; prepare material for making dental devices; place material into moulds; melt metal and plastic for shaping; place items in dental ovens; mix finishes to match tooth colour; inspect dental devices for quality
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 4112 Dental Hygienists, Technicians and Therapists | 3112 Medical Technicians
