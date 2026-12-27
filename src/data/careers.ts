import { FIELD } from './fields';
import { WAGES } from './wages';
/** One career per line: name|education|setting|what the work is|wage key (optional)
 *  Education: H high school or apprenticeship, A associate or certificate, B bachelor's, M master's, D doctorate or professional degree.
 *  Setting: o office, l lab, f field or outdoors, c clinic or hospital, s studio or stage, w workshop or site, k classroom. */
const RAW: Record<string, string> = {
medicine: `Maxillofacial surgeon|D|c|Operates on the face, jaw and mouth after injury, disease or birth differences.
Neurosurgeon|D|c|Operates on the brain, spine and nerves.|physician
Cardiologist|D|c|Diagnoses and treats heart disease.|physician
Pediatrician|D|c|Looks after children from birth to adulthood.|physician
Emergency physician|D|c|Treats whatever comes through the door, fast.|physician
Psychiatrist|D|c|Treats mental illness with medicine and therapy.|physician
Anesthesiologist|D|c|Keeps patients safe and pain-free during surgery.|physician
Oncologist|D|c|Treats people with cancer.|physician
Dermatologist|D|c|Diagnoses conditions of the skin, hair and nails.|physician
Radiologist|D|c|Reads scans to find what is wrong.|physician
Orthopedic surgeon|D|c|Repairs bones, joints and ligaments.|physician
Family physician|D|c|Provides first-line care for all ages.|physician
Obstetrician|D|c|Cares for patients through pregnancy and birth.|physician
Dentist|D|c|Protects and repairs teeth and gums.
Orthodontist|D|c|Corrects the position of teeth and jaws.
Registered nurse|B|c|Coordinates and gives day-to-day patient care.|nurse
Nurse practitioner|M|c|Examines, diagnoses and prescribes, often in primary care.
Nurse anesthetist|D|c|Gives anesthesia and monitors patients.
Midwife|M|c|Supports healthy pregnancies and births.
Physician assistant|M|c|Diagnoses and treats patients alongside physicians.
Pharmacist|D|c|Makes sure medicines are right and safe.|pharmacist
Physical therapist|D|c|Helps people regain movement.|pt
Occupational therapist|M|c|Helps people manage daily tasks after illness or injury.
Speech-language pathologist|M|c|Treats speech, language and swallowing problems.
Optometrist|D|c|Examines eyes and prescribes correction.
Paramedic|A|f|Gives emergency care outside the hospital.
Radiologic technologist|A|c|Takes the images doctors rely on.
Surgical technologist|A|c|Prepares operating rooms and assists in surgery.
Respiratory therapist|A|c|Helps patients who struggle to breathe.
Genetic counselor|M|c|Explains genetic risk to families.`,
biology: `Biomedical researcher|D|l|Studies disease to find better treatments.|medsci
Neuroscientist|D|l|Investigates how the brain and nerves work.|medsci
Geneticist|D|l|Studies genes, inheritance and variation.
Immunologist|D|l|Studies how the body defends itself.|medsci
Microbiologist|B|l|Studies bacteria, viruses and fungi.
Virologist|D|l|Studies viruses and how to stop them.|medsci
Biochemist|D|l|Studies the chemistry of living things.|biochem
Bioinformatician|M|o|Writes code to make sense of biological data.
Stem cell scientist|D|l|Works out how cells become tissues.|medsci
Cancer biologist|D|l|Studies how tumors grow and spread.|medsci
Lab technician|B|l|Runs the experiments research depends on.
Clinical research coordinator|B|c|Runs the day-to-day of medical trials.
Botanist|M|f|Studies plants and how they live.
Evolutionary biologist|D|l|Traces how species change over time.
Biotech product manager|B|o|Guides a discovery toward becoming a product.`,
publichealth: `Public health specialist|M|o|Plans programs that keep communities healthy.
Epidemiologist|M|o|Tracks how disease spreads and why.
Biostatistician|M|o|Designs and analyzes health studies.|stat
Health educator|B|f|Teaches communities about staying well.
Hospital administrator|M|o|Keeps a hospital or clinic running.
Health policy analyst|M|o|Studies which health rules work.
Environmental health inspector|B|f|Checks food, water and air for safety.
Industrial hygienist|B|f|Protects workers from hazards.
Global health program officer|M|f|Runs health programs across borders.
Community health worker|H|f|Connects neighbors with care they can trust.
Emergency preparedness planner|B|o|Gets a county ready for storms and outbreaks.
Dietitian|M|c|Helps people eat for their health.`,
psychology: `Psychologist|D|c|Studies the mind and helps people with it.|psych
Clinical psychologist|D|c|Assesses and treats mental health conditions.|psych
Neuropsychologist|D|c|Links brain injury to behavior.|psych
School psychologist|M|k|Supports students’ learning and wellbeing.|psych
Industrial-organizational psychologist|M|o|Improves how workplaces work.|psych
Forensic psychologist|D|c|Applies psychology in the courts.|psych
Marriage and family therapist|M|c|Helps couples and families through conflict.
Mental health counselor|M|c|Supports people through difficult times.
Behavior analyst|M|c|Uses evidence to change behavior, often in autism care.
Substance use counselor|B|c|Supports recovery from addiction.
Cognitive scientist|D|l|Studies thought across psychology and computing.
User researcher|B|o|Finds out how people really use products.
Art therapist|M|c|Uses making art as treatment.`,
marine: `Marine biologist|M|f|Studies ocean life, from plankton to whales.|zoo
Oceanographer|D|f|Studies how oceans move, change and store heat.|geo
Environmental scientist|B|f|Tests water, soil and air, and advises on fixes.|envsci
Ecologist|M|f|Studies how living things affect each other.|envsci
Conservation biologist|M|f|Protects species and habitats at risk.|zoo
Fisheries scientist|M|f|Keeps fish populations healthy.|zoo
Hydrologist|B|f|Studies water above and below ground.
Wildlife biologist|B|f|Studies animals where they live.|zoo
Park ranger|B|f|Protects parks and explains them to visitors.
Aquaculture farmer|H|f|Raises oysters, clams or fish, a Long Island tradition.
Environmental consultant|B|f|Helps clients assess and clean up sites.|envsci
Wetland restoration specialist|B|f|Rebuilds marshes that protect the shore.|envsci
Forester|B|f|Manages woodland for the long term.
Soil scientist|B|f|Studies the ground food grows in.`,
climate: `Climate scientist|D|l|Models how the climate is changing.
Renewable energy researcher|D|l|Improves solar, wind and storage.
Meteorologist|B|o|Forecasts weather and its risks.
Wind turbine technician|A|f|Maintains turbines on land or at sea.|wind
Solar installer|H|f|Fits and wires solar systems.
Energy analyst|B|o|Works out how to use less for less money.
Energy engineer|B|o|Designs efficient buildings and systems.
Sustainability manager|B|o|Cuts an organization’s footprint.
Climate policy analyst|M|o|Tests which climate rules work.
Grid engineer|B|o|Keeps power balanced across the network.
Nuclear engineer|B|l|Designs reactors and radiation uses.
Battery scientist|D|l|Develops materials that store energy.
Carbon accountant|B|o|Measures emissions so they can be cut.
Coastal resilience planner|M|o|Prepares towns for higher water.|planner`,
animals: `Veterinarian|D|c|Diagnoses and treats animals.|vet
Veterinary technician|A|c|Assists with exams, tests and surgery.
Zoologist|B|f|Studies animals and their habitats.|zoo
Zookeeper|B|f|Cares for animals every day of the year.
Animal behaviorist|M|f|Explains why animals do what they do.
Wildlife rehabilitator|H|f|Nurses injured wild animals back to release.
Aquarist|B|f|Keeps aquarium animals and systems healthy.
Equine specialist|A|f|Works with horses and their riders.
Animal nutritionist|M|l|Designs diets for pets or livestock.
Ornithologist|M|f|Studies birds.|zoo
Entomologist|M|l|Studies insects, including ticks and pollinators.
Shelter director|B|o|Runs an animal shelter and its people.
Service dog trainer|H|f|Trains dogs to assist people.`,
physical: `Physicist|D|l|Studies matter, energy and forces.|physicist
Chemist|B|l|Makes and tests substances.
Geologist|B|f|Reads the history written in rock.|geo
Materials scientist|M|l|Invents and tests new materials.
Particle physicist|D|l|Studies the smallest building blocks, as at Brookhaven.|physicist
Medical physicist|M|c|Makes radiation treatment accurate and safe.
Seismologist|M|f|Studies earthquakes.|geo
Volcanologist|D|f|Studies volcanoes and their risks.|geo
Paleontologist|D|f|Studies ancient life through fossils.|geo
Pharmaceutical chemist|M|l|Designs molecules that become medicines.
Forensic scientist|B|l|Analyzes evidence for investigations.
Food scientist|B|l|Makes food safer, longer-lasting or better.
Optics engineer|M|l|Designs lenses, lasers and imaging.
Accelerator operator|B|l|Runs the machines that drive big experiments.
Science policy fellow|D|o|Brings science into government.`,
aerospace: `Aerospace engineer|B|o|Designs aircraft and spacecraft.|aero
Rocket scientist|M|l|Designs propulsion and flight systems.|aero
Astronomer|D|l|Studies stars, planets and galaxies.|astronomer
Astrophysicist|D|l|Uses physics to explain the universe.|astronomer
Avionics engineer|B|l|Builds the electronics that fly the plane.
Flight test engineer|B|f|Finds an aircraft’s limits safely.|aero
Satellite engineer|B|l|Designs and tests satellites.|aero
Mission controller|B|o|Runs a spacecraft from the ground.
Aerodynamicist|M|o|Studies how air moves around things.|aero
Astronaut|M|f|Lives and works in space.
Planetary scientist|D|l|Studies other worlds.|geo
Drone engineer|B|w|Designs unmanned aircraft.|aero
Propulsion engineer|B|l|Designs engines.|aero
Aircraft technician|A|w|Inspects and repairs aircraft.`,
engineering: `Mechanical engineer|B|o|Designs machines and moving parts.|mech
Civil engineer|B|f|Designs roads, bridges and water systems.|civil
Electrical engineer|B|l|Designs circuits and power systems.
Biomedical engineer|B|l|Builds devices that help patients.
Environmental engineer|B|f|Designs systems for clean water and air.
Chemical engineer|B|l|Turns chemistry into production.|chemeng
Structural engineer|B|o|Makes sure buildings stay up.|civil
Robotics engineer|B|l|Builds machines that sense and act.
Industrial engineer|B|o|Makes complex processes run better.
Computer hardware engineer|B|l|Designs chips and devices.
Geotechnical engineer|B|f|Studies the ground before building on it.|civil
Transportation engineer|B|o|Plans safe, efficient movement.|civil
Prosthetics designer|M|w|Makes artificial limbs that fit a life.
Acoustical engineer|B|l|Designs how spaces and products sound.
Fire protection engineer|B|o|Designs buildings people can escape.
Naval architect|B|o|Designs ships and boats.
Marine engineer|B|w|Designs and runs ship systems.
Engineering manager|B|o|Leads engineers and their projects.|engmgr
Manufacturing engineer|B|w|Designs how products get made.
Water resources engineer|B|f|Manages supply, floods and storms.|civil`,
cs: `Computer scientist|M|l|Studies what computers can do and how.
AI researcher|D|l|Develops systems that learn.
Software developer|B|o|Designs and builds programs.|dev
Machine learning engineer|B|o|Puts learning models into real products.|dev
Cybersecurity analyst|B|o|Defends systems from attack.|infosec
Web developer|A|o|Builds sites and web apps.
Game developer|B|s|Makes games, from code to play.|dev
Cloud architect|B|o|Designs systems that run at scale.
Database administrator|B|o|Keeps data safe and quick to reach.
Computer vision engineer|M|l|Teaches machines to see.|dev
Human-computer interaction researcher|M|l|Studies how people and computers meet.
Product manager|B|o|Decides what gets built and why.
IT support specialist|A|o|Keeps everyone else working.
Penetration tester|B|o|Breaks in, with permission, to find weaknesses.|infosec
Quantum computing scientist|D|l|Works on computers built from quantum effects.|physicist
AI policy analyst|M|o|Works on rules for responsible AI.
Accessibility engineer|B|o|Makes software usable by everyone.|dev`,
data: `Data analyst|B|o|Turns data into answers people can use.
Data scientist|B|o|Builds models that explain or predict.|datasci
Statistician|M|o|Designs studies and measures uncertainty.|stat
Mathematician|M|o|Develops and applies mathematics.|mathn
Actuary|B|o|Prices risk for insurers and pensions.|actuary
Quantitative researcher|D|o|Builds mathematical models for markets.
Operations research analyst|B|o|Finds the best way to run things.
Cryptographer|D|o|Designs the codes that protect information.|mathn
Data engineer|B|o|Builds the pipes data moves through.
GIS analyst|B|o|Makes maps that answer questions.
Survey methodologist|M|o|Designs questions that get honest answers.
Data visualization designer|B|s|Makes numbers understandable at a glance.
Sports statistician|B|o|Finds what the box score misses.|stat`,
economics: `Economist|M|o|Studies how resources are used.|economist
Environmental economist|M|o|Measures what pollution costs and what fixes are worth.|economist
Political economist|D|o|Studies how politics and markets shape each other.|economist
Labor economist|D|o|Studies jobs, wages and work.|economist
Development economist|D|f|Studies why some places stay poor.|economist
Health economist|M|o|Studies cost and value in health care.|economist
Behavioral economist|D|o|Studies how people really decide.|economist
Econometrician|D|o|Builds the statistical tools economists use.|economist
Central bank analyst|M|o|Studies the economy for rate setters.|economist
Market research analyst|B|o|Finds out what people want and will pay for.|mktres
Urban economist|D|o|Studies housing, land and cities.|economist
Trade analyst|B|o|Tracks goods, tariffs and supply chains.
Antitrust economist|D|o|Studies competition and monopoly.|economist`,
business: `Entrepreneur|H|o|Starts and runs a business.
Marketing manager|B|o|Decides how a product reaches people.
Management consultant|B|o|Helps organizations solve problems.
Human resources manager|B|o|Hires, supports and keeps people.
Operations manager|B|o|Keeps the whole thing moving.
Supply chain manager|B|o|Gets things made and delivered.
Social entrepreneur|B|f|Builds ventures around a social problem.
Brand strategist|B|s|Shapes what a company stands for.
Public relations specialist|B|o|Manages how an organization is seen.
Event planner|B|f|Turns a date and a budget into an event.
Real estate developer|B|f|Turns land into places people use.
Restaurant owner|H|w|Runs a kitchen and a business at once.
Hotel manager|B|o|Runs a place where people stay.
Franchise owner|H|w|Runs a local branch of a larger brand.
Nonprofit director|B|o|Leads a mission on a tight budget.
E-commerce manager|B|o|Sells online and measures everything.
Sales engineer|B|f|Explains technical products to buyers.`,
finance: `Investment banker|B|o|Raises money and advises on deals.
Financial analyst|B|o|Studies companies and recommends investments.|finan
Accountant|B|o|Keeps financial records accurate.|acct
Quantitative analyst|M|o|Uses math and code to price and trade.
Portfolio manager|B|o|Decides what a fund owns.
Venture capitalist|B|o|Backs young companies early.
Financial planner|B|o|Helps families plan their money.
Risk manager|B|o|Finds what could go wrong first.|risk
Insurance underwriter|B|o|Decides what risks to cover.
Auditor|B|o|Checks that the numbers are true.|acct
Forensic accountant|B|o|Follows money through fraud cases.|acct
Loan officer|B|o|Decides who can borrow.
Trader|B|o|Buys and sells in fast markets.
Private equity associate|B|o|Buys, improves and sells companies.|finan
Tax attorney|D|o|Advises on tax law.|lawyer
Impact investor|B|o|Invests for returns and social results.|finan`,
law: `Attorney|D|o|Advises and represents clients.|lawyer
Public defender|D|o|Defends people who cannot afford a lawyer.|lawyer
Prosecutor|D|o|Brings criminal cases for the public.|lawyer
Judge|D|o|Decides cases and applies the law.
Civil rights lawyer|D|o|Fights discrimination in court.|lawyer
Environmental lawyer|D|o|Uses law to protect land, air and water.|lawyer
Corporate lawyer|D|o|Handles company deals and rules.|lawyer
Immigration lawyer|D|o|Helps people through the immigration system.|lawyer
Intellectual property lawyer|D|o|Protects inventions and creative work.|lawyer
Paralegal|A|o|Researches and prepares cases.|paralegal
Mediator|B|o|Helps people settle without a trial.
Court reporter|A|o|Makes the official record.
Court interpreter|B|o|Makes sure everyone is understood.
Detective|A|f|Investigates crimes.
Probation officer|B|f|Supports and supervises people after court.
Compliance officer|B|o|Makes sure an organization follows the rules.
Legal aid director|D|o|Runs free legal help.|lawyer`,
policy: `Public policy researcher|M|o|Studies whether policies work.
Political scientist|D|o|Studies power, voting and institutions.
Diplomat|B|f|Represents a country abroad.
Legislative aide|B|o|Helps an elected official make decisions.
Campaign manager|B|f|Runs an election campaign.
City manager|M|o|Runs a local government day to day.
Intelligence analyst|B|o|Turns scattered information into judgment.
Lobbyist|B|o|Argues for a cause with lawmakers.
Budget analyst|B|o|Decides what public money can do.
Elected official|H|f|Represents a community.
Speechwriter|B|o|Finds the words for someone else’s ideas.
International aid worker|B|f|Delivers help in a crisis.
Community organizer|H|f|Helps people act together.
Grant writer|B|o|Wins money for good work.
Military officer|B|f|Leads service members.
Foreign policy analyst|M|o|Studies conflict and cooperation between states.`,
urban: `Architect|B|s|Designs buildings.|architect
Urban planner|M|o|Shapes how a town grows.|planner
Urban development specialist|B|f|Turns plans into built projects.|planner
Landscape architect|B|s|Designs parks and outdoor spaces.
Transportation planner|M|o|Plans how people get around.|planner
Interior designer|B|s|Designs rooms that work and feel right.
Historic preservationist|M|f|Saves buildings worth keeping.
Housing policy analyst|M|o|Works on where people can afford to live.
Surveyor|B|f|Measures land precisely.
Cartographer|B|o|Makes maps.
Construction manager|B|w|Runs a building site.
Sustainable building consultant|B|o|Makes buildings use less.
Geographer|M|f|Studies places and the people in them.
Parks director|B|o|Runs a town’s public spaces.
Lighting designer|B|s|Designs with light.`,
journalism: `Journalist|B|f|Finds, checks and tells the news.|reporter
Investigative reporter|B|f|Uncovers what someone would rather hide.|reporter
Data journalist|B|o|Finds stories in numbers.|reporter
Editor|B|o|Makes writing clearer and truer.|editor
Broadcast journalist|B|s|Reports on air.|reporter
Science writer|B|o|Explains research to everyone.|writer
Author|H|s|Writes books.|writer
Copywriter|B|s|Writes to persuade.|writer
Technical writer|B|o|Writes instructions that work.
Podcast producer|B|s|Shapes audio stories.
Fact-checker|B|o|Makes sure it is true.|editor
Photojournalist|B|f|Tells the news in pictures.
Foreign correspondent|B|f|Reports from abroad.|reporter
Publisher|B|o|Decides what gets into print.
Screenwriter|H|s|Writes films and shows.|writer
Social media editor|B|o|Brings reporting to where people are.`,
humanities: `Professor|D|k|Teaches and researches at a university.
Historian|M|o|Studies the past through evidence.
Museum curator|M|s|Chooses and explains what a museum shows.
Archivist|M|o|Preserves records for the future.
Linguist|D|o|Studies how language works.
Translator|B|o|Carries meaning between written languages.
Anthropologist|M|f|Studies how people live.
Archaeologist|M|f|Digs up and interprets the past.
Philosopher|D|k|Works on questions evidence alone cannot settle.
Librarian|M|k|Connects people with knowledge.
Ethicist|D|o|Advises on hard moral choices.
Sociologist|M|o|Studies how societies work.
Clergy member|M|f|Leads and supports a faith community.
Genealogist|H|o|Traces family histories.
Cultural program officer|B|o|Funds and runs cultural work.`,
arts: `Graphic designer|B|s|Communicates with type and image.
Industrial designer|B|s|Designs the products people use.
UX designer|B|s|Designs how software feels to use.
Illustrator|H|s|Draws for books, brands and screens.
Animator|B|s|Makes drawings and models move.
Art director|B|s|Leads the look of a project.
Fine artist|H|s|Makes original work.
Photographer|H|f|Makes pictures for art or clients.
Fashion designer|B|s|Designs clothing.
Art conservator|M|l|Repairs and protects artworks.
Medical illustrator|M|s|Draws anatomy for doctors and patients.
Game artist|B|s|Creates the worlds of games.
Jewelry designer|H|w|Designs and makes jewelry.
Exhibit designer|B|s|Designs museum experiences.
Ceramic artist|H|w|Makes work in clay.
Art teacher|B|k|Teaches making and looking.`,
media: `Film director|B|s|Leads the making of a film.
Film editor|B|s|Finds the story in the footage.
Cinematographer|B|s|Decides how a film looks.
Musician|H|s|Performs, records and teaches.
Composer|B|s|Writes music.
Music therapist|B|c|Uses music as treatment.
Sound engineer|A|s|Records and mixes sound.
Actor|H|s|Performs on stage and screen.
Stage manager|B|s|Runs the show from the wings.
Theater director|B|s|Leads a production.
Choreographer|H|s|Creates dance.
Dancer|H|s|Performs dance.
Producer|B|s|Gets a project funded and finished.
Set designer|B|s|Builds the world of a play.
Music teacher|B|k|Teaches people to play and listen.
Video producer|B|s|Makes video for clients and causes.
Radio host|H|s|Keeps listeners company.`,
education: `High school teacher|B|k|Teaches a subject to teenagers.|hsteacher
Elementary teacher|B|k|Teaches young children everything.
Special education teacher|B|k|Adapts teaching to each student.
School counselor|M|k|Guides students through school and beyond.|counselor
Principal|M|k|Leads a school.
Social worker|M|f|Helps people through hard circumstances.
Curriculum designer|M|o|Plans what and how students learn.
Instructional technologist|M|o|Makes technology useful for learning.
Education researcher|D|o|Studies what helps people learn.
Early childhood educator|A|k|Teaches the youngest learners.
ESL teacher|B|k|Teaches English to new speakers.
College admissions officer|B|o|Reads applications and meets students.
Youth program director|B|f|Runs programs for young people.
Child life specialist|B|c|Helps children cope with hospital.
Museum educator|B|f|Teaches with objects.
STEM outreach coordinator|B|f|Brings science to new audiences.`,
sports: `Athletic trainer|M|f|Prevents and treats athletes’ injuries.
Coach|B|f|Develops players and teams.
Sports medicine physician|D|c|Treats active people.|physician
Exercise physiologist|B|c|Uses exercise as treatment.
Strength and conditioning coach|B|f|Builds power and resilience.
Sports agent|B|o|Represents athletes.
Sport manager|B|o|Runs teams, venues and events.
Sports journalist|B|f|Covers games and the people in them.|reporter
Sports analyst|B|o|Finds an edge in the data.
Sport psychologist|D|c|Trains the mental side of performance.|psych
Physical education teacher|B|k|Teaches movement and health.
Recreation director|B|f|Runs community sport and play.
Biomechanist|M|l|Studies the mechanics of movement.
Referee|H|f|Keeps the game fair.
Personal trainer|H|f|Helps people get stronger.`,
trades: `Electrician|H|w|Wires buildings and fixes faults.|electrician
Plumber|H|w|Installs and repairs water and gas systems.
Carpenter|H|w|Builds with wood.
HVAC technician|A|w|Keeps buildings warm, cool and ventilated.
Welder|H|w|Joins metal, on land or underwater.
Automotive technician|A|w|Diagnoses and repairs vehicles.
Airline pilot|B|f|Flies passengers or cargo.
Air traffic controller|A|o|Keeps aircraft safely apart.
Chef|H|w|Runs a kitchen.
Firefighter|H|f|Responds to fires and emergencies.
Boat builder|H|w|Builds and repairs boats.
Machinist|H|w|Makes precise metal parts.
Elevator technician|H|w|Installs and repairs elevators.
Lineworker|H|f|Restores power, often after storms.
Farmer|H|f|Grows food, as on the North Fork.
Winemaker|B|f|Turns grapes into wine.
Heavy equipment operator|H|f|Moves earth on building sites.
Ship captain|A|f|Commands a vessel.`,
};
export const EDU: Record<string, string> = { H: 'High school, training or apprenticeship', A: 'Certificate or associate degree', B: 'Bachelor’s degree', M: 'Master’s degree', D: 'Doctorate or professional degree' };
export const SETTING: Record<string, string> = { o: 'Office', l: 'Lab', f: 'Out in the field', c: 'Clinic or hospital', s: 'Studio or stage', w: 'Workshop or site', k: 'Classroom or campus' };
export interface Career { id: string; name: string; field: string; edu: string; setting: string; desc: string; wage?: string }
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const CAREERS: Career[] = Object.entries(RAW).flatMap(([field, txt]) => txt.trim().split('\n').map(l => {
  const [name, edu, setting, desc, wage] = l.split('|');
  return { id: slug(name), name, field, edu, setting, desc, wage };
}));
export const CAREER = Object.fromEntries(CAREERS.map(c => [c.id, c])) as Record<string, Career>;
export const wageOf = (c: Career) => (c.wage ? WAGES[c.wage] : undefined);
/** Educational route in words. Generic by degree level, specific by field. */
export function route(c: Career): string[] {
  const f = FIELD[c.field], m = f.majors.slice(0, 3).join(', ');
  const hs = `In high school: ${f.subjects.slice(0, 3).join(', ')}, plus one project you can show.`;
  switch (c.edu) {
    case 'H': return [hs, 'After graduation: paid training, an apprenticeship, a portfolio or a small start of your own. A degree is optional.', 'Then: experience, any license the work requires, and a reputation.'];
    case 'A': return [hs, 'After graduation: a certificate or two-year program. Nassau, Suffolk and other community colleges are common starting points.', 'Then: certification or licensing where required.'];
    case 'B': return [hs, `College: a four-year degree. Common majors include ${m}.`, 'Along the way: internships, and people who can speak for your work.'];
    case 'M': return [hs, `College: a bachelor’s degree, often in ${m}.`, 'Then: usually a master’s degree, sometimes after a few years of work.'];
    default: return [hs, `College: a bachelor’s degree, often in ${m}.`, c.field === 'medicine' ? 'Then: professional school, exams and supervised training. For physicians, residency follows.' : c.field === 'law' ? 'Then: law school and the bar exam.' : 'Then: a doctorate or professional degree, usually with several years of research or supervised practice.'];
  }
}
