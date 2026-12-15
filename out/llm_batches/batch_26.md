# Crosswalk batch 26 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_26.json`. No prose around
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

### T00539 — Sterilising technician
Also called: Sterile supply technician | central sterile services technician | hospital instrument sterilising technician | sterilising technology worker | CSSD | medical...
Description: Sterilising technicians prepare, sterilise, install and clean laboratory or health care equipment. They may do routine laboratory tasks and operate equipment.
Work activities: maintain medical and laboratory equipment and instruments; clean medical and laboratory equipment; prepare medical and laboratory equipment for use; use medical and laboratory equipment; make sure equipment is working well; monitor and maintain stock levels; assemble and install equipment and instruments
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T01120 — Stockperson
Also called: Stock person | senior stockperson | senior piggery stockperson | stock unit manager
Description: Stockpersons look after animals on livestock farms. They feed, breed and observe the health of the animals.
Work activities: check and observe animal health; feed animals; weigh animals; gather together and move animals; keep records of animals; operate farm machinery; maintain and clean work areas; create livestock reports
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### T00736 — Stonemason
Also called: Monumental mason | marble mason | stone wall builder | stone layer | stone cutter | masonry cutter | headstone maker
Description: Stonemasons work with stone to build or repair buildings, fittings, walls and paving, and to create monuments.
Work activities: cut stone and masonry materials; install stone walls and structures; use tools like hammers, mallets and chisels; spread mortar between stone pieces; align stones into correct positions; spread concrete for stone foundations; smooth stone surfaces and edges; mark cutting lines on stone
Lexical hints (may be wrong, ignore if they are): 3991 Boat Builders and Shipwrights | 3512 Butchers and Smallgoods Makers | 7111 Clay, Concrete, Glass and Stone Processing Machine Operators

### T01017 — Storeperson
Also called: Contract warehousing worker | contract warehousing manager | inventory control manager | warehouse manager | warehouse worker
Description: Storepersons receive, check, store and send out goods from a business or organisation.
Work activities: receive and unpack goods; check goods for quality; keep track of stock quantities; take and process orders; pack and send out orders; create invoices and update records; use forklifts and pallet jacks
Lexical hints (may be wrong, ignore if they are): 7411 Storepersons | 1112 General Managers | 1399 Other Specialist Managers

### T00856 — Structural metal fabricator and fitter
Also called: Heavy fabricator | structural steel fabricator
Description: Structural metal fabricators and fitters make large metal components for use in construction and engineering. They may fit and assemble components to build structures like bridges or tunnels.
Work activities: cut metal pieces to required sizes; weld parts together; grind welds and edges smooth; lift large components using cranes; inspect finished components; assemble large componenents; read plans to understand build requirements; maintain machines and equipment
Lexical hints (may be wrong, ignore if they are): 3232 Metal Fitters and Machinists | 8217 Structural Steel Construction Workers | 3223 Structural Steel and Welding Trades Workers

### T00027 — Supply chain manager
Also called: Supply chain supervisor | supply and distribution manager | supply chain and procurement manager | goods clearance manager | supply chain operations manager |...
Description: Supply chain managers oversee activities related to an organisation's products and services, including production, purchasing, warehousing and distribution of products.
Work activities: manage records of products and resources; research and identify new suppliers; build relationships and negotiate with suppliers; make transportation changes for sustainability; develop operating strategies, plans and procedures; analyse data to guide decisions; estimate labour requirements for operations; develop organisational goals and objectives
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1336 Supply, Distribution and Procurement Managers

### T00528 — Support worker
Also called: Community worker | caregiver | carer | home support worker | disabilities services officer | family support worker | residential care officer
Description: Support workers help and support disabled, ill, injured or elderly people with basic activities like eating, personal hygiene and household tasks.
Work activities: help elderly, disabled, ill or injured people; deliver meals and help people eat; help people shower and with basic hygiene; assist people with their needs and mobility; give emotional support to people; develop plans for programmes and services; support and communicate with whānau and caregivers; support patient dignity
Lexical hints (may be wrong, ignore if they are): 4518 Other Personal Service Workers | 4117 Welfare Support Workers | 4233 Nursing Support and Personal Care Workers

