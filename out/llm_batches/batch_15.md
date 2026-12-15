# Crosswalk batch 15 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_15.json`. No prose around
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

### T00419 — Interpreter and translator
Also called: Sign language interpreter | court interpreter | interpreter | translator | language translator
Description: Interpreters and translators convert different forms of spoken, signed or written language into other languages.
Work activities: translate information for others; compile technical information or documentation; conduct research to inform art, designs, or other work; verify accuracy of data; provide educational information to the public; edit written materials; train others on work processes; confer with clients to determine needs
Lexical hints (may be wrong, ignore if they are): 5992 Court and Legal Clerks | 5412 Information Officers | 2253 Public Relations Professionals

### T00701 — Inventory specialist
Also called: Inventory coordinator | systems and inventory specialist | purchasing and inventory specialist | weighbridge operator
Description: Inventory specialists weigh, measure and check materials, supplies, products and equipment and keep records of them.
Work activities: measure item weights and quantities; keep track of supplies, products and equipment; order supplies, products and equipment; check items for damage and defects; make sure orders are correct; share inventory information with workers; coordinate work with warehouse staff; record inventory information
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 5321 Keyboard Operators | 5911 Purchasing and Supply Logistics Clerks

### T00106 — Investment analyst
Also called: Investor | equities analyst | equities dealer | equity analyst | senior investment analyst | investor relations advisor | investment manager
Description: Investment analysts examine investment and financial data to forecast economic conditions and help organisations make decisions about investments.
Work activities: study data to find investments; research market trends and investment options; check risks before making investment choices; write reports about investment opportunities; give advice about investing money; monitor investment performance; meet with clients to discuss investments; use computer models to predict trends
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2222 Financial Dealers

### T00017 — Investment fund manager
Also called: Financial investment manager | investment manager | investment director | portfolio manager | funds manager | investment officer | investment consultant
Description: Investment fund managers provide financial advice and invest and manage money and property for clients to create income and profit.
Work activities: manage and invest money to create wealth; provide financial advice to clients; assess and manage financial risks; make decisions about investments; manage financial forecasting and planning; monitor and report on financial trends; make sure policies and laws are followed; manage and support finance teams
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 2223 Financial Investment Advisers and Managers

### K00011 — Iwi chief executive
Also called: Iwi CEO | iwi chief executive officer | iwi general manager | Māori relationships manager
Description: Iwi CEOs lead iwi organisations. They plan strategies and honour the Māori values of tikanga, whakapapa and kawa. They build external relationships to ensure the wellbeing, growth and success of iwi members.
Work activities: represent the cultural needs of iwi members; plan and guide economic and cultural strategies; uphold Māori values when making decisions; develop and implement policies; manage finances for iwi; build relationships with other iwi and government partners; support the health and wellbeing of iwi members; lead and support iwi staff
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1111 Chief Executives and Managing Directors

### T00943 — Jeweller
Also called: Goldsmith | manufacturing jeweller | silversmith | jewellery manufacturer | jewellery designer | jewellery maker
Description: Jewellers design, make, adjust, repair and value jewellery, gold, silver and other precious metals or gems.
Work activities: design jewellery; repair jewellery; value jewellery; select metal and gemstones; cut materials into shape; align parts to assemble pieces; combine parts together; smooth edges and surfaces
Lexical hints (may be wrong, ignore if they are): 2323 Fashion, Industrial and Jewellery Designers | 3512 Butchers and Smallgoods Makers | 2324 Graphic and Web Designers, and Illustrators

### T01084 — Joiner
Also called: Joinery machinist | wood joiner | timber joiner | aluminium joiner | door joiner | joinery apprentice | joinery finisher
Description: Joiners use timber and board products to make fittings for buildings, like cabinets, doors, window frames and stairs.
Work activities: discuss clients' requirements and provide quotes; draw diagrams and plans for clients; make items like cabinets, doors and window frames; measure, cut, assemble, sand and finish materials; fit finished products in homes and businesses; select construction materials; apply decorative finishes; install safety or support equipment
Lexical hints (may be wrong, ignore if they are): 8394 Timber and Wood Process Workers | 3312 Carpenters and Joiners | 3321 Floor Finishers

