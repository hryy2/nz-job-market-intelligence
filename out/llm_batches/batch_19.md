# Crosswalk batch 19 of 29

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

Write ONLY a JSON array to `out/llm_results/batch_19.json`. No prose around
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

### T00500 — Nuclear medicine technologist
Also called: Nuclear radiographer | radioisotope technician | medical radiation technologist
Description: Nuclear medicine technologists operate imaging equipment to help diagnose and treat diseases. They also prepare radioactive substances and administer these to patients.
Work activities: operate specialist medical equipment; inject radioactive material into patients for imaging; take medical images; analyse medical images; diagnose medical conditions; explain medical procedures to patients; prepare patients for medical procedures; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2512 Medical Imaging Professionals | 2539 Other Medical Practitioners

### T00462 — Nurse practitioner
Also called: Nursing officer | rural nurse specialist | clinical nurse practitioner | nurse specialist
Description: Nurse practitioners provide general and specialist patient care, including diagnosis, treatments and consultations. They may advise patients about health care and prescribe medication.
Work activities: diagnose and treat patients; develop treatment plans; order tests for patients; analyse medical tests and images; prescribe medications; monitor patient progress; educate other medical professionals; write reports
Lexical hints (may be wrong, ignore if they are): 2543 Nurse Managers | 2539 Other Medical Practitioners | 2531 General Practitioners and Resident Medical Officers

### T01062 — Nursery grower
Also called: Nursery manager | nursery worker | greenhouse manager | greenhouse worker | nursery assistant | nursery hand
Description: Nursery growers raise plants and seedlings in nurseries and greenhouses for sale.
Work activities: grow plants from seeds and cuttings; water, feed, prune and repot plants; mix soil and make compost; maintain and use water systems; control weeds, pests and diseases; manage stock and send out plants; sell plants at garden centres; drive tractors, forklifts and trucks
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 8414 Garden and Nursery Labourers

### T01107 — Nutritionist
Also called: Registered nutritionist | clinical nutritionist | public health nutritionist | sports nutritionist | nutrition consultant | health and nutrition coach | weight...
Description: Nutritionists provide food and diet advice to improve people’s health.
Work activities: give food and diet advice; help people reach health and performance goals; assess peoples eating habits; create tailored nutrition plans; design communal nutrition programmes; monitor progress; research food and dietary requirements; work with other health professionals
Lexical hints (may be wrong, ignore if they are): 2511 Nutrition Professionals | 2544 Registered Nurses | 2253 Public Relations Professionals

### T00471 — Obstetrician and gynaecologist
Also called: OBGYN | O&G
Description: Obstetricians and gynaecologists diagnose and treat issues related to pregnancy, childbirth, fertility and the female reproductive system. They provide medical care to women before, during and after pregnancy and may perform surgery.
Work activities: see patients for specialist appointments; care for women during pregnancy and childbirth; diagnose and treat women’s health issues; prescribe medication; deliver babies; perform medical interventions; order and review medical tests; take and interpret medical images
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 4234 Special Care Workers | 2539 Other Medical Practitioners

### T00279 — Occupational health and safety adviser
Also called: Occupational health and safety coordinator | occupational health and safety officer | occupational and environmental health professional | health and safety...
Description: Occupational health and safety advisers monitor workplace risks, train employees on procedures, and record and investigate health and safety incidents.
Work activities: advise communities and workplaces on safety; monitor workplace safety risks; investigate health and safety incidents; design and run health and safety programmes; train employees; use data to evaluate processes and problems; work with specialists to plan worker care; test workplaces for environmental hazards
Lexical hints (may be wrong, ignore if they are): 2513 Occupational and Environmental Health Professionals | 2524 Occupational Therapists | 3126 Safety Inspectors

### T00280 — Occupational hygienist
Also called: Occupational hygiene technician | occupational hygiene consultant
Description: Occupational hygienists identify, evaluate and control risks to worker health from physical, chemical and biological hazards. They ensure health and safety programmes limit risks to workers.
Work activities: identify risks to workers; ensure health and safety rules are followed; make sure workers use safety equipment; test workplaces for environmental hazards; prepare medical equipment for use; research ways to improve worker health knowledge; check and restock medical supplies; prepare health records and reports
Lexical hints (may be wrong, ignore if they are): 2524 Occupational Therapists | 2513 Occupational and Environmental Health Professionals | 3112 Medical Technicians

