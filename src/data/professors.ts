/** Professors at nearby universities whose work email is printed on their department's own public page.
 *  Every row was copied from that page on PROF_CHECKED. Never guess an address, and never add one from another source.
 *  Topics are shortened from the same page. Where a page lists none, the topic is left empty and the site says so. */
export const PROF_CHECKED = '2026-12-28';
export interface Dept { id: string; name: string; school: string; area: string; url: string; subj: string }
const D = (id: string, name: string, school: 'Stony Brook University' | 'Queens College', url: string, subj: string): Dept => ({ id, name, school, area: school === 'Queens College' ? 'New York City' : 'Suffolk', url, subj });
const SB = 'Stony Brook University', QC = 'Queens College', S = 'https://www.stonybrook.edu/', Q = 'https://www.qc.cuny.edu/academics/';
export const DEPTS: Dept[] = [
  D('eco', 'Ecology and Evolution', SB, S + 'ecoevo/people/faculty/', 'ecology and evolution'), D('somas', 'Marine, Atmospheric and Sustainability Sciences', SB, S + 'somas/people/', 'marine and atmospheric science'), D('hist', 'History', SB, S + 'history/people/', 'history'),
  D('geo', 'Geosciences', SB, S + 'geosciences/people/faculty.html', 'geosciences'), D('pol', 'Political Science', SB, S + 'polisci/people/faculty.html', 'political science'), D('phy', 'Physics and Astronomy', SB, S + 'physics/people/faculty.html', 'physics and astronomy'),
  D('psy', 'Psychology', SB, S + 'psychology/people/faculty.html', 'psychology'), D('cs', 'Computer Science', SB, 'https://www.cs.stonybrook.edu/people/', 'computer science'), D('biz', 'College of Business', SB, S + 'business/faculty-research/faculty-directory/', 'business'),
  D('soc', 'Sociology', SB, S + 'sociology/people/', 'sociology'), D('socj', 'Communication and Journalism', SB, S + 'socj/about/faculty-and-staff.html', 'journalism and communication'), D('ee', 'Electrical and Computer Engineering', SB, S + 'electrical/faculty/faculty-directory.html', 'electrical and computer engineering'),
  D('ams', 'Applied Mathematics and Statistics', SB, S + 'ams/faculty/', 'applied mathematics and statistics'), D('art', 'Art', SB, S + 'art/people/faculty-staff.html', 'art'), D('mech', 'Mechanical Engineering', SB, S + 'mechanical-engineering/people/faculty.html', 'mechanical engineering'),
  D('bme', 'Biomedical Engineering', SB, S + 'bme/faculty/', 'biomedical engineering'), D('phil', 'Philosophy', SB, S + 'philosophy/people/', 'philosophy'), D('anth', 'Anthropology', SB, S + 'anthropology/faculty-and-staff/', 'anthropology'), D('mat', 'Materials Science and Chemical Engineering', SB, S + 'matsci-chemeng/faculty/', 'materials science and chemical engineering'),
  D('qpsy', 'Psychology', QC, Q + 'psychology/people-faculty/', 'psychology'), D('qecon', 'Economics', QC, Q + 'economics/faculty/', 'economics'), D('qus', 'Urban Studies', QC, Q + 'us/faculty-staff/', 'urban studies'), D('qps', 'Political Science', QC, Q + 'ps/people/', 'political science'),
  D('qms', 'Media Studies', QC, Q + 'ms/people/', 'media studies'), D('qfnes', 'Family, Nutrition and Exercise Sciences', QC, Q + 'fnes/full-time-faculty/', 'nutrition and exercise science')];
