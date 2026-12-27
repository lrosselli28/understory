/** Public and selected private high schools. Coordinates mark the town, not the building.
 *  name|town|county|lat,lon . Students can add any school that is missing. */
const RAW = `Amityville Memorial|Amityville|Suffolk|40.68,-73.42
Babylon|Babylon|Suffolk|40.70,-73.33
Bay Shore|Bay Shore|Suffolk|40.73,-73.25
Bayport-Blue Point|Bayport|Suffolk|40.74,-73.05
Bellport|Brookhaven|Suffolk|40.78,-72.93
Brentwood|Brentwood|Suffolk|40.78,-73.25
Bridgehampton|Bridgehampton|Suffolk|40.94,-72.30
Center Moriches|Center Moriches|Suffolk|40.80,-72.79
Centereach|Centereach|Suffolk|40.87,-73.08
Central Islip|Central Islip|Suffolk|40.79,-73.20
Cold Spring Harbor|Cold Spring Harbor|Suffolk|40.86,-73.45
Commack|Commack|Suffolk|40.84,-73.28
Comsewogue|Port Jefferson Station|Suffolk|40.92,-73.06
Connetquot|Bohemia|Suffolk|40.76,-73.12
Copiague|Copiague|Suffolk|40.68,-73.39
Deer Park|Deer Park|Suffolk|40.76,-73.32
East Hampton|East Hampton|Suffolk|40.96,-72.20
East Islip|Islip Terrace|Suffolk|40.75,-73.18
Eastport-South Manor|Manorville|Suffolk|40.86,-72.80
Greenport|Greenport|Suffolk|41.10,-72.36
Half Hollow Hills East|Dix Hills|Suffolk|40.80,-73.33
Half Hollow Hills West|Dix Hills|Suffolk|40.79,-73.37
Hampton Bays|Hampton Bays|Suffolk|40.87,-72.52
Harborfields|Greenlawn|Suffolk|40.87,-73.36
Hauppauge|Hauppauge|Suffolk|40.83,-73.21
Huntington|Huntington|Suffolk|40.87,-73.41
Islip|Islip|Suffolk|40.73,-73.21
John H. Glenn|East Northport|Suffolk|40.86,-73.33
Kings Park|Kings Park|Suffolk|40.89,-73.25
Lindenhurst|Lindenhurst|Suffolk|40.69,-73.37
Longwood|Middle Island|Suffolk|40.88,-72.94
Mattituck|Mattituck|Suffolk|40.99,-72.54
Miller Place|Miller Place|Suffolk|40.95,-73.00
Mount Sinai|Mount Sinai|Suffolk|40.95,-73.03
Newfield|Selden|Suffolk|40.87,-73.04
North Babylon|North Babylon|Suffolk|40.73,-73.32
Northport|Northport|Suffolk|40.90,-73.34
Patchogue-Medford|Medford|Suffolk|40.82,-73.00
Pierson|Sag Harbor|Suffolk|41.00,-72.29
Port Jefferson (Earl L. Vandermeulen)|Port Jefferson|Suffolk|40.95,-73.07
Riverhead|Riverhead|Suffolk|40.92,-72.66
Rocky Point|Rocky Point|Suffolk|40.95,-72.93
Sachem East|Farmingville|Suffolk|40.84,-73.04
Sachem North|Lake Ronkonkoma|Suffolk|40.83,-73.12
Sayville|Sayville|Suffolk|40.74,-73.08
Shelter Island|Shelter Island|Suffolk|41.07,-72.34
Shoreham-Wading River|Shoreham|Suffolk|40.95,-72.90
Smithtown East|St. James|Suffolk|40.87,-73.16
Smithtown West|Smithtown|Suffolk|40.85,-73.22
Southampton|Southampton|Suffolk|40.89,-72.39
Southold|Southold|Suffolk|41.06,-72.43
Walt Whitman|Huntington Station|Suffolk|40.84,-73.40
Ward Melville|East Setauket|Suffolk|40.93,-73.10
West Babylon|West Babylon|Suffolk|40.71,-73.36
West Islip|West Islip|Suffolk|40.71,-73.29
Westhampton Beach|Westhampton Beach|Suffolk|40.81,-72.63
William Floyd|Mastic Beach|Suffolk|40.78,-72.85
Wyandanch Memorial|Wyandanch|Suffolk|40.75,-73.36
St. Anthony’s|South Huntington|Suffolk|40.82,-73.40
St. John the Baptist|West Islip|Suffolk|40.71,-73.30
The Stony Brook School|Stony Brook|Suffolk|40.92,-73.13
Baldwin|Baldwin|Nassau|40.66,-73.61
Bethpage|Bethpage|Nassau|40.75,-73.48
Calhoun (Sanford H.)|Merrick|Nassau|40.66,-73.55
Carle Place|Carle Place|Nassau|40.75,-73.61
Clarke (W. Tresper)|Westbury|Nassau|40.74,-73.57
Division Avenue|Levittown|Nassau|40.73,-73.53
East Meadow|East Meadow|Nassau|40.72,-73.56
East Rockaway|East Rockaway|Nassau|40.64,-73.67
Elmont Memorial|Elmont|Nassau|40.70,-73.71
Farmingdale|Farmingdale|Nassau|40.73,-73.44
Floral Park Memorial|Floral Park|Nassau|40.72,-73.70
Freeport|Freeport|Nassau|40.66,-73.58
Garden City|Garden City|Nassau|40.73,-73.64
Glen Cove|Glen Cove|Nassau|40.86,-73.63
Great Neck North|Great Neck|Nassau|40.80,-73.73
Great Neck South|Great Neck|Nassau|40.77,-73.72
Hempstead|Hempstead|Nassau|40.71,-73.62
Herricks|New Hyde Park|Nassau|40.76,-73.67
Hewlett (George W.)|Hewlett|Nassau|40.64,-73.70
Hicksville|Hicksville|Nassau|40.77,-73.52
Island Trees|Levittown|Nassau|40.73,-73.51
Jericho|Jericho|Nassau|40.79,-73.54
Kennedy (John F.), Bellmore|Bellmore|Nassau|40.66,-73.53
Kennedy (John F.), Plainview|Plainview|Nassau|40.78,-73.47
Lawrence|Cedarhurst|Nassau|40.62,-73.73
Locust Valley|Locust Valley|Nassau|40.88,-73.60
Long Beach|Lido Beach|Nassau|40.59,-73.62
Lynbrook|Lynbrook|Nassau|40.66,-73.67
MacArthur (General Douglas)|Levittown|Nassau|40.72,-73.50
Malverne|Malverne|Nassau|40.68,-73.67
Manhasset|Manhasset|Nassau|40.79,-73.70
Massapequa|Massapequa|Nassau|40.68,-73.47
Mepham (Wellington C.)|Bellmore|Nassau|40.67,-73.54
Mineola|Mineola|Nassau|40.75,-73.64
New Hyde Park Memorial|New Hyde Park|Nassau|40.73,-73.69
North Shore|Glen Head|Nassau|40.83,-73.62
Oceanside|Oceanside|Nassau|40.64,-73.64
Oyster Bay|Oyster Bay|Nassau|40.87,-73.53
Plainedge|North Massapequa|Nassau|40.71,-73.47
Port Washington (Paul D. Schreiber)|Port Washington|Nassau|40.83,-73.69
Roosevelt|Roosevelt|Nassau|40.68,-73.59
Roslyn|Roslyn Heights|Nassau|40.79,-73.64
Seaford|Seaford|Nassau|40.67,-73.49
Sewanhaka|Floral Park|Nassau|40.71,-73.71
South Side|Rockville Centre|Nassau|40.66,-73.64
Syosset|Syosset|Nassau|40.82,-73.50
Uniondale|Uniondale|Nassau|40.70,-73.59
Valley Stream Central|Valley Stream|Nassau|40.67,-73.70
Valley Stream North|Franklin Square|Nassau|40.69,-73.69
Valley Stream South|Valley Stream|Nassau|40.65,-73.71
Wantagh|Wantagh|Nassau|40.68,-73.51
West Hempstead|West Hempstead|Nassau|40.70,-73.65
Westbury|Old Westbury|Nassau|40.77,-73.59
Wheatley|Old Westbury|Nassau|40.78,-73.61
H. Frank Carey|Franklin Square|Nassau|40.71,-73.67
Chaminade|Mineola|Nassau|40.74,-73.64
Friends Academy|Locust Valley|Nassau|40.88,-73.61
Holy Trinity|Hicksville|Nassau|40.76,-73.51
Kellenberg Memorial|Uniondale|Nassau|40.71,-73.59
Portledge School|Locust Valley|Nassau|40.88,-73.59
Sacred Heart Academy|Hempstead|Nassau|40.71,-73.64
Stuyvesant|Manhattan|New York City|40.72,-74.01
Bronx High School of Science|Bronx|New York City|40.88,-73.89
Brooklyn Technical|Brooklyn|New York City|40.69,-73.98
Townsend Harris|Flushing|New York City|40.73,-73.82
Benjamin N. Cardozo|Bayside|New York City|40.75,-73.76
Francis Lewis|Fresh Meadows|New York City|40.74,-73.79
Midwood|Brooklyn|New York City|40.63,-73.96
Staten Island Technical|Staten Island|New York City|40.57,-74.12
Scarsdale|Scarsdale|Westchester|40.99,-73.79
White Plains|White Plains|Westchester|41.02,-73.75
Yonkers|Yonkers|Westchester|40.96,-73.88
New Rochelle|New Rochelle|Westchester|40.93,-73.79
Stamford|Stamford|Connecticut|41.06,-73.53
Greenwich|Greenwich|Connecticut|41.04,-73.61
Millburn|Millburn|New Jersey|40.73,-74.32
Montclair|Montclair|New Jersey|40.82,-74.21`;
export interface School { id: string; name: string; town: string; county: string; lat: number; lon: number }
export const SCHOOLS: School[] = RAW.split('\n').map(l => {
  const [name, town, county, ll] = l.split('|'); const [lat, lon] = ll.split(',').map(Number);
  return { id: (name + '-' + town).toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: /School|Academy|Science$/.test(name) ? name : name + ' High School', town, county, lat, lon };
});
/** Categories used to spot what a school already has and what it lacks. */
export const CLUB_KINDS: [string, RegExp, string[]][] = [
  ['Science and research', /science|research|bio|chem|physics|olympiad|astro/i, ['biology', 'physical', 'aerospace', 'medicine']],
  ['Technology and engineering', /robot|cod|comput|engineer|tsa|stem|cyber|maker/i, ['engineering', 'cs', 'aerospace']],
  ['Business and economics', /deca|fbla|business|econ|invest|finance|fed/i, ['business', 'finance', 'economics']],
  ['Debate, law and government', /debate|mock|model un|mun|government|council|politic|law/i, ['law', 'policy']],
  ['Environment', /environment|green|eco|marine|garden|climate|sustain/i, ['marine', 'climate', 'animals']],
  ['Health and wellbeing', /health|medical|hosa|sadd|mental|peer|wellness/i, ['medicine', 'publichealth', 'psychology']],
  ['Writing and media', /newspaper|journal|yearbook|literary|podcast|magazine|broadcast|film/i, ['journalism', 'media', 'humanities']],
  ['Arts and performance', /art|drama|theat|music|band|choir|chorus|orchestra|dance|photo/i, ['arts', 'media', 'urban']],
  ['Service', /key club|service|volunteer|honor|interact|buddies|unicef|red cross|habitat/i, ['education']],
  ['Languages and culture', /language|spanish|french|italian|latin|culture|asian|black|latino|muslim|jewish|heritage/i, ['humanities']],
  ['Math', /math|stat|chess/i, ['data']],
];
export const COMMON_CLUBS = ['Science Club', 'Science Olympiad', 'Science Research', 'Robotics', 'Coding Club', 'Math Team', 'DECA', 'FBLA', 'Mock Trial', 'Debate', 'Model UN', 'Student Government', 'Key Club', 'National Honor Society', 'School Newspaper', 'Yearbook', 'Literary Magazine', 'Art Club', 'Drama Club', 'Band or Orchestra', 'Chorus', 'Environmental Club', 'Medical or HOSA Club', 'SADD', 'Best Buddies', 'Red Cross Club', 'Spanish Club', 'Investment Club', 'Photography Club', 'Varsity sport'];