### T00412 — Journalist
Also called: Columnist | reporter | reviewer | writer | multimedia journalist
Description: Journalists research and write stories and report news events and issues for broadcast, print, web and digital media. They may interview people as part of their investigative work.
Work activities: write informational material; report news to the public; co-ordinate reporting or editing activities; determine presentation subjects or content; analyse information obtained from news sources; gather information for news stories; coordinate logistics for productions or events; develop professional relationships or networks
Lexical hints (may be wrong, ignore if they are): 2124 Journalists and Other Writers | 2612 Multimedia Specialists and Web Developers | 2491 Education Advisers and Reviewers

### T00303 — Judge
Also called: District court judge | high court judge | supreme court judge | employment court judge | Māori land court judge | chief justice | magistrate
Description: Judges oversee trials and legal proceedings in court and make decisions on matters of law in criminal and civil cases.
Work activities: make decisions in legal cases; direct courtroom activities; prepare written legal decisions; conduct research to help decision making; hold hearings to investigate legal issues; serve court ordered documents; decide which evidence may be used; give legal guidance to juries
Lexical hints (may be wrong, ignore if they are): 5992 Court and Legal Clerks | 1111 Chief Executives and Managing Directors | 2332 Civil Engineering Professionals

### T00300 — Judge's clerk
Also called: Judge's assistant | judge's secretary | judge's associate
Description: Judge's clerks assist judges in court with research and writing legal documents.
Work activities: prepare and write legal documents; research legal information; document legal proceedings; clarify information with court staff; find legal information and precedents; give legal process information to people; direct courtroom activities; coordinate legal schedules
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5212 Secretaries | 5513 Payroll Clerks

### K00004 — Kaitiaki ranger
Also called: Kaitiaki whenua | ranger | DOC ranger | environmental conservationist
Description: Kaitiaki rangers restore and maintain natural resources on whenua Māori.
Work activities: plan and develop local environmental projects; do research to gather data on ecosystems; analyse and monitor environmental whenua Māori trends; consult with environmental and cultural experts; develop environmental plans, strategies and projects; work to restore and protect natural resources; operate vehicles, heavy machinery and technology; develop and deliver educational climate change programmes
Lexical hints (may be wrong, ignore if they are): 2343 Environmental Scientists | 2513 Occupational and Environmental Health Professionals | 2231 Human Resource Professionals

### K00005 — Kaupapa Māori researcher
Also called: Māori researcher | indigenous researcher | researcher
Description: Kaupapa Māori researchers use kaupapa Māori methods and mātauranga Māori to collect, analyse, and communicate information. They work with communities to explore issues, innovate solutions, solve problems and predict trends and need in areas important to Māori.
Work activities: plan and lead wānanga and engagement processes; apply kaupapa Māori frameworks to data analysis; identify data and evidence to measure research impacts; maintain knowledge of Aotearoa history and current affairs; consult with cultural and research topic experts; prepare and communicate scientific and technical reports; advise on kaupapa Māori and other research frameworks; protect and promote kaupapa Māori research
Lexical hints (may be wrong, ignore if they are): 4115 Indigenous Health Workers | 2542 Nurse Educators and Researchers | 5412 Information Officers

### T00590 — Kitchenhand
Also called: Kitchen assistant | kitchen steward | catering assistant | dishwasher | dish hand
Description: Kitchenhands clean dishes, kitchen areas, food preparation equipment and utensils. They may help prepare food.
Work activities: clean kitchen equipment and areas; wash and dry dishes; restock serving stations; store kitchen supplies; help prepare food if needed; move food, equipment and supplies; package food and supplies; take out rubbish
Lexical hints (may be wrong, ignore if they are): 8513 Kitchenhands | 8992 Deck and Fishing Hands | 3126 Safety Inspectors

### T01139 — Laboratory technician
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 2346 Medical Laboratory Scientists

### T00753 — Lagger
Also called: Industrial insulation installer | pipe lagger | mechanical insulation worker
Description: Laggers attach insulating materials to pipes, ducts, boilers, mechanical systems and equipment.
Work activities: install insulation on pipes and equipment; remove old or damaged insulation materials; measure insulation for correct fitting; cut insulation materials to correct sizes; prepare surfaces before installing insulation; apply protective coatings and sealants; choose appropriate insulation materials; install metal covers over insulation
Lexical hints (may be wrong, ignore if they are): 2335 Industrial, Mechanical and Production Engineers | 8214 Insulation and Home Improvement Installers | 3125 Mechanical Engineering Draftspersons and Technicians