### T01056 — Surgeon
Also called: General surgeon | cardiothoracic surgeon | neurosurgeon | orthopaedic surgeon | otolaryngologist | paediatric surgeon | plastic or reconstructive surgeon
Description: Surgeons consult with patients and operate on people to treat and manage disease and injuries.
Work activities: perform and oversee surgeries; decide if surgery is needed for patients; give advice to patients about recovery; monitor patients in hospital; provide care after surgery; discuss patient care with other medical staff; keep patient records; train medical students
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 3112 Medical Technicians | 4234 Special Care Workers

### T00524 — Surgical assistant
Also called: Registered nurse first surgical assistant | oral surgical assistant | operating room nurse | operating theatre nurse | theatre nurse
Description: Surgical assistants help surgeons with tasks like sterilising, making or closing surgical incisions and applying dressings.
Work activities: assist surgeons during operations; sterilise and prepare surgical equipment; operate on patients to treat conditions; prepare patients for operations; care for patients after operations; communicate with caregivers and whānau; work with other health professionals; monitor medical supplies and surgical equipment
Lexical hints (may be wrong, ignore if they are): 2543 Nurse Managers | 2544 Registered Nurses | 2542 Nurse Educators and Researchers

### T00681 — Survey interviewer
Also called: Interviewer | poll interviewer | field interviewer | market researcher
Description: Survey interviewers ask people questions over the phone, in person or online. They may use the collected information for market research, census data, medical studies and other purposes.
Work activities: ask people survey questions; collect information from survey participants; record survey answers; check survey data for mistakes; enter survey information into databases; organise survey data and records; answer phone calls for surveys; code survey information for analysis
Lexical hints (may be wrong, ignore if they are): 5615 Survey Interviewers | 2542 Nurse Educators and Researchers | 5523 Insurance, Money Market and Statistical Clerks

### T00248 — Survey researcher
Also called: Survey manager | research interviewer | questionnaire designer | insights researcher | census supervisor | field interviewer | research data analyst
Description: Survey researchers plan, develop and conduct surveys for social and consumer research, and analyse and interpret the results. They may supervise survey teams.
Work activities: plan social sciences research; create surveys; conduct research on social issues; collect information from people; record operational data; share information with clients; lead research projects; prepare reports and presentations
Lexical hints (may be wrong, ignore if they are): 5615 Survey Interviewers | 1112 General Managers | 1399 Other Specialist Managers

### T00214 — Survey technician
Also called: Surveyor | land surveyor | survey technician | field assistant | aerial survey technician | cadastral surveyor
Description: Survey technicians use surveying equipment to collect geographical information. They analyse data to prepare maps, reports and plans.
Work activities: survey land and water areas; work out exact locations from data; create maps, reports and plans; use computer software, applications and systems; check mathematical calculations; check designs and plans; explain projects; make sure work meets quality standards
Lexical hints (may be wrong, ignore if they are): 5615 Survey Interviewers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00159 — Surveyor
Also called: Cadastral surveyor | land surveyor | geodetic surveyor | engineering surveyor | hydrographic surveyor
Description: Surveyors measure property and land boundaries using specialist equipment. They may provide data for engineering or construction projects and create maps.
Work activities: survey and monitor land and seabeds; map land title surveys and set boundaries; check accuracy of records and measurements; make maps, plans and charts of land and seabeds; map out location and layout of structures; report on survey data to clients and councils; discuss projects with local authorities and iwi; ensure proposals follow council district plans
Lexical hints (may be wrong, ignore if they are): 2339 Other Engineering Professionals | 1332 Engineering Managers | 7123 Engineering Production Workers

### T00002 — Sustainability manager
Also called: Head of sustainability | environmental manager | sustainability director | land and water manager | environmental policy manager | chief officer of environment...
Description: Sustainability managers oversee the sustainability strategy for a company or organisation so that it has sustainable business practices that reduce its environmental impact.
Work activities: develop sustainable policies and practices; make sure environmental laws are followed; identify opportunities for environmental projects; check how well sustainability programmes work; run community and engagement activities; train staff on sustainability practices; prepare progress and impact reports; research new technologies for sustainability
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2724 Social Professionals

### T00098 — Sustainability specialist
Also called: Sustainability consultant | sustainability officer | environmental and sustainability manager | sustainability and climate change adviser | environmental...
Description: Sustainability specialists manage issues and develop sustainable solutions to reduce an organisation's effect on the environment and improve efficiency.
Work activities: manage environmental impacts of organisations; develop sustainable business strategies and practices; check environmental goals and progress; assess cost of products, projects and services; set business rules and guidelines; advise on business and environmental matters; prepare financial reports and budgets; write reports on business sustainability
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2343 Environmental Scientists