export const DEPT = Object.fromEntries(DEPTS.map(d => [d.id, d])) as Record<string, Dept>;
/** dept|name|title|fields|email, before the @ when it matches the school's usual domain|topic */
const RAW = `eco|H. Resit Akçakaya|Professor|animals,climate|resit.akcakaya|applied ecology and conservation biology
eco|Liliana M. Dávalos|Professor|animals,biology|liliana.davalos|biodiversity, conservation and the family trees of species
eco|Daniel Griffith|Assistant Professor|climate,data|daniel.griffith|plant field ecology, remote sensing and geospatial modeling
eco|Sheila Kitchen|Assistant Professor|marine,biology|sheila.kitchen|marine invertebrate genomics and symbiosis
eco|Dino Martins|Research Professor|animals|dino.martins|insects, coevolution and tropical ecology
eco|Ross Nehm|Professor|education,biology|ross.nehm|science education and evolutionary biology
eco|Dianna K. Padilla|Professor|marine,animals|dianna.padilla|marine ecology
eco|Joshua Rest|Associate Professor|biology,data|joshua.rest|evolutionary genomics and bioinformatics
eco|Jordanna Sprayberry|Associate Professor|animals,psychology|jordanna.sprayberry|sensory ecology and animal behavior
eco|Yun Tao|Assistant Professor|publichealth,animals,data|yun.tao|disease ecology and movement ecology
anth|A. Catherine Markham|Associate Professor|animals|catherine.markham|the behavior of wild primates
anth|Andreas Koenig|Professor|animals|andreas.koenig|primate behavioral ecology and social evolution
anth|Amy Lu|Professor|biology,animals|amy.lu|hormones, development and reproduction
anth|Elisabeth Hildebrand|Associate Professor|humanities|elisabeth.hildebrand|archaeology in Africa and early farming
anth|Joeva Sean Rock|Assistant Professor|humanities,policy|joeva.rock|food studies, political ecology and agricultural biotechnology
anth|Darcey Evans|Assistant Professor|marine,policy,law|darcey.evans|environmental justice and ocean and coastal politics
anth|John J. Shea|Professor|humanities|john.shea|stone tools and human evolution
somas|Bassem Allam|Endowed Professor|marine,biology|bassem.allam|shellfish genomics, marine invertebrate health and aquaculture
somas|Christopher Gobler|Distinguished Professor|marine,climate|Christopher.Gobler|harmful algal blooms, ocean acidification and coastal ecosystems
somas|Yong Chen|Professor|marine,data|yong.chen.2|fisheries ecology and stock assessment
somas|Michael Frisk|Professor|marine,animals|Michael.Frisk|fish ecology and population modeling
somas|Jackie Collier|Professor|marine,biology|Jackie.Collier|phytoplankton and microbial diversity
somas|Josephine Aller|Professor|marine,biology|Josephine.Aller|seafloor ecology and marine microbiology
somas|Michael Itzkin|Assistant Professor|marine,climate,physical|michael.itzkin|coastal erosion and beach change
somas|Elaine Luo|Assistant Professor|marine,biology,data|elaine.luo|microbial oceanography and computational biology
somas|Brian Colle|Professor|climate,physical|Brian.Colle|extreme weather, coastal meteorology and forecasting
somas|Kevin Reed|Professor|climate,data,policy|kevin.reed|climate modeling, tropical cyclones and science policy
somas|Minghao Qiu|Assistant Professor|climate,publichealth,policy|minghao.qiu|air quality, and climate change and health
somas|Michael French|Associate Professor|climate,physical|michael.m.french|tornadoes, supercells and weather radar
somas|Karina Yager|Associate Professor|climate,humanities|karina.yager|climate change impacts on mountain societies
somas|Ali Farhadzadeh|Associate Professor|engineering,marine,climate|ali.farhadzadeh|coastal flooding and shoreline protection
geo|Timothy Glotch|Professor|aerospace,physical|timothy.glotch|
geo|Joel Hurowitz|Associate Professor|physical,aerospace|joel.hurowitz|
geo|William Holt|Professor|physical|william.holt|
geo|Guleed Ali|Assistant Professor|physical,climate|guleed.ali|
phy|James Lattimer|Distinguished Professor|aerospace,physical|james.lattimer|astronomy
phy|Alan Calder|Professor|aerospace,physical|alan.calder|astronomy
phy|Rosalba Perna|Professor|aerospace,physical|rosalba.perna|astronomy
phy|Michael Zingale|Professor|aerospace,physical|michael.zingale|astronomy
phy|Thomas Allison|Professor|physical|thomas.allison|atomic, molecular and optical physics
phy|Abhay Deshpande|Distinguished Professor|physical|abhay.deshpande|
cs|Aruna Balasubramanian|Associate Professor|cs|arunab@cs.stonybrook.edu|smartphone accessibility and efficient language processing
cs|Niranjan Balasubramanian|Associate Professor|cs,data|niranjan@cs.stonybrook.edu|natural language processing and information retrieval
cs|Xiaojun Bi|Professor|cs,psychology|xiaojun@cs.stonybrook.edu|human-computer interaction
cs|Tuhin Chakrabarty|Assistant Professor|cs,law|tchakrabarty@cs.stonybrook.edu|natural language processing, copyright law and AI policy
cs|Omar Chowdhury|Associate Professor|cs|omar@cs.stonybrook.edu|network security, software security and privacy
cs|Akshat Dave|Assistant Professor|cs,engineering|dave@cs.stonybrook.edu|computer vision and computational imaging
cs|Shubham Jain|Associate Professor|cs,sports,publichealth|jain@cs.stonybrook.edu|mobile sensing, wearable health and smart cities
cs|Michael Bender|Endowed Professor|cs,data|bender@cs.stonybrook.edu|algorithms and data structures
ams|Hongshik Ahn|Professor|data|Hongshik.Ahn|
ams|Estie Arkin|Professor|data|Esther.Arkin|
ams|Yuefan Deng|Professor|data,cs|Yuefan.Deng|
ams|David Green|Associate Professor|data,biology|David.Green|
ams|Jiaqiao Hu|Professor|data|Jiaqiao.Hu.1|
ee|Monica Bugallo|Professor|engineering|monica.bugallo|
ee|Alex Doboli|Professor|engineering,cs|alex.doboli|
ee|Dmitri Donetski|Associate Professor|engineering|dmitri.donetski|
mech|Dimitris Assanis|Associate Professor|engineering,trades|dimitris.assanis|
mech|Shikui Chen|Professor|engineering|shikui.chen|
mech|Jie Gao|Associate Professor|engineering|jie.gao.5|
mech|Anurag Purwar|Associate Professor|engineering,trades|anurag.purwar|
mech|Thomas Cubaud|Associate Professor|engineering|thomas.cubaud|
mat|Miriam Rafailovich|Distinguished Professor|engineering,physical|miriam.rafailovich|
mat|Alexander Orlov|Professor|engineering,climate|alexander.orlov|
mat|Sanjay Sampath|Distinguished Professor|engineering,trades|sanjay.sampath|
bme|M. Hassan Arbab|Associate Professor|medicine,engineering|hassan.arbab|
bme|Gábor Balázsi|Endowed Professor|medicine,biology|gabor.balazsi|
bme|Danny Bluestein|Distinguished Professor|medicine,engineering|danny.bluestein|
bme|Eric Brouzes|Associate Professor|medicine,biology|eric.brouzes|
bme|Congwu Du|Professor|medicine,engineering|congwu.du|
bme|Stefan Judex|Professor|medicine,sports|stefan.judex|
psy|Kristin Bernard|Psychology faculty|psychology,education|Kristin.Bernard|clinical psychology
psy|Nicholas Eaton|Psychology faculty|psychology,publichealth|Nicholas.Eaton|clinical psychology
psy|Daniel Klein|Psychology faculty|psychology,medicine|Daniel.Klein|clinical psychology
psy|Turhan Canli|Psychology faculty|psychology,medicine|Turhan.Canli|integrative neuroscience
psy|Hoi-Chung Leung|Psychology faculty|psychology,biology|Hoi-Chung.Leung|integrative neuroscience
qpsy|Claudia Brumbaugh|Psychology faculty|psychology|claudia.brumbaugh|adult attachment
qpsy|Joshua Brumberg|Psychology faculty|psychology,biology,medicine|joshua.brumberg|how the brain links sensing and movement
qpsy|Desiree Byrd|Psychology faculty|psychology,publichealth|desiree.byrd|cultural neuropsychology
qpsy|Jin Fan|Psychology faculty|psychology,data|jin.fan|cognitive neuroscience
qpsy|Emily Jones|Psychology faculty|psychology,education|emily.jones|autism and Down syndrome
soc|Jason Jeffrey Jones|Associate Professor|data,psychology|jason.jones|
soc|Rebekah Burroway|Associate Professor|publichealth,policy|rebekah.burroway|
soc|Carrie Shandra|Professor|education,policy|carrie.shandra|
socj|Zachary Dowdy|Assistant Professor of Practice|journalism|zachary.dowdy|
socj|Charles Haddad|Associate Professor|journalism|charles.haddad|
socj|Howard Schneider|Professor, Center for News Literacy|journalism,education|howard.schneider|news literacy
socj|Jonathan Sanders|Associate Professor|journalism,media|jonathan.sanders|
socj|Christine Gilbert|Assistant Professor|journalism,publichealth|christine.gilbert.1|science, health and risk communication
socj|Rick Ricioppo|Assistant Professor of Practice|journalism,media|richard.ricioppo|
biz|Sandro Brusco|Professor|finance,economics|Sandro.Brusco|finance
biz|Danling Jiang|Professor|finance|Danling.Jiang|finance
biz|Dmytro Holod|Associate Professor|finance|Dmytro.Holod|finance
biz|Gokhan Torna|Associate Professor|finance|Gokhan.Torna|finance
biz|Keval Amin|Associate Professor|finance,business|Keval.Amin|accounting
biz|Julia Bear|Professor|business,psychology|Julia.Bear|organizational behavior, strategy and entrepreneurship
biz|Richard Chan|Professor|business|Richard.Chan|organizational behavior, strategy and entrepreneurship
biz|Stacey Finkelstein|Professor|business,psychology|Stacey.Finkelstein|marketing
biz|Julie Huang|Associate Professor|business|Julie.Huang|marketing
biz|Herbert Lewis|Associate Professor|business,data|Herbert.Lewis|operations and decision analytics
qecon|Zadia Feliciano|Economics faculty|economics,business|zadia.feliciano|international trade, labor and economic development
qecon|Leticia Arroyo Abad|Economics faculty|economics,humanities|leticia.abad|economic history and political economy
qecon|Clive Belfield|Economics faculty|economics,education|clive.belfield|the economics of education
qecon|Mathew Bradbury|Lecturer|economics,finance|mathew.Bradbury|macroeconomics and government debt
qecon|Natalia Candelo-Londono|Associate Professor|economics,psychology|ncandelolondono|experimental and behavioral economics
qecon|David Gabel|Economics faculty|economics,policy,law|david.gabel|the economics of networks and public utility regulation
qecon|Luc Marest|Lecturer|economics,finance|luc.marest|financial markets, trading and international finance
qecon|Cara Marshall|Economics faculty|finance,economics|Cara.Marshall|risk management, derivatives and behavioral finance
qecon|Joan Nix|Economics faculty|economics,business|joan.nix|behavioral economics and corporate culture
pol|Leonie Huddy|Distinguished Professor|policy,psychology|leonie.huddy|
pol|Andrew Delton|Professor|policy,psychology|andrew.delton|
pol|Gallya Lahav|Professor|policy,law|gallya.lahav|
pol|Oleg Smirnov|Associate Professor|policy,climate|oleg.smirnov|
qps|Keena Lipsitz|Professor and Pre-Law Advisor|law,policy,journalism|keena.lipsitz|campaigns, elections and political communication
qps|Mona Kleinberg|Associate Professor|law,policy,psychology|mona.kleinberg|political psychology, political communication and law
qps|Peter Liberman|Professor|policy|peter.liberman|security studies and public opinion on foreign policy
qps|Alex Reichl|Professor|policy,urban|alexander.reichl|urban politics and New York City politics
qps|Jorge Antonio Alves|Associate Professor|policy|jorge.alves|social policy and development in Latin America
qps|Yan Sun|Professor|policy,law|ysun1|Chinese politics and political corruption
qus|Dwayne Baker|Associate Professor|urban,policy,trades|dwayne.baker|urban planning, transportation planning and neighborhood change
qus|Melissa Checker|Professor|urban,climate|mchecker|environmental justice and social movements
qus|Maggie Dickinson|Associate Professor|urban,publichealth,policy|maggie.dickinson|urban food systems and food policy
qus|Martin Hanlon|Associate Professor|urban,policy|martin.hanlon|public management and transportation policy
qus|Do Lee|Assistant Professor|urban,psychology|do.lee|environmental psychology and how people get around cities
qus|Sherry Baron|Professor|publichealth,medicine|sherry.baron|workers’ health and safety and environmental public health
qus|Soniya Munshi|Associate Professor|publichealth,medicine,law|Soniya.Munshi|healthcare policy and access
qus|Natalie Bump Vena|Associate Professor|law,urban,climate|natalie.vena|environmental law and policy
hist|Jennifer L. Anderson|Associate Professor|humanities|jennifer.l.anderson|
hist|Robert Chase|Associate Professor|humanities,law|robert.chase|
hist|Paul Kelton|Professor|humanities|paul.kelton|
hist|Sara Lipton|Professor|humanities,arts|sara.lipton|
phil|Harvey Cormier|Associate Professor|humanities|harvey.cormier|
phil|Megan Craig|Associate Professor|humanities,arts|megan.craig|
phil|Gary Mar|Professor|humanities,data|gary.mar|
art|Isak Berbic|Associate Professor|arts,media|Isak.Berbic|photography and media art
art|Stephanie Dinkins|Endowed Professor of Art|arts,cs|Stephanie.Dinkins|art with emerging technologies
art|Nobuho Nagasawa|Professor|arts,urban|Nobuho.Nagasawa|public art and sculpture
art|Andrew Falkowski|Assistant Professor|arts|Andrew.Falkowski|contemporary painting
art|Alex Boeschenstein|Assistant Professor|arts|Alexander.Boeschenstein|printmaking and drawing
art|Izumi Ashizawa|Associate Professor|media,arts|Izumi.Ashizawa|devised theater and performance
art|Esteban Agosin Otero|Assistant Professor|media,arts|Esteban.Agosinotero|sound art and radio
art|Linda O'Keeffe|Professor|media,arts|Linda.Okeeffe|the study of environmental and social sound
qms|Amy Herzog|Professor|media,humanities|Amy.Herzog|film, popular music and urban history
qms|Zoe Beloff|Professor|media,arts|zoe.beloff|film, projection and installation
qms|Sara Hinojos|Assistant Professor|media,humanities|sara.hinojos|film, television and representation
qms|Richard Maxwell|Professor|media,journalism|richard.maxwell|the politics and economics of global media
qms|Mara Einstein|Professor|media,business|mara.einstein|deceptive marketing
qms|Shinjoung Yeo|Associate Professor|journalism,media|shinjoung.yeo|the history of the internet and the technology industry
qfnes|Ashima Kant|Professor|publichealth,medicine|ashima.kant|nutritional epidemiology
qfnes|Ya Ching Hung|Professor|sports,medicine|yaching.hung|biomechanics and motor learning
qfnes|Anoop T. Balachandran|Associate Professor|sports,medicine|Anoop.Thozhuthungalba|exercise and physical function in older adults
qfnes|Bridget McFadden|Assistant Professor|sports|Bridget.Mcfadden|sport science, nutrition, training stress and recovery
qfnes|Norberto Quiles|Associate Professor|sports,publichealth|norberto.quilesgonzalez|exercise for people living with HIV
qfnes|Taemin Ha|Assistant Professor|sports,education|taemin.ha|physical activity for children and teenagers
qfnes|Eve Bernstein|Professor|education,sports|eve.bernstein|competitive activities in physical education
qfnes|Jihee Choi|Associate Professor|publichealth,business|Jihee.Choi|food safety training`;
export interface Prof { id: string; name: string; last: string; title: string; dept: Dept; f: string[]; email: string; topic: string }
export const PROFS: Prof[] = RAW.split('\n').map(r => { const [d, name, title, f, e, topic] = r.split('|'), dept = DEPT[d], email = (e.includes('@') ? e : `${e}@${dept.school === QC ? 'qc.cuny.edu' : 'stonybrook.edu'}`).toLowerCase(); return { id: 'prof' + email.replace(/[^a-z0-9]/g, ''), name, last: /Arroyo Abad|Agosin Otero|Bump Vena$/.test(name) ? name.split(' ').slice(-2).join(' ') : name.split(' ').pop()!, title, dept, f: f.split(','), email, topic }; });
export const PROF = Object.fromEntries(PROFS.map(p => [p.id, p])) as Record<string, Prof>;