### T00157 — Landscape architect
Also called: Landscaper | parks and open spaces designer | urban landscape designer | garden designer | landscape designer | landscape planner | senior landscape architect
Description: Landscape architects plan, design and advise on the construction of urban, rural, residential and public landscapes. They may manage and conserve natural or heritage landscapes and parks.
Work activities: design landscapes and outdoor spaces; discuss designs with clients; draw maps and technical plans; use software to create models; visit project sites and facilities; analyse geographic data; oversee engineers and builders; manage the environmental impact of projects
Lexical hints (may be wrong, ignore if they are): 2321 Architects and Landscape Architects | 2326 Urban and Regional Planners | 8414 Garden and Nursery Labourers

### T01117 — Landscaper
Also called: Landscape gardener | landscape maintenance person | gardener
Description: Landscapers create and maintain parks, gardens and outdoor spaces. They give advice on plants, pest control and environmental sustainability.
Work activities: plant trees, shrubs and hedges; install outdoor lighting and garden features; install irrigation and drainage systems; do earthworks to prepare sites; build fences, walls and paths; maintain and care for plants and lawns; give advice on pest management; use heavy machinery and equipment
Lexical hints (may be wrong, ignore if they are): 3622 Gardeners | 2321 Architects and Landscape Architects | 2343 Environmental Scientists

### T00875 — Lathe operator
Also called: Turn operator | CNC lathe operator | screw machine tool setter | CNC machinist | metal lathe tradesperson | metal spinning lathe operator | metal working lathe...
Description: Lathe operators use lathe and turning machines to turn, bore, thread and form metal or plastic materials like wire or rods.
Work activities: use lathe and turning machines; form metal and plastic materials; set up lathe machines; monitor machines; calculate sizes and cutting measurements; measure finished materials; grind materials for smooth finishes; programme machine settings
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 3232 Metal Fitters and Machinists | 5321 Keyboard Operators

### T00896 — Laundry worker and drycleaner
Also called: Laundry processor | drycleaning production assistant | ironer
Description: Laundry workers and dry cleaners operate washing and drycleaning machines and equipment to clean clothes, sheets and similar items. They may iron or press items.
Work activities: clean laundry for customers; calculate cleaning costs; write down cleaning instructions; label and sort items to be cleaned; check clothes for stains or damage; mix chemicals for cleaning or treatment; operate drycleaning, washing and drying machines; iron, fold and pack clean laundry
Lexical hints (may be wrong, ignore if they are): 8115 Laundry Workers | 1335 Production Managers | 7123 Engineering Production Workers

### T00299 — Lawyer
Also called: Solicitor | barrister | legal counsel | attorney | patent attorney | prosecutor | defence lawyer
Description: Lawyers advise and represent clients in legal matters. They also do research, prepare legal documents and defend clients in criminal or civil court proceedings.
Work activities: give legal advice to clients; prepare for court cases; represent clients in court; draft legal documents; review contracts and agreements; research legal cases; resolve disputes through discussion; negotiate settlement terms and amounts for clients
Lexical hints (may be wrong, ignore if they are): 2713 Solicitors | 2712 Judicial and Other Legal Professionals | 5992 Court and Legal Clerks

### T00379 — Learning support assistant
Also called: Early intervention specialist | special needs teacher aide | education support worker
Description: Learning support assistants help teachers to educate and support students with learning, emotional or physical disabilities.
Work activities: help teachers plan and teach; support students with disabilities; modify teaching materials for student needs; set up and tidy learning areas; encourage students; create technology-based learning materials; help develop learning programmes; find and create learning resources
Lexical hints (may be wrong, ignore if they are): 4221 Education Aides | 1344 Other Education Managers | 4117 Welfare Support Workers

### T00899 — Leather worker
Also called: Cutter | leather cutter | leather goods maker | leather upholsterer
Description: Leather workers make and repair leather goods like shoes, clothing, saddlery, luggage and upholstery.
Work activities: make leather goods; repair leather goods; cut leather pieces to required shapes; align leather parts for assembly; adjust pieces during assembly; use sewing machines for stitching; attach buckles, straps and decorative fittings; trim excess material from finished items
Lexical hints (may be wrong, ignore if they are): 3512 Butchers and Smallgoods Makers | 7119 Other Machine Operators | 6213 Motor Vehicle and Vehicle Parts Salespersons