### T00442 — Occupational therapist
Also called: OT
Description: Occupational therapists assist people with disabilities or injuries to resume everyday activities. They may provide patient care and organise rehabilitation plans.
Work activities: assess client needs; help clients develop or regain skills; plan therapy activities and treatments; track and report client progress; evaluate safety at home or work; recommend equipment or environmental adjustments; suggest lifestyle changes
Lexical hints (may be wrong, ignore if they are): 2524 Occupational Therapists | 4113 Diversional Therapists | 4116 Massage Therapists

### T00533 — Occupational therapy assistant
Also called: Therapy assistant | health assistant
Description: Occupational therapy assistants do routine tasks for occupational therapists like preparing equipment and patient treatment rooms.
Work activities: assist occupational therapists; prepare equipment and treatment rooms; show patients how to do physical exercises; help people with impairments to learn skills; run social and therapeutic activities; communicate with whānau and caregivers; work with health care professionals; support patient dignity
Lexical hints (may be wrong, ignore if they are): 2524 Occupational Therapists | 2513 Occupational and Environmental Health Professionals | 4115 Indigenous Health Workers

### T00711 — Office clerk
Also called: Office assistant | office administrator | administration assistant | team administrator | support officer | clerical officer | office junior
Description: Office clerks do clerical and administrative tasks for an organisation. They may answer phones and emails, prepare and file documents, schedule meetings and update records.
Work activities: organise meetings and take notes; create and file office documents; answer phone calls; help customers with questions and problems; process payments and collect fees; prepare invoices and banking records; manage office budgets and expenses; coordinate work with office staff
Lexical hints (may be wrong, ignore if they are): 5311 General Clerks | 5619 Other Clerical and Office Support Workers | 5121 Office Managers

### T00099 — Online merchant
Also called: Ecommerce co-ordinator | ecommerce specialist | ecommerce executive | ecommerce content specialist | ecommerce digital marketing specialist | ecommerce and...
Description: Online merchants manage an online store's products, finances and marketing through a website or ecommerce platform.
Work activities: manage online store sales; collect payments for goods and services; buy products and services; answer customer questions and deal with complaints; create marketing materials; set prices for goods and services; use data to improve sales; create images for products and websites
Lexical hints (may be wrong, ignore if they are): 2251 Advertising and Marketing Professionals | 5991 Conveyancers and Legal Executives | 1111 Chief Executives and Managing Directors

### T00148 — Operations research analyst
Also called: Operations design analyst | design analyst | standards analyst | standards adviser | decision support analyst
Description: Operations research analysts help organisations to improve business operations. They collect and examine data to resolve operational issues through software, services or products.
Work activities: collect and organise data; assess data quality; find data patterns; analyse data to find and solve problems; create scientific and mathematical models; apply mathematical and statistical techniques; develop analysis tools; suggest improvements to business operations
Lexical hints (may be wrong, ignore if they are): 4117 Welfare Support Workers | 2247 Management and Organisation Analysts | 3131 ICT Support Technicians

### T00511 — Ophthalmic medical technician
Also called: Opthalmic technician
Description: Ophthalmic medical technicians help ophthalmologists to perform eye exams, provide eye medications and show patients how to use corrective lenses.
Work activities: test patient vision; carry out eye health tests; prepare patients for examinations; collect and record test results; assist ophthalmologists and eye specialists; give patients eye drops and medications; prepare and maintain medical equipment; maintain a clean and safe clinical environment
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00483 — Ophthalmologist
Also called: Eye doctor | eye specialist | eye surgeon | ophthalmic surgeon
Description: Ophthalmologists diagnose and treat eye disorders, diseases and injuries. They perform eye surgery and may prescribe glasses and contact lenses.
Work activities: see patients for specialist appointments; test patient vision; diagnose eye conditions; order and review medical tests; treat eye disorders, diseases and injuries; perform eye surgery; prescribe medication, lenses and glasses; operate medical equipment
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00947 — Optical technician
Also called: Optical laboratory technician | contact lens technician | ophthalmic laboratory technician | optical mechanic | optical glass grinder | optical instrument...
Description: Optical technicians use specialised equipment to cut, grind and polish lenses for prescription glasses, contact lenses and other optical aids.
Work activities: shape lenses; use optical equipment; align parts to assemble glasses; measure lenses; inspect finished lenses for quality; clean lenses and finished products; repair glasses and optical devices; read work orders for lens requirements
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3212 Motor Mechanics