### T00129 — Systems administrator
Also called: Data and systems support administrator | ICT systems administrator | technical services administrator | systems engineer | financial services manager |...
Description: Systems administrators manage an organisation's data communications networks. They may review, install and maintain computer and communications hardware, software, networks and server systems.
Work activities: maintain hardware, software, network and server systems; manage data communication networks; write security policies; fix hardware and software problems; assess system performance; test new computer systems; write system recovery plans; organise and store data
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1351 ICT Managers | 1399 Other Specialist Managers

### T00902 — Tailor and dressmaker
Also called: Custom sewer | sewing machinist | seamstress | garment technician
Description: Tailors and dressmakers design, make, alter and repair clothing.
Work activities: make clothing to customer requirements; alter clothing to improve fit; sew clothing; measure fabric; cut fabric pieces to shape; adjust fabric during garment making; trim excess fabric; repair damaged clothing and fabrics
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00068 — Talent agent
Also called: Booking agent | talent manager | sports agent | literary agent | artist manager | model agent | talent acquisition agent
Description: Talent agents represent their clients to employers. They may provide legal advice, negotiate contracts and organise performance schedules and travel arrangements.
Work activities: find and sign talent for jobs; work with artists, musicians, actors and other talent; manage talent's career and opportunities; negotiate contracts and talent fees; arrange auditions and interviews; communicate with clients; plan and organise events; promote talent and events
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1332 Engineering Managers

### K00007 — Tāmoko artist
Also called: Moko artist | Māori tattoo artist | Māori tattooist
Description: Tāmoko artists use traditional and modern tools and methods to apply Māori symbols and patterns onto people’s skin to represent their ancestry and personal journey.
Work activities: do research to inform moko designs; inform the recipient and whānau about the moko process, from concepts to aftercare; set up the moko working space and equipment; perform karakia before, during and after the moko process; draw original moko and transfer onto recipient’s skin; outline and shade the moko design using ink and different needles; maintain hygiene and a clean working environment; manage appointments and schedules
Lexical hints (may be wrong, ignore if they are): 5211 Personal Assistants | 4518 Other Personal Service Workers | 5999 Other Miscellaneous Clerical and Administrative Workers

### T01053 — Tattoo artist
Also called: Tattooist | permanent make-up artist | body artist | tā moko artist | medical tattoo artist | cosmetic tattoo artist
Description: Tattoo artists use sterilised skin-piercing equipment and ink or jewellery to decorate people’s skin.
Work activities: tattoo clients using needles; design and copy images for tattoos; make stencils for tattooing; clean and sterilise skin and equipment; follow health and safety rules; explain tattooing practices to clients; help clients pick tattoo designs
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00114 — Tax agent
Also called: Tax adviser | tax consultant | tax accountant | tax administrator | tax specialist | tax analyst | tax manager
Description: Tax agents provide tax advice and prepare tax returns for people and small businesses.
Work activities: help clients with tax returns; make sure taxes are paid correctly; give advice about taxes; review tax records; help businesses and people understand tax laws; fix mistakes in tax returns and payments; talk to Inland Revenue about tax issues; remind clients about tax deadlines
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2211 Accountants

### T00985 — Taxi driver
Also called: Cab driver | ride-share driver
Description: Taxi drivers drive vehicles to transport passengers from a pick-up point to a desired location. They may load and unload luggage and collect payment.
Work activities: drive passengers safely to their destination; help passengers with luggage and boarding; collect payments from passengers; calculate trip costs; maintain cars and vans; clean cars and vans; communicate with passengers; follow road and vehicle safety rules
Lexical hints (may be wrong, ignore if they are): 7321 Delivery Drivers | 7213 Forklift Drivers | 7331 Truck Drivers

### K00009 — Te ao haka specialist
Also called: Kapa haka teacher | kapa haka tutor | te ao haka expert | Māori performing arts director | performance producer | te ao haka practitioner
Description: Te ao haka specialists use kapa haka to engage people in Māori culture, language and traditional practices.
Work activities: research performance subjects and locations; develop performance content with others; train others in performance techniques; teach and support group tikanga, values and styles; plan and lead wānanga and training activities; direct and coordinate artistic activities; identify and encourage self-awareness and self-expression; encourage development of creative performance abililties
Lexical hints (may be wrong, ignore if they are): 2492 Private Tutors and Teachers | 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers

### K00010 — Te reo Māori translator
Also called: Language translator | written translator
Description: Te reo Māori translators translate written text from the Māori language to English and from English to te reo Māori so that it keeps the meaning in the original language.
Work activities: work with clients to understand translation requirements; schedule work to deadlines; translate written text for clients; research and edit translations for accuracy; research relevant language resources for translations; work with experts to develop Māori language terms; research current industry trends and resources; research current translation tools and writing styles
Lexical hints (may be wrong, ignore if they are): 2231 Human Resource Professionals | 1323 Human Resource Managers | 5994 Human Resource Clerks

### T00378 — Teacher aide
Also called: Teaching assistant | education support worker | education aide | teacher's aide
Description: Teacher aides support teachers and students in the classroom and may help students with special needs.
Work activities: help teachers to plan and teach; support students to learn; encourage students; support students with different needs; create and organise teaching resources; discuss student progress with caregivers and whānau; help students to use technology; set up and tidy classrooms
Lexical hints (may be wrong, ignore if they are): 4221 Education Aides | 1344 Other Education Managers | 4117 Welfare Support Workers

### T00364 — Teacher of English to speakers of other languages
Also called: ESOL teacher | English language teacher
Description: Teachers of English to speakers of other languages (ESOL) teach people from non-English speaking backgrounds how to speak, read and write English.
Work activities: plan and teach English lessons; develop educational games and activities; assess language skills and set learning goals; set and mark student work; change teaching methods for different learners; encourage students; maintain student records; practice conversational skills with students
Lexical hints (may be wrong, ignore if they are): 2412 Primary School Teachers | 2414 Secondary School Teachers | 2492 Private Tutors and Teachers

### T00650 — Technical sales representative
Also called: Technical sales consultant | technical sales engineer | sales engineer | product sales specialist | equipment sales specialist | computer sales representative
Description: Technical sales representatives sell and promote goods for wholesalers and manufacturers of medical, scientific, engineering and electronic products.
Work activities: sell medical, scientific, engineering and electronic products; contact potential customers; explain technical products and services; research customer needs; answer customer questions; negotiate prices and sales terms; prepare quotes and cost estimates; process sales and orders
Lexical hints (may be wrong, ignore if they are): 2254 Technical Sales Representatives | 6113 Sales Representatives | 6211 Sales Assistants (General)

### T00416 — Technical writer
Also called: Technical process writer | technical content writer | information designer | finance writer | ICT technical writer | report writer | technical communicator
Description: Technical writers develop and write instruction manuals, user guides and other technical documents so they can be easily understood.
Work activities: compile technical information or documentation; edit written materials; maintain records, documents, or other files; determine presentation subjects or content; research new technologies; write informational material; design layouts for print publications; review details of technical drawings or specifications
Lexical hints (may be wrong, ignore if they are): 5412 Information Officers | 1322 Finance Managers | 1351 ICT Managers

### T00125 — Telecommunications engineer
Also called: Network engineer | telecommunications field engineer | communications engineer | fibre optics transmission engineer | network design engineer | network engineer
Description: Telecommunications engineers design, build and test telecommunications networks and systems.
Work activities: build, test and repair equipment; create computer system security policies; train users of new equipment; research new technologies and methods; work with others on projects; keep up with industry trends; plan resources for information technology projects; analyse project data
Lexical hints (may be wrong, ignore if they are): 2631 Computer Network Professionals | 3424 Telecommunications Trades Workers | 2333 Electrical Engineers

### T00833 — Telecommunications line mechanic
Also called: Telecommunications linesworker | telecommunications cable jointer | telephone linesperson and installer | transmission line mechanic | telecommunications cable...
Description: Telecommunications line mechanics install, test, service and repair telecommunications cables and networking equipment like fibre optics.
Work activities: install telecommunication cables and networking equipment; inspect equipment for problems; repair communication lines; test equipment to check it works; measure signal strength and equipment performance; adjust equipment for performance; explain equipment use to customers; follow health and safety rules
Lexical hints (may be wrong, ignore if they are): 3424 Telecommunications Trades Workers | 3212 Motor Mechanics | 3421 Airconditioning and Refrigeration Mechanics