### T00304 — Legal executive
Also called: Paralegal | legal assistant
Description: Legal executives research and prepare cases for lawyers, file legal documents and may provide legal advice.
Work activities: assist lawyers in legal proceedings; research materials for legal cases; prepare legal documents and contracts; give legal advice to clients; communicate with other law professionals; guide property sales and purchases; prepare wills; set up trust funds
Lexical hints (may be wrong, ignore if they are): 5991 Conveyancers and Legal Executives | 2712 Judicial and Other Legal Professionals | 5992 Court and Legal Clerks

### T00703 — Legal secretary
Also called: Legal administrator | personal assistant
Description: Legal secretaries prepare and file legal documents and correspondence. They may assist with legal research.
Work activities: prepare legal documents and forms; schedule appointments and meetings; answer phone calls and questions; check documents for accuracy and mistakes; record information about legal cases; send legal documents and information; gather client information; prepare contracts and legal paperwork
Lexical hints (may be wrong, ignore if they are): 5212 Secretaries | 5211 Personal Assistants | 2712 Judicial and Other Legal Professionals

### T00374 — Librarian
Also called: Knowledge analyst | cataloguer | customer service librarian | research librarian | assistant librarian | school librarian | learning and digital services...
Description: Librarians manage databases and physical resources like books, documents and media publications for customers to borrow. They purchase, catalogue and circulate library materials and assist customers.
Work activities: help people find books and information; lend books and other resources to people; teach people to use technology; organise books and information; order and catalogue books and resources; maintain a welcoming community environment; host community and cultural events; develop and host educational programmes
Lexical hints (may be wrong, ignore if they are): 2246 Librarians | 1343 School Principals | 4518 Other Personal Service Workers

### T00375 — Library assistant
Also called: Library worker | library shelver | library coordinator | circulation desk assistant | cataloguing clerk
Description: Library assistants sort and organise books and other materials and help people use library resources.
Work activities: lend books and other resources to people; help people find books and information; organise books and information; maintain computer equipment and software; help people use library equipment; maintain a welcoming community environment; assist in research; maintain records
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5513 Payroll Clerks | 5511 Accounting Clerks

### T00570 — Lifeguard
Also called: Pool lifeguard | life guard | lifesaver | rescuer | beach patroller
Description: Lifeguards watch and supervise people in pools and at beaches and lakes to keep them safe in the water. They may rescue swimmers in trouble, give first aid and teach water safety.
Work activities: watch swimmers at pools and beaches; keep swimmers safe; save people in danger; give first aid; check water is safe for swimming; teach water safety skills; talk to swimmers about rules; set up rescue gear
Lexical hints (may be wrong, ignore if they are): 4422 Security Officers and Guards | 3126 Safety Inspectors | 2242 Archivists, Curators and Records Managers

### T00775 — Lift technician
Also called: Elevator repair person | lift engineer | lift mechanic
Description: Lift technicians install, maintain and repair lift and escalator systems.
Work activities: install lifts and escalators; repair lifts and escalators; inspect electrical systems for faults; maintain lift machinery and equipment; replace worn or damaged lift parts; install electrical parts and wiring; read plans and technical specifications; find equipment needing repairs or replacement
Lexical hints (may be wrong, ignore if they are): 2333 Electrical Engineers | 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers

### T00425 — Lighting technician
Also called: Light technician | lighting designer | lighting operator | lighting assistant | theatre lighting technician
Description: Lighting technicians set up and control lights and related equipment used for television, film, photography and live productions and events.
Work activities: set up still or video cameras or related equipment; attach equipment extensions or accessories; calibrate equipment to specifications; gather information about work conditions or locations; select and set up lights and equipment; test performance of electrical, electronic, mechanical, or integrated systems or equipment; load materials or equipment; unload materials or equipment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T00832 — Line mechanic
Also called: Maintenance line mechanic | transmission line mechanic | distribution line mechanic | electrical lines worker | lines worker | cable jointer | technical cable...
Description: Line mechanics install, maintain and repair overhead or underground power lines and electricity transformers. They may replace or service street lights and install poles.
Work activities: repair power lines and electricity transformers; inspect electrical equipment; test electrical systems; control power connections during maintenance; align equipment during installation; work from elevated work platforms; climb poles and structures for repairs; operate heavy machinery
Lexical hints (may be wrong, ignore if they are): 3422 Electrical Distribution Trades Workers | 2333 Electrical Engineers | 3212 Motor Mechanics