### T00437 — Optometrist
Description: Optometrists diagnose and treat vision problems and prescribe glasses and contact lenses. They also diagnose, monitor and treat eye diseases and conditions like glaucoma and cataracts.
Work activities: test people’s vision; analyse images and test data; prescribe glasses, lenses and other visual aids; fit glasses and other visual aids; diagnose eye diseases and conditions; create treatment plans; work with other medical professionals; educate people about eye health
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00432 — Oral and maxillofacial surgeon
Also called: Oral surgeon | oral surgery specialist | maxiofacial house surgeon
Description: Oral and maxillofacial surgeons perform surgery to treat diseases, injuries and defects of the mouth, jaw and surrounding areas.
Work activities: administer anaesthetics or sedatives to control pain; collaborate with health care professionals to plan or provide treatment; analyse patient data to determine patient needs or treatment goals; operate on patients to treat conditions; treat dental problems or diseases; treat acute illnesses, infections, or injuries; treat medical emergencies; treat chronic diseases or disorders
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 4232 Dental Assistants | 3112 Medical Technicians

### T01099 — Oral health therapist
Also called: Dental therapist | dental hygienist | oral hygienist | dental health therapist
Description: Oral health therapists check, clean and treat teeth and gums, educate about oral care, take x-rays and keep records. They may promote oral health in the community.
Work activities: check patients' oral health; identify dental diseases; create treatment plans; give advice to prevent future oral issues; educate patients on oral hygiene; perform dental treatments; take and analyse x-rays; maintain patient records
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 4112 Dental Hygienists, Technicians and Therapists | 2522 Complementary Health Therapists

### T00037 — Orchard farmer and manager
Also called: Fruit or nut grower | orchardist | orchard operations manager | fruit production manager | pipfruit grower | citrus grower | berry grower
Description: Orchard farmers and managers plan and manage fruit and nut production in orchards.
Work activities: plan and develop orchards; plant and grow trees and shrubs; train and supervise workers; organise harvesting, grading and packing of produce; arrange sale and transport of produce; make sure health and safety standards are met; keep records and prepare reports; buy machinery, equipment and farm materials
Lexical hints (may be wrong, ignore if they are): 1112 General Managers | 1399 Other Specialist Managers | 1335 Production Managers

### T00249 — Organisational psychologist
Also called: Psychologist | industrial psychologist | I-O psychologist
Description: Organisational psychologists study workplace behaviour and environments. They may help organisations improve workplace wellbeing and productivity.
Work activities: research workplace behaviour and environments; help people solve work problems; develop social or economic research methods; test how people move and think; collect information from people; develop education programmes; talk to clients to exchange information; explain psychology to people and organisations
Lexical hints (may be wrong, ignore if they are): 2723 Psychologists | 2335 Industrial, Mechanical and Production Engineers | 2323 Fashion, Industrial and Jewellery Designers

### T00433 — Orthodontist
Also called: Specialist orthodontist | dental specialist
Description: Orthodontists examine and treat teeth issues and oral cavities. They may design and create devices to straighten teeth and jaws.
Work activities: analyse data to decide patient needs or treatment goals; adjust dental devices or appliances to fit; diagnose dental conditions; examine mouth, teeth, gums, or related facial structures; communicate detailed medical information to patients and whānau; train medical providers; record patient medical histories; design oral medical devices and appliances
Lexical hints (may be wrong, ignore if they are): 4232 Dental Assistants | 4112 Dental Hygienists, Technicians and Therapists | 5412 Information Officers

### T00484 — Orthopaedic surgeon
Also called: Surgeon | general surgeon | operating surgeon | surgical registrar | surgical consultant
Description: Orthopaedic surgeons diagnose and treat injuries, disorders and diseases of the musculoskeletal system. They perform surgery, prescribe medicine and manage recovery programmes.
Work activities: diagnose musculoskeletal injuries, diseases and disorders; order and review medical tests; perform surgery; treat musculoskeletal injuries, diseases and disorders; prescribe medication; make recovery plans; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 3112 Medical Technicians | 2539 Other Medical Practitioners

### T00491 — Orthoptist
Also called: Eye physiotherapist
Description: Orthoptists diagnose and treat eye problems such as double vision and squint. They may also help people with neurological conditions that affect vision.
Work activities: test patient vision; diagnose eye conditions; make treatment plans; use specialist eye technology and equipment; take and analyse images of the eye; care for patients before and after surgery; work with other medical professionals; develop health assessment programmes
Lexical hints (may be wrong, ignore if they are): 2525 Physiotherapists | 3112 Medical Technicians | 4234 Special Care Workers

