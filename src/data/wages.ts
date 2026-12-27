/** Figures copied from BLS Occupational Outlook Handbook text returned by web search on 27 Dec 2026.
 *  National medians. Missing values are left out on purpose: never fill one in from memory. */
export interface Wage { occ: string; pay: number; payYear: 2024 | 2025; growth?: number; growthSpan?: string; url: string }
const u = (p: string) => 'https://www.bls.gov/ooh/' + p + '.htm';
const W = (occ: string, pay: number, payYear: 2024 | 2025, url: string, growth?: number, growthSpan = '2025–35'): Wage => ({ occ, pay, payYear, url: u(url), growth, growthSpan: growth === undefined ? undefined : growthSpan });
export const WAGES: Record<string, Wage> = {
  physician: W('Physicians and surgeons', 275930, 2025, 'healthcare/physicians-and-surgeons', 4),
  nurse: W('Registered nurses', 97550, 2025, 'healthcare/registered-nurses', 6),
  vet: W('Veterinarians', 130100, 2025, 'healthcare/veterinarians', 9),
  pharmacist: W('Pharmacists', 140910, 2025, 'healthcare/pharmacists', 5),
  pt: W('Physical therapists', 102760, 2025, 'healthcare/physical-therapists', 12),
  medsci: W('Medical scientists', 103410, 2025, 'life-physical-and-social-science/medical-scientists'),
  psych: W('Psychologists', 99110, 2025, 'life-physical-and-social-science/psychologists'),
  envsci: W('Environmental scientists and specialists', 82220, 2025, 'life-physical-and-social-science/environmental-scientists-and-specialists', 6),
  geo: W('Geoscientists', 99240, 2024, 'life-physical-and-social-science/geoscientists', 3, '2024–34'),
  zoo: W('Zoologists and wildlife biologists', 72860, 2024, 'life-physical-and-social-science/zoologists-and-wildlife-biologists', 2, '2024–34'),
  biochem: W('Biochemists and biophysicists', 103650, 2024, 'life-physical-and-social-science/biochemists-and-biophysicists', 12),
  physicist: W('Physicists', 172250, 2025, 'life-physical-and-social-science/physicists-and-astronomers'),
  astronomer: W('Astronomers', 128820, 2025, 'life-physical-and-social-science/physicists-and-astronomers'),
  economist: W('Economists', 124720, 2025, 'life-physical-and-social-science/economists', 5),
  planner: W('Urban and regional planners', 89320, 2025, 'life-physical-and-social-science/urban-and-regional-planners', 4),
  aero: W('Aerospace engineers', 134960, 2025, 'architecture-and-engineering/aerospace-engineers', 8),
  mech: W('Mechanical engineers', 104110, 2025, 'architecture-and-engineering/mechanical-engineers', 9, '2024–34'),
  civil: W('Civil engineers', 99590, 2024, 'architecture-and-engineering/civil-engineers', 6),
  chemeng: W('Chemical engineers', 121860, 2024, 'architecture-and-engineering/chemical-engineers'),
  architect: W('Architects', 99280, 2025, 'architecture-and-engineering/architects'),
  engmgr: W('Architectural and engineering managers', 171270, 2025, 'management/architectural-and-engineering-managers'),
  datasci: W('Data scientists', 120230, 2025, 'math/data-scientists', 35),
  dev: W('Software developers', 135980, 2025, 'computer-and-information-technology/software-developers', 10),
  infosec: W('Information security analysts', 124910, 2024, 'computer-and-information-technology/information-security-analysts', 21),
  stat: W('Statisticians', 105650, 2025, 'math/mathematicians-and-statisticians', 10),
  mathn: W('Mathematicians', 126710, 2025, 'math/mathematicians-and-statisticians', 10),
  actuary: W('Actuaries', 130000, 2025, 'math/actuaries'),
  lawyer: W('Lawyers', 159670, 2025, 'legal/lawyers', 5),
  paralegal: W('Paralegals and legal assistants', 62890, 2025, 'legal/paralegals-and-legal-assistants', 0),
  finan: W('Financial and investment analysts', 102740, 2025, 'business-and-financial/financial-analysts', 7),
  risk: W('Financial risk specialists', 117330, 2025, 'business-and-financial/financial-analysts', 7),
  acct: W('Accountants and auditors', 83680, 2025, 'business-and-financial/accountants-and-auditors'),
  mktres: W('Market research analysts', 78760, 2025, 'business-and-financial/market-research-analysts', 7),
  reporter: W('News analysts, reporters and journalists', 60280, 2024, 'media-and-communication/reporters-correspondents-and-broadcast-news-analysts', -4, '2024–34'),
  editor: W('Editors', 75260, 2024, 'media-and-communication/editors', 1, '2024–34'),
  writer: W('Writers and authors', 72270, 2024, 'media-and-communication/writers-and-authors', 4, '2024–34'),
  hsteacher: W('High school teachers', 72040, 2025, 'education-training-and-library/high-school-teachers', 0),
  counselor: W('School and career counselors', 64330, 2025, 'community-and-social-service/school-and-career-counselors', 3),
  electrician: W('Electricians', 63190, 2025, 'construction-and-extraction/electricians', 9),
  wind: W('Wind turbine technicians', 62580, 2024, 'installation-maintenance-and-repair/wind-turbine-technicians', 50, '2024–34'),
};
export const ALL_OCC = { pay: 50980, growth: 3 };
export const REGION_FACTS = [
  { n: '$41.50', t: 'average hourly wage in the New York–Newark–Jersey City metro area, May 2025. The national average was $33.54.', s: 'BLS regional release', u: 'https://www.bls.gov/regions/northeast/news-release/occupationalemploymentandwages_newyork.htm' },
  { n: '$80,500', t: 'average annual wage across all Long Island industries in 2025.', s: 'NYS Department of Labor', u: 'https://dol.ny.gov/2025-significant-industries-long-island' },
  { n: '13', t: 'industries the state calls “significant” on Long Island. Together they hold 51% of the region’s jobs, and 11 of them grew from 2020 to 2025.', s: 'NYS Department of Labor', u: 'https://dol.ny.gov/2025-significant-industries-long-island' },
  { n: '14,300', t: 'people worked in Long Island chemical manufacturing in 2025, the region’s largest manufacturing industry.', s: 'NYS Department of Labor', u: 'https://dol.ny.gov/2025-significant-industries-long-island' },
];