### T00946 — Orthotic and prosthetic technician
Also called: Medical appliance technician | orthopaedic technician | orthopaedic appliances repairer | orthotic technician | orthotist technician | prostethic technician |...
Description: Orthotic and prosthetic technicians build, maintain and repair medical supportive equipment like braces, artificial body parts and other medical appliances.
Work activities: build orthotic and prosthetic devices; cast moulds from patient body shapes; mark material using patterns and guides; drill holes in parts and materials; weld and join parts of devices; check device quality; repair medical devices and equipment; read work orders for device requirements
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 2539 Other Medical Practitioners | 2512 Medical Imaging Professionals

### T00515 — Orthotist and prosthetist
Also called: Orthotic and prosthetic technician | orthopaedic technologist | prosthetic specialist
Description: Orthotists and prosthetists design, measure, fit and adapt orthopaedic braces, appliances, or prosthetic body parts for patients with disabling conditions.
Work activities: examine and assess patients; design prosthetic body parts and orthopaedic braces; make prosthetic body parts and orthopaedic braces; fit prosthetic body parts and orthopaedic braces; teach people to use prostheses and orthoses; maintain and adjust prostheses and orthoses; work with other healthcare professionals; record patient medical histories
Lexical hints (may be wrong, ignore if they are): 3112 Medical Technicians | 3999 Other Miscellaneous Technicians and Trades Workers | 3114 Science Technicians

### T01081 — Osteopath
Also called: Musculoskeletal therapist | manual therapist
Description: Osteopaths help to correct abnormal physical conditions which include back and neck pain, headache, physical injuries to bones, joints and muscles, and many other physical and functional disorders.
Work activities: examine patients for problems; create treatment plans for patients; talk to patients about their health; give advice on managing pain and injuries; give patients exercises to improve health; refer patients for scans or x-rays; refer patients to specialists; assess workplaces for injury risk
Lexical hints (may be wrong, ignore if they are): 4116 Massage Therapists | 2524 Occupational Therapists | 4113 Diversional Therapists

### T00948 — Packaging machine operator
Also called: Packing operator | bottling and packaging technician | manufacturing process operator | packing operator | canning and bottling process worker | hand or...
Description: Packaging machine operators use machines to prepare manufactured products for storage or shipment. They may work on machines that pack food products.
Work activities: use machines to package products; remove packaged products from machines; monitor machines to prevent faults; clear jams and restart machines; weigh finished packs; sort products for storage and shipping; label products with identifying information; report equipment repairs and maintenance
Lexical hints (may be wrong, ignore if they are): 7119 Other Machine Operators | 8399 Other Factory Process Workers | 5321 Keyboard Operators

### T00485 — Paediatric surgeon
Also called: Children's surgeon | surgeon
Description: Paediatric surgeons perform surgery to treat illnesses, diseases and medical conditions in infants, children and adolescents.
Work activities: perform surgery on infants, children and adolescents; diagnose illnesses in infants, children and adolescents; communicate with caregivers and whānau; order and review medical tests; make treatment plans; prescribe medication; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 2535 Surgeons | 4211 Child Carers | 3112 Medical Technicians

### T00472 — Paediatrician
Also called: Paediatric registrar | neonatologist | paediatric thoracic physician
Description: Paediatricians provide medical care for infants, children and young adults. They assess, diagnose, treat and help prevent diseases, illnesses and health issues in children.
Work activities: treat infants, children and young people; examine and diagnose patients; order and review medical tests; make treatment plans; prescribe medication; communicate with caregivers, parents and whānau; teach medical students; work with other medical professionals
Lexical hints (may be wrong, ignore if they are): 2533 Specialist Physicians | 3112 Medical Technicians | 4211 Child Carers

### T00754 — Painter and decorator
Also called: Painter decorator | house painter | paperhanger | painter decorator operator | painting contractor | commercial painter | industrial painter
Description: Painters and decorators prepare surfaces and apply paint and wallpaper to walls, doors, windows and other building surfaces.
Work activities: paint walls, ceilings and other surfaces; apply wallpaper to walls and other surfaces; cut wallpaper and covering materials; prepare walls and surfaces for work; fill holes and cracks before painting; sand surfaces until smooth; protect nearby areas from paint damage; read plans and decorating instructions
Lexical hints (may be wrong, ignore if they are): 3243 Vehicle Painters | 3322 Painting Trades Workers | 8112 Commercial Cleaners
