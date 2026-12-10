/* РАЗБОРКА — 400 дополнительных машин (включая современные 2010–2027).
   Формат: id|brand|name|y0|y1|region|body|hp|accel|priceK|gen */
(function (root) {
  'use strict';

  const RAW = `
lada_granta|Лада|Granta|2011|2027|ru|sedan|87|12.5|240|I
lada_vesta|Лада|Vesta|2015|2027|ru|sedan|106|11.2|420|I
lada_niva_legend|Лада|Niva Legend|1977|2027|ru|suv|83|19.0|260|I
lada_niva_travel|Лада|Niva Travel|2020|2027|ru|suv|80|19.5|300|I
lada_largus|Лада|Largus|2012|2027|ru|wagon|106|13.5|330|I
lada_xray|Лада|XRAY|2015|2022|ru|hatch|106|11.5|350|I
lada_priora|Лада|Priora|2007|2018|ru|sedan|98|12.0|200|I
lada_kalina|Лада|Kalina|2004|2018|ru|hatch|98|12.5|180|I
lada_2110|Лада|2110|1995|2007|ru|sedan|92|12.8|150|I
lada_21099|Лада|21099|1994|2004|ru|sedan|80|13.0|90|I
lada_2107|Лада|2107|1982|2012|ru|sedan|72|17.0|45|I
lada_2106|Лада|2106|1976|2006|ru|sedan|75|17.5|40|I
lada_2105|Лада|2105|1979|2010|ru|sedan|70|18.5|38|I
lada_2101|Лада|2101|1970|1988|ru|sedan|62|19.0|30|I
lada_2103|Лада|2103|1972|1984|ru|sedan|70|18.0|33|I
lada_2108|Лада|2108|1984|2003|ru|hatch|65|15.5|50|I
lada_2109|Лада|2109|1987|2006|ru|hatch|72|16.0|60|I
lada_2114|Лада|2114|2001|2013|ru|hatch|81|14.0|150|I
lada_2115|Лада|2115|1997|2012|ru|sedan|81|13.5|170|I
lada_4x4|Лада|4x4|1977|2027|ru|suv|83|19.0|280|I
gaz_volga24|ГАЗ|Волга 24|1970|1986|ru|sedan|95|14.0|220|I
gaz_3102|ГАЗ|3102|1981|2008|ru|sedan|105|13.5|240|I
gaz_31105|ГАЗ|31105|2004|2009|ru|sedan|130|11.0|300|I
gaz_gazelle_next|ГАЗ|Газель Next|2013|2027|ru|van|120|14.0|900|I
gaz_sobol|ГАЗ|Соболь|1998|2027|ru|van|110|15.0|700|I
uaz_469|УАЗ|469|1972|2011|ru|suv|75|25.0|180|I
uaz_hunter|УАЗ|Hunter|2003|2027|ru|suv|112|20.0|450|I
uaz_patriot|УАЗ|Patriot|2005|2027|ru|suv|150|15.0|800|I
moskvich_3|Москвич|3|2022|2027|ru|suv|150|10.5|1100|I
aurus_senat|Aurus|Senat|2018|2027|ru|sedan|598|6.0|18000|I
toyota_corolla|Toyota|Corolla|1966|2027|jp|sedan|140|9.5|900|XII
toyota_camry|Toyota|Camry|1982|2027|jp|sedan|249|8.0|1800|XV70
toyota_crown|Toyota|Crown|1955|2027|jp|sedan|240|7.5|1500|XVI
toyota_mark2|Toyota|Mark II|1968|2004|jp|sedan|220|6.8|900|X
toyota_chaser|Toyota|Chaser|1977|2001|jp|sedan|280|6.0|1100|X100
toyota_supra|Toyota|Supra|1978|2002|jp|coupe|330|4.6|3200|A80
toyota_gr86|Toyota|GR86|2021|2027|jp|coupe|235|6.3|1900|ZN8
toyota_gr_yaris|Toyota|GR Yaris|2020|2027|jp|hatch|261|5.5|2000|GXPA16
toyota_celica|Toyota|Celica|1970|2006|jp|coupe|200|7.0|800|T230
toyota_mr2|Toyota|MR2|1984|2007|jp|coupe|200|6.8|900|SW20
toyota_rav4|Toyota|RAV4|1994|2027|jp|suv|199|8.1|1900|XA50
toyota_land_cruiser|Toyota|Land Cruiser|1951|2027|jp|suv|415|6.7|4500|J300
toyota_prado|Toyota|Land Cruiser Prado|1984|2027|jp|suv|282|8.5|3000|J150
toyota_hilux|Toyota|Hilux|1968|2027|jp|pickup|204|10.7|1700|VIII
toyota_prius|Toyota|Prius|1997|2027|jp|hatch|196|6.7|1300|XW60
toyota_alphard|Toyota|Alphard|2002|2027|jp|van|279|8.0|3500|AH30
toyota_highlander|Toyota|Highlander|2000|2027|jp|suv|249|8.0|2500|XU70
toyota_tundra|Toyota|Tundra|2000|2027|jp|pickup|389|6.7|3500|XK70
toyota_avalon|Toyota|Avalon|1994|2022|jp|sedan|301|6.5|2600|XX50
toyota_sienna|Toyota|Sienna|1997|2027|jp|van|245|8.0|3000|XL40
toyota_4runner|Toyota|4Runner|1984|2027|jp|suv|270|8.0|3200|N280
toyota_tacoma|Toyota|Tacoma|1995|2027|jp|pickup|278|7.5|3000|N400
toyota_yaris|Toyota|Yaris|1999|2027|jp|hatch|120|9.0|1000|XP210
toyota_prius2|Toyota|Prius II|2003|2009|jp|hatch|110|10.5|700|XW20
honda_civic|Honda|Civic|1972|2027|jp|sedan|182|7.8|1500|XI
honda_accord|Honda|Accord|1976|2027|jp|sedan|192|8.0|1700|XI
honda_integra|Honda|Integra|1985|2027|jp|coupe|200|6.3|1500|DC2
honda_prelude|Honda|Prelude|1978|2001|jp|coupe|200|7.0|800|V
honda_s2000|Honda|S2000|1999|2009|jp|roadster|240|5.5|2200|AP1
honda_nsx|Honda|NSX|1990|2022|jp|hyper|581|2.9|9000|NC1
honda_crv|Honda|CR-V|1995|2027|jp|suv|190|8.8|2000|VI
honda_pilot|Honda|Pilot|2002|2027|jp|suv|285|7.5|2600|IV
honda_fit|Honda|Fit|2001|2027|jp|hatch|130|9.5|900|GR9
honda_hrv|Honda|HR-V|1998|2027|jp|suv|182|8.7|1800|RV
honda_odyssey|Honda|Odyssey|1994|2027|jp|van|280|7.5|2800|RC
nissan_sunny|Nissan|Sunny|1966|2006|jp|sedan|90|12.0|300|B15
nissan_almera|Nissan|Almera|1995|2018|jp|sedan|99|12.5|350|G15
nissan_primera|Nissan|Primera|1990|2007|jp|sedan|150|9.5|500|P12
nissan_s13|Nissan|Silvia S13|1988|1994|jp|coupe|205|7.0|1000|S13
nissan_s14|Nissan|Silvia S14|1993|1998|jp|coupe|220|6.8|1200|S14
nissan_s15|Nissan|Silvia S15|1999|2002|jp|coupe|250|5.8|2200|S15
nissan_180sx|Nissan|180SX|1989|1998|jp|hatch|205|7.0|1100|RPS13
nissan_r32|Nissan|Skyline R32|1989|1994|jp|coupe|280|5.6|2600|R32
nissan_r33|Nissan|Skyline R33|1995|1998|jp|coupe|280|5.4|2800|R33
nissan_r34|Nissan|Skyline R34|1999|2002|jp|coupe|280|4.9|4200|R34
nissan_gtr|Nissan|GT-R|2007|2024|jp|sport|570|2.9|12000|R35
nissan_z|Nissan|Z|2021|2027|jp|sport|405|4.5|4500|RZ34
nissan_patrol|Nissan|Patrol|1951|2027|jp|suv|405|6.2|5500|Y62
nissan_xtrail|Nissan|X-Trail|2000|2027|jp|suv|204|9.5|2200|T33
nissan_qashqai|Nissan|Qashqai|2007|2027|jp|suv|158|9.0|1900|J12
nissan_juke|Nissan|Juke|2010|2027|jp|suv|117|10.5|1200|F16
nissan_leaf|Nissan|Leaf|2010|2027|jp|hatch|218|7.9|1500|ZE1
mazda_323|Mazda|323|1963|2003|jp|hatch|90|12.0|300|BJ
mazda_626|Mazda|626|1970|2002|jp|sedan|120|10.0|350|GF
mazda_mx5_na|Mazda|MX-5 NA|1989|1997|jp|roadster|115|8.8|900|NA
mazda_mx5_nd|Mazda|MX-5 ND|2015|2027|jp|roadster|184|6.5|2500|ND
mazda_rx7|Mazda|RX-7|1978|2002|jp|coupe|280|4.9|3800|FD
mazda_rx8|Mazda|RX-8|2003|2012|jp|coupe|231|6.4|1100|SE3P
mazda_cx5|Mazda|CX-5|2012|2027|jp|suv|194|8.7|2400|KF
mazda_cx9|Mazda|CX-9|2006|2027|jp|suv|250|8.0|2800|TC
subaru_impreza|Subaru|Impreza|1992|2027|jp|sedan|182|8.5|1500|GK
subaru_wrx|Subaru|WRX|2014|2027|jp|sedan|271|5.4|2600|VB
subaru_forester|Subaru|Forester|1997|2027|jp|suv|185|9.0|2200|SK
subaru_brz|Subaru|BRZ|2012|2027|jp|coupe|235|6.3|1900|ZD8
subaru_legacy|Subaru|Legacy|1989|2027|jp|sedan|260|5.5|1600|BW
subaru_outback|Subaru|Outback|1994|2027|jp|wagon|249|7.5|2200|BT
mitsubishi_lancer|Mitsubishi|Lancer|1973|2017|jp|sedan|150|10.0|500|X
mitsubishi_evo|Mitsubishi|Lancer Evo|1992|2015|jp|sedan|291|4.4|2500|X
mitsubishi_eclipse|Mitsubishi|Eclipse|1989|2011|jp|coupe|210|6.8|800|3G
mitsubishi_3000gt|Mitsubishi|3000GT|1990|2001|jp|coupe|300|5.6|1500|Z16A
mitsubishi_pajero|Mitsubishi|Pajero|1982|2021|jp|suv|250|9.0|2200|V80
mitsubishi_outlander|Mitsubishi|Outlander|2001|2027|jp|suv|184|9.5|2300|GN
mitsubishi_asx|Mitsubishi|ASX|2010|2027|jp|suv|150|10.0|1400|GA
suzuki_swift|Suzuki|Swift|1983|2027|jp|hatch|82|12.0|700|VI
suzuki_jimny|Suzuki|Jimny|1970|2027|jp|suv|102|12.0|1200|JB64
suzuki_vitara|Suzuki|Vitara|1988|2027|jp|suv|140|10.5|1400|LY
suzuki_sx4|Suzuki|SX4|2006|2027|jp|suv|140|10.0|1100|S-Cross
daihatsu_copen|Daihatsu|Copen|2002|2027|jp|roadster|64|11.0|500|L880
lexus_is|Lexus|IS|1998|2027|jp|sedan|245|7.0|2800|XE30
lexus_gs|Lexus|GS|1991|2020|jp|sedan|290|6.0|2500|L10
lexus_ls|Lexus|LS|1989|2027|jp|sedan|421|5.0|8000|XF50
lexus_es|Lexus|ES|1989|2027|jp|sedan|218|8.9|3500|XV70
lexus_rx|Lexus|RX|1998|2027|jp|suv|279|7.7|5000|AL10
lexus_lx|Lexus|LX|1996|2027|jp|suv|415|6.0|11000|J310
lexus_nx|Lexus|NX|2014|2027|jp|suv|240|8.7|4500|AZ20
lexus_lc|Lexus|LC|2017|2027|jp|coupe|477|4.7|9000|URZ100
infiniti_g35|Infiniti|G35|2002|2008|jp|sedan|260|6.0|900|V35
infiniti_q50|Infiniti|Q50|2013|2027|jp|sedan|300|5.6|2500|V37
acura_integra|Acura|Integra|2022|2027|jp|hatch|200|7.0|3000|DE4
acura_nsx|Acura|NSX|2016|2022|jp|hyper|581|2.9|9000|NC1
hyundai_accent|Hyundai|Accent|1994|2027|kr|sedan|123|10.5|1100|HC
hyundai_elantra|Hyundai|Elantra|1990|2027|kr|sedan|159|8.5|1600|CN7
hyundai_sonata|Hyundai|Sonata|1985|2027|kr|sedan|180|8.0|2000|DN8
hyundai_tucson|Hyundai|Tucson|2004|2027|kr|suv|180|9.0|2200|NX4
hyundai_santafe|Hyundai|Santa Fe|2000|2027|kr|suv|281|7.5|2800|TM
hyundai_creta|Hyundai|Creta|2014|2027|kr|suv|149|10.0|1600|SU2
hyundai_solaris|Hyundai|Solaris|2010|2022|kr|sedan|123|10.5|900|HC
hyundai_i30|Hyundai|i30|2007|2027|kr|hatch|150|9.0|1500|PD
hyundai_i20|Hyundai|i20|2008|2027|kr|hatch|120|10.5|1100|BC3
hyundai_palisade|Hyundai|Palisade|2018|2027|kr|suv|295|7.0|3500|LX2
hyundai_staria|Hyundai|Staria|2021|2027|kr|van|218|9.5|3000|US4
hyundai_genesis|Hyundai|Genesis|2008|2016|kr|sedan|290|6.5|1500|BH
kia_rio|Kia|Rio|1999|2027|kr|sedan|123|10.3|1000|FB
kia_ceed|Kia|Ceed|2006|2027|kr|hatch|150|9.0|1400|CD
kia_cerato|Kia|Cerato|2003|2027|kr|sedan|150|9.0|1300|BD
kia_optima|Kia|Optima|2000|2020|kr|sedan|188|8.0|1500|JF
kia_k5|Kia|K5|2021|2027|kr|sedan|194|8.0|2200|DL3
kia_sportage|Kia|Sportage|1993|2027|kr|suv|180|9.0|2200|NQ5
kia_sorento|Kia|Sorento|2002|2027|kr|suv|281|7.5|2800|MQ4
kia_seltos|Kia|Seltos|2019|2027|kr|suv|149|10.0|1700|SP2
kia_soul|Kia|Soul|2008|2027|kr|hatch|150|9.5|1300|SK3
kia_stinger|Kia|Stinger|2017|2023|kr|sedan|370|4.9|3500|CK
kia_carnival|Kia|Carnival|1998|2027|kr|van|249|8.5|3000|KA4
kia_ev6|Kia|EV6|2021|2027|kr|suv|325|5.2|3800|CV
genesis_g70|Genesis|G70|2017|2027|kr|sedan|252|6.2|3000|DH
genesis_g80|Genesis|G80|2016|2027|kr|sedan|304|5.9|4000|RG3
genesis_g90|Genesis|G90|2015|2027|kr|sedan|380|5.2|7000|RS4
genesis_gv70|Genesis|GV70|2020|2027|kr|suv|304|5.6|4500|JK
genesis_gv80|Genesis|GV80|2019|2027|kr|suv|380|5.5|5500|JX
ssangyong_rexton|SsangYong|Rexton|2001|2027|kr|suv|202|9.5|1800|Y450
ford_model_t|Ford|Model T|1908|1927|us|other|20|40.0|600|I
ford_mustang65|Ford|Mustang|1964|1973|us|coupe|200|7.5|2200|I
ford_mustang69|Ford|Mustang|1969|1970|us|coupe|290|6.5|2600|I
ford_mustang05|Ford|Mustang|2005|2014|us|coupe|300|5.5|1400|S197
ford_mustang15|Ford|Mustang|2015|2023|us|coupe|466|4.3|2500|S550
ford_mustang24|Ford|Mustang|2024|2027|us|coupe|500|4.2|4000|S650
ford_f150|Ford|F-150|1975|2027|us|pickup|400|5.9|4500|XIV
ford_ranger|Ford|Ranger|1983|2027|us|pickup|270|7.5|2800|T6
ford_explorer|Ford|Explorer|1990|2027|us|suv|400|5.9|3500|U625
ford_focus|Ford|Focus|1998|2025|us|hatch|150|8.5|900|MK4
ford_fiesta|Ford|Fiesta|1976|2023|us|hatch|125|9.5|700|MK8
ford_mondeo|Ford|Mondeo|1993|2022|us|sedan|240|7.5|1200|MK5
ford_taurus|Ford|Taurus|1986|2019|us|sedan|288|6.5|900|VI
ford_bronco|Ford|Bronco|1966|2027|us|suv|304|6.7|3500|U725
ford_gt|Ford|GT|2005|2022|us|hyper|647|3.5|25000|II
chevrolet_impala67|Chevrolet|Impala|1965|1970|us|sedan|250|8.0|1800|III
chevrolet_camaro69|Chevrolet|Camaro|1967|1969|us|coupe|300|6.3|2500|I
chevrolet_camaro93|Chevrolet|Camaro|1993|2002|us|coupe|275|5.7|900|IV
chevrolet_camaro10|Chevrolet|Camaro|2010|2015|us|coupe|400|4.9|1900|V
chevrolet_camaro16|Chevrolet|Camaro|2016|2024|us|coupe|455|4.0|2800|VI
chevrolet_corvette_c3|Chevrolet|Corvette C3|1968|1982|us|sport|300|6.8|3000|C3
chevrolet_corvette_c5|Chevrolet|Corvette C5|1997|2004|us|sport|345|4.7|2200|C5
chevrolet_corvette_c7|Chevrolet|Corvette C7|2014|2019|us|sport|460|3.8|4500|C7
chevrolet_corvette_c8|Chevrolet|Corvette C8|2020|2027|us|hyper|495|2.9|7000|C8
chevrolet_malibu|Chevrolet|Malibu|1964|2027|us|sedan|250|6.5|1500|IX
chevrolet_cruze|Chevrolet|Cruze|2008|2023|us|sedan|153|9.0|900|J400
chevrolet_tahoe|Chevrolet|Tahoe|1995|2027|us|suv|355|6.0|5000|T1XX
chevrolet_silverado|Chevrolet|Silverado|1999|2027|us|pickup|420|5.4|4500|T1XX
chevrolet_blazer|Chevrolet|Blazer|1969|2027|us|suv|308|6.5|3500|C1UC
dodge_charger66|Dodge|Charger|1966|1978|us|sedan|375|5.9|2600|I
dodge_charger06|Dodge|Charger|2006|2010|us|sedan|340|6.0|1300|LX
dodge_charger15|Dodge|Charger|2015|2023|us|sedan|485|4.5|2800|LD
dodge_challenger70|Dodge|Challenger|1970|1974|us|coupe|335|6.0|2800|I
dodge_challenger08|Dodge|Challenger|2008|2023|us|coupe|485|4.5|3000|LC
dodge_viper|Dodge|Viper|1992|2017|us|sport|645|3.5|5500|VX
dodge_durango|Dodge|Durango|1998|2027|us|suv|360|6.5|4000|WD
ram_1500|RAM|1500|2010|2027|us|pickup|395|6.0|4500|DT
jeep_wrangler|Jeep|Wrangler|1986|2027|us|suv|285|7.0|4000|JL
jeep_cherokee|Jeep|Cherokee|1984|2027|us|suv|271|7.5|3000|KL
jeep_grand_cherokee|Jeep|Grand Cherokee|1993|2027|us|suv|357|6.5|5000|WL
jeep_compass|Jeep|Compass|2007|2027|us|suv|180|9.0|2200|MP
jeep_renegade|Jeep|Renegade|2014|2027|us|suv|180|8.5|1900|BU
cadillac_escalade|Cadillac|Escalade|1999|2027|us|suv|420|5.9|12000|V
cadillac_cts|Cadillac|CTS|2002|2019|us|sedan|304|5.9|2000|III
cadillac_ct5|Cadillac|CT5|2019|2027|us|sedan|360|5.5|3500|I
lincoln_navigator|Lincoln|Navigator|1997|2027|us|suv|440|5.8|9000|U554
lincoln_town_car|Lincoln|Town Car|1981|2011|us|sedan|239|9.0|1200|III
tesla_model_s|Tesla|Model S|2012|2027|us|sedan|1020|2.1|8000|I
tesla_model_3|Tesla|Model 3|2017|2027|us|sedan|498|3.3|3500|I
tesla_model_x|Tesla|Model X|2015|2027|us|suv|1020|2.6|9000|I
tesla_model_y|Tesla|Model Y|2020|2027|us|suv|456|3.7|4500|I
tesla_cybertruck|Tesla|Cybertruck|2024|2027|us|pickup|845|2.7|8000|I
tesla_roadster|Tesla|Roadster|2008|2012|us|roadster|288|3.9|6000|I
gmc_sierra|GMC|Sierra|1988|2027|us|pickup|420|5.4|5000|T1XX
gmc_yukon|GMC|Yukon|1992|2027|us|suv|420|6.0|6500|T1XX
chrysler_300c|Chrysler|300C|2005|2023|us|sedan|363|5.3|1800|LD
chrysler_pt_cruiser|Chrysler|PT Cruiser|2000|2010|us|wagon|150|8.5|600|I
pontiac_firebird|Pontiac|Firebird|1967|2002|us|coupe|200|7.0|900|IV
pontiac_gto|Pontiac|GTO|1964|2006|us|coupe|400|4.6|3000|V
buick_regal|Buick|Regal|1973|2020|us|sedan|259|6.5|1500|VI
buick_enclave|Buick|Enclave|2007|2027|us|suv|310|7.0|3500|II
hummer_h1|Hummer|H1|1992|2006|us|suv|195|18.0|4000|I
hummer_h2|Hummer|H2|2002|2009|us|suv|325|10.0|3000|I
chevrolet_bolt|Chevrolet|Bolt|2016|2023|us|hatch|200|6.5|2000|I
`;

  const SIG = {
    'BMW': 'kidney grille', 'Mercedes-Benz': 'chrome grille with three-pointed star', 'Audi': 'single-frame grille',
    'Volkswagen': 'clean horizontal grille', 'Porsche': 'round headlights and sloping rear', 'Toyota': 'simple practical grille',
    'Lexus': 'spindle grille', 'Honda': 'thin headlights', 'Nissan': 'V-motion grille', 'Mazda': 'shield grille',
    'Subaru': 'hexagonal grille', 'Mitsubishi': 'dynamic shield grille', 'Suzuki': 'compact boxy shape',
    'Hyundai': 'cascading grille', 'Kia': 'tiger-nose grille', 'Genesis': 'crest grille with two-line lights',
    'Ford': 'large grille', 'Chevrolet': 'wide grille', 'Dodge': 'muscular hood', 'Jeep': 'seven-slot grille',
    'Cadillac': 'vertical lights', 'Tesla': 'closed front', 'Volvo': 'Thor hammer lights', 'Renault': 'C-shaped lights',
    'Peugeot': 'fanged lights', 'Citroen': 'split lights', 'Fiat': 'round friendly shape', 'Alfa Romeo': 'triangular grille',
    'Skoda': 'butterfly grille', 'Seat': 'angular lights', 'Jaguar': 'oval grille', 'Land Rover': 'clamshell hood',
    'Mini': 'round headlights and chrome grille', 'Bentley': 'large mesh grille', 'Rolls-Royce': 'tall Pantheon grille',
    'Ferrari': 'low nose with large intakes', 'Lamborghini': 'angular wedge', 'Maserati': 'trident grille',
    'Aston Martin': 'wide grille', 'McLaren': 'sculpted body', 'Bugatti': 'horseshoe grille', 'Lotus': 'low wedge',
    'Haval': 'large grille', 'Chery': 'wide grille', 'Geely': 'expanding cosmos grille', 'Exeed': 'large grille',
    'Tank': 'boxy off-road shape', 'BYD': 'closed EV front', 'NIO': 'slim lights', 'Li Auto': 'clean front',
    'Zeekr': 'split lights', 'Changan': 'wide grille', 'Omoda': 'parametric grille', 'Hongqi': 'vertical chrome grille',
    'MG': 'wide grille', 'Лада': 'simple rectangular grille', 'ГАЗ': 'chrome grille', 'УАЗ': 'flat military body',
    'Москвич': 'simple grille', 'Aurus': 'large chrome grille', 'SsangYong': 'bold grille', 'Infiniti': 'double-arch grille',
    'Acura': 'diamond grille', 'Daihatsu': 'small boxy shape', 'RAM': 'big chrome grille', 'GMC': 'large chrome grille',
    'Chrysler': 'wide grille', 'Pontiac': 'split grille', 'Buick': 'waterfall grille', 'Hummer': 'boxy military shape',
  };

  const BODY = {
    sedan: 'four-door sedan', coupe: 'two-door coupe', hatch: 'compact hatchback', wagon: 'station wagon',
    suv: 'tall SUV', pickup: 'pickup truck', van: 'van', roadster: 'open roadster',
    hyper: 'mid-engine supercar', sport: 'low sports coupe', other: 'classic car',
  };

  const COLORS = ['black', 'white', 'silver', 'dark grey', 'blue', 'red', 'green', 'beige', 'yellow', 'burgundy'];

  const RAW2 = `
vw_up|Volkswagen|up!|2011|2023|de|hatch|75|13.5|600|I
vw_fox|Volkswagen|Fox|2003|2019|de|hatch|75|12.5|450|I
vw_touran|Volkswagen|Touran|2003|2027|de|van|150|9.0|2200|II
vw_caddy|Volkswagen|Caddy|2003|2027|de|van|122|11.0|1800|IV
vw_transporter|Volkswagen|Transporter T6|2015|2027|de|van|150|10.5|3000|T6
audi_a1|Audi|A1|2010|2027|de|hatch|150|8.0|1900|GB
audi_a5|Audi|A5|2007|2027|de|coupe|204|7.0|3500|B9
audi_a7|Audi|A7|2010|2027|de|sedan|340|5.3|6000|C8
audi_q2|Audi|Q2|2016|2027|de|suv|150|8.5|2600|GA
audi_q8|Audi|Q8|2018|2027|de|suv|340|5.6|7000|4M
audi_rs3|Audi|RS3|2015|2027|de|hatch|400|3.8|5000|8Y
audi_s3|Audi|S3|2013|2027|de|hatch|310|4.6|3500|8Y
bmw_1series|BMW|1 Series|2011|2019|de|hatch|136|8.5|1500|F20
bmw_2series|BMW|2 Series|2014|2021|de|coupe|184|7.0|2500|F22
bmw_4series|BMW|4 Series|2020|2027|de|coupe|258|5.8|4500|G22
bmw_6series|BMW|6 Series|2011|2018|de|coupe|320|5.3|3500|F13
bmw_8series|BMW|8 Series|2018|2027|de|coupe|333|4.9|8000|G15
bmw_x1|BMW|X1|2015|2027|de|suv|204|7.2|3200|U11
bmw_x2|BMW|X2|2018|2023|de|suv|192|7.5|3000|F39
bmw_x4|BMW|X4|2014|2018|de|suv|313|5.5|3500|F26
bmw_x6|BMW|X6|2008|2027|de|suv|340|5.5|6000|G06
bmw_z3|BMW|Z3|1995|2002|de|roadster|193|6.5|1800|E36
bmw_i3|BMW|i3|2013|2022|de|hatch|170|7.3|1800|I01
bmw_m2|BMW|M2|2015|2027|de|coupe|460|4.1|6000|G87
bmw_m4|BMW|M4|2020|2027|de|coupe|510|3.9|7000|G82
mb_b_class|Mercedes-Benz|B-Class|2011|2027|de|hatch|136|9.0|2200|W247
mb_gla|Mercedes-Benz|GLA|2013|2027|de|suv|224|6.7|3500|H247
mb_glb|Mercedes-Benz|GLB|2019|2027|de|suv|224|8.0|3800|X247
mb_gls|Mercedes-Benz|GLS|2006|2027|de|suv|381|6.2|8000|X167
mb_slc|Mercedes-Benz|SLC|2016|2020|de|roadster|245|5.8|4000|R172
mb_sl|Mercedes-Benz|SL|2012|2027|de|roadster|476|4.2|10000|R232
mb_cls|Mercedes-Benz|CLS|2004|2023|de|sedan|340|5.3|5000|C257
mb_clk|Mercedes-Benz|CLK|1997|2009|de|coupe|218|7.0|1500|C209
mb_eq_a|Mercedes-Benz|EQA|2021|2027|de|suv|190|8.6|4000|H243
mb_eqb|Mercedes-Benz|EQB|2021|2027|de|suv|292|6.2|4500|X243
mb_sprinter|Mercedes-Benz|Sprinter|1995|2027|de|van|190|11.5|4000|W907
porsche_918|Porsche|918 Spyder|2013|2015|de|hyper|887|2.6|120000|I
porsche_carrera_gt|Porsche|Carrera GT|2003|2006|de|hyper|612|3.9|90000|I
porsche_boxster|Porsche|Boxster|1996|2027|de|roadster|300|5.1|4500|718
porsche_cayman|Porsche|Cayman|2005|2027|de|coupe|300|5.1|4500|718
porsche_968|Porsche|968|1991|1995|de|sport|240|6.2|2500|I
porsche_928|Porsche|928|1977|1995|de|sport|320|5.9|3000|I
porsche_959|Porsche|959|1986|1993|de|hyper|450|3.7|40000|I
ferrari_348|Ferrari|348|1989|1995|de|sport|300|5.6|7000|I
ferrari_456|Ferrari|456|1992|2003|de|coupe|442|5.1|8000|I
ferrari_575|Ferrari|575|2002|2006|de|coupe|515|4.2|9000|I
ferrari_599|Ferrari|599|2006|2012|de|coupe|620|3.7|11000|I
ferrari_612|Ferrari|612|2003|2010|de|coupe|540|4.2|8000|I
ferrari_california|Ferrari|California|2008|2017|de|coupe|560|3.8|11000|I
ferrari_portofino|Ferrari|Portofino|2017|2023|de|coupe|600|3.5|16000|I
ferrari_roma|Ferrari|Roma|2019|2027|de|coupe|620|3.4|18000|I
ferrari_812|Ferrari|812|2017|2024|de|coupe|800|2.9|25000|I
ferrari_f40|Ferrari|F40|1987|1992|de|hyper|478|3.8|80000|I
ferrari_f50|Ferrari|F50|1995|1997|de|hyper|520|3.9|90000|I
ferrari_enzo|Ferrari|Enzo|2002|2004|de|hyper|660|3.2|120000|I
ferrari_laferrari|Ferrari|LaFerrari|2013|2018|de|hyper|963|2.6|150000|I
ferrari_296|Ferrari|296|2022|2027|de|sport|830|2.9|35000|I
lambo_espada|Lamborghini|Espada|1968|1978|de|coupe|325|7.0|9000|I
lambo_urraco|Lamborghini|Urraco|1973|1979|de|sport|265|6.5|7000|I
lambo_jalpa|Lamborghini|Jalpa|1981|1988|de|sport|255|6.8|6000|I
lambo_centenario|Lamborghini|Centenario|2016|2017|de|hyper|770|2.8|80000|I
lambo_veneno|Lamborghini|Veneno|2013|2014|de|hyper|750|2.9|90000|I
lambo_sian|Lamborghini|Sian|2019|2020|de|hyper|819|2.8|120000|I
lambo_countach_lpi|Lamborghini|Countach LPI|2021|2022|de|hyper|814|2.8|100000|I
pagani_zonda|Pagani|Zonda|1999|2011|de|hyper|555|3.7|70000|I
koenigsegg_cc8s|Koenigsegg|CC8S|2002|2004|de|hyper|655|3.5|90000|I
koenigsegg_agera|Koenigsegg|Agera|2010|2018|de|hyper|1140|2.9|150000|I
koenigsegg_regera|Koenigsegg|Regera|2015|2022|de|hyper|1500|2.8|200000|I
rimac_nevera|Rimac|Nevera|2021|2027|de|hyper|1914|1.9|250000|I
rimac_concept|Rimac|Concept One|2011|2014|de|hyper|1088|2.6|120000|I
bugatti_divo|Bugatti|Divo|2019|2021|de|hyper|1500|2.4|400000|I
aston_rapide|Aston Martin|Rapide|2010|2020|de|sedan|560|4.4|12000|I
aston_vanquish|Aston Martin|Vanquish|2012|2018|de|coupe|568|3.8|15000|I
aston_vulcan|Aston Martin|Vulcan|2015|2016|de|hyper|820|2.9|70000|I
aston_cygnet|Aston Martin|Cygnet|2011|2013|de|hatch|97|11.8|3000|I
mclaren_12c|McLaren|12C|2011|2014|de|sport|600|3.3|12000|I
mclaren_650s|McLaren|650S|2014|2017|de|sport|650|3.0|15000|I
mclaren_senna|McLaren|Senna|2018|2019|de|hyper|800|2.8|80000|I
mclaren_speedtail|McLaren|Speedtail|2019|2020|de|hyper|1070|2.5|150000|I
lotus_europa|Lotus|Europa|1966|1975|de|sport|126|8.5|5000|I
lotus_elan|Lotus|Elan|1962|1973|de|sport|126|8.0|5000|I
lotus_exige|Lotus|Exige|2000|2021|de|sport|430|3.8|6000|III
lotus_evija|Lotus|Evija|2020|2027|de|hyper|2000|2.7|200000|I
jaguar_xk|Jaguar|XK|1996|2014|de|coupe|550|4.8|5000|X150
jaguar_xjs|Jaguar|XJ-S|1975|1996|de|coupe|318|6.5|2500|I
jaguar_xtype|Jaguar|X-Type|2001|2009|de|sedan|231|7.5|800|X400
jaguar_xe|Jaguar|XE|2015|2024|de|sedan|340|5.7|3500|X760
jaguar_epace|Jaguar|E-Pace|2017|2027|de|suv|300|6.5|4000|X540
jaguar_ipace|Jaguar|I-Pace|2018|2027|de|suv|400|4.8|6000|X590
lr_freelander|Land Rover|Freelander|1997|2014|de|suv|240|8.5|2000|L359
lr_discovery_sport|Land Rover|Discovery Sport|2014|2027|de|suv|290|7.0|4500|L550
lr_defender90|Land Rover|Defender 90|2020|2027|de|suv|400|6.0|7500|L663
lr_series3|Land Rover|Series III|1971|1985|de|suv|70|20.0|2000|III
mini_clubman|Mini|Clubman|2007|2024|de|wagon|192|7.2|2200|F54
mini_coupe|Mini|Coupe|2011|2015|de|coupe|184|6.9|1500|R58
mini_roadster|Mini|Roadster|2012|2015|de|roadster|184|7.0|1600|R59
mini_paceman|Mini|Paceman|2012|2016|de|suv|184|7.8|1800|R61
mini_aceman|Mini|Aceman|2024|2027|de|suv|218|7.0|3500|J05
bentley_arnage|Bentley|Arnage|1998|2009|de|sedan|450|5.8|8000|I
bentley_azure|Bentley|Azure|1995|2003|de|coupe|400|6.5|7000|I
bentley_brooklands|Bentley|Brooklands|2007|2011|de|coupe|530|5.0|12000|I
rr_camargue|Rolls-Royce|Camargue|1975|1986|de|coupe|220|10.0|9000|I
rr_corniche|Rolls-Royce|Corniche|1971|2002|de|coupe|240|9.5|10000|I
rr_dawn|Rolls-Royce|Dawn|2015|2023|de|coupe|563|4.9|26000|I
rr_spectre|Rolls-Royce|Spectre|2023|2027|de|coupe|584|4.5|35000|I
maserati_biturbo|Maserati|Biturbo|1981|1994|de|coupe|185|7.5|2000|I
maserati_3200|Maserati|3200 GT|1998|2002|de|coupe|370|5.0|5000|I
maserati_coupe|Maserati|Coupe|2002|2007|de|coupe|390|5.0|4500|I
maserati_spyder|Maserati|Spyder|2001|2007|de|roadster|390|5.0|4500|I
skoda_favorit|Skoda|Favorit|1987|1995|de|hatch|68|14.0|200|I
skoda_roomster|Skoda|Roomster|2006|2015|de|wagon|105|11.0|700|I
skoda_yeti|Skoda|Yeti|2009|2017|de|suv|150|9.0|1200|I
skoda_citigo|Skoda|Citigo|2011|2020|de|hatch|75|13.5|600|I
skoda_rapid|Skoda|Rapid|2012|2019|de|sedan|125|10.0|900|I
skoda_scala|Skoda|Scala|2019|2027|de|hatch|150|8.5|1600|I
skoda_enyaq|Skoda|Enyaq|2020|2027|de|suv|265|6.5|3000|I
seat_marbella|Seat|Marbella|1980|1998|de|hatch|50|20.0|250|I
seat_arosa|Seat|Arosa|1997|2004|de|hatch|75|12.0|400|I
seat_altea|Seat|Altea|2004|2015|de|wagon|150|9.0|800|I
seat_ateca|Seat|Ateca|2016|2027|de|suv|190|8.0|2200|I
seat_arona|Seat|Arona|2017|2027|de|suv|150|8.5|1800|I
seat_tarraco|Seat|Tarraco|2018|2027|de|suv|190|8.0|2800|I
cupra_formentor|Cupra|Formentor|2020|2027|de|suv|310|4.9|3500|I
opel_agila|Opel|Agila|2000|2015|de|hatch|75|13.0|500|I
opel_meriva|Opel|Meriva|2003|2017|de|wagon|120|11.0|700|I
opel_zafira|Opel|Zafira|1999|2019|de|van|150|9.5|900|I
opel_mokka|Opel|Mokka|2012|2027|de|suv|130|9.5|1600|B
opel_crossland|Opel|Crossland|2017|2027|de|suv|130|10.0|1700|I
opel_grandland|Opel|Grandland|2017|2027|de|suv|180|9.0|2200|I
opel_adam|Opel|Adam|2012|2019|de|hatch|100|10.5|800|I
renault_twingo|Renault|Twingo|1992|2027|de|hatch|90|12.0|900|III
renault_scenic|Renault|Scenic|1996|2027|de|van|160|9.5|1800|IV
renault_espace|Renault|Espace|1984|2027|de|van|200|8.5|2800|VI
renault_talisman|Renault|Talisman|2015|2022|de|sedan|225|7.5|2000|I
renault_kadjar|Renault|Kadjar|2015|2022|de|suv|150|9.5|1700|I
renault_koleos|Renault|Koleos|2007|2027|de|suv|185|9.0|2200|II
renault_zoe|Renault|Zoe|2012|2024|de|hatch|135|9.5|1400|I
renault_twizy|Renault|Twizy|2012|2023|de|other|17|15.0|600|I
peugeot_106|Peugeot|106|1991|2003|de|hatch|75|12.0|300|I
peugeot_306|Peugeot|306|1993|2002|de|hatch|110|10.0|400|I
peugeot_406|Peugeot|406|1995|2004|de|sedan|140|9.5|500|I
peugeot_607|Peugeot|607|1999|2010|de|sedan|210|8.5|900|I
peugeot_rcz|Peugeot|RCZ|2010|2015|de|coupe|200|7.5|1200|I
peugeot_partner|Peugeot|Partner|1996|2027|de|van|120|12.0|1400|III
citroen_c1|Citroen|C1|2005|2022|de|hatch|68|13.5|600|II
citroen_c2|Citroen|C2|2003|2009|de|hatch|90|11.0|500|I
citroen_c4_cactus|Citroen|C4 Cactus|2014|2021|de|suv|110|10.5|1200|I
citroen_c6|Citroen|C6|2005|2012|de|sedan|215|8.5|1500|I
citroen_c8|Citroen|C8|2002|2014|de|van|160|10.0|1200|I
citroen_jumpy|Citroen|Jumpy|1994|2027|de|van|150|11.5|1800|IV
fiat_croma|Fiat|Croma|1985|2011|de|sedan|150|9.5|700|II
fiat_marea|Fiat|Marea|1996|2007|de|sedan|130|10.0|400|I
fiat_brava|Fiat|Brava|1995|2001|de|hatch|100|10.5|350|I
fiat_seicento|Fiat|Seicento|1998|2012|de|hatch|54|14.0|350|I
fiat_multipla|Fiat|Multipla|1998|2010|de|van|103|12.0|500|I
alfa_147|Alfa Romeo|147|2000|2010|de|hatch|150|8.5|600|I
alfa_166|Alfa Romeo|166|1998|2007|de|sedan|220|7.5|700|I
alfa_brera|Alfa Romeo|Brera|2005|2010|de|coupe|260|6.5|900|I
alfa_gt|Alfa Romeo|GT|2003|2010|de|coupe|240|6.8|800|I
alfa_mito|Alfa Romeo|MiTo|2008|2018|de|hatch|170|7.5|900|I
alfa_tonale|Alfa Romeo|Tonale|2022|2027|de|suv|160|8.8|3200|I
lancia_delta|Lancia|Delta|1979|2014|de|hatch|200|6.5|1500|III
lancia_stratos|Lancia|Stratos|1973|1978|de|sport|190|5.5|15000|I
lancia_fulvia|Lancia|Fulvia|1963|1976|de|coupe|115|10.0|5000|I
lancia_thema|Lancia|Thema|1984|2011|de|sedan|200|8.0|1200|I
lancia_ypsilon|Lancia|Ypsilon|1985|2027|de|hatch|100|10.5|1100|III
volvo_940|Volvo|940|1990|1998|de|sedan|155|9.5|700|I
volvo_960|Volvo|960|1990|1997|de|sedan|204|8.5|900|I
volvo_s70|Volvo|S70|1996|2000|de|sedan|240|7.0|800|I
volvo_v40|Volvo|V40|1995|2019|de|hatch|190|7.5|1500|II
volvo_v60|Volvo|V60|2010|2027|de|wagon|250|6.5|3000|II
volvo_c70|Volvo|C70|1997|2013|de|coupe|230|7.0|1500|II
volvo_xc40|Volvo|XC40|2017|2027|de|suv|250|6.4|3500|I
volvo_ex30|Volvo|EX30|2024|2027|de|suv|428|3.6|3500|I
saab_99|Saab|99|1968|1984|de|sedan|110|10.5|500|I
saab_90|Saab|90|1984|1987|de|sedan|100|11.0|400|I
saab_92x|Saab|9-2X|2004|2006|de|wagon|227|6.5|600|I
saab_94x|Saab|9-4X|2011|2012|de|suv|300|7.0|1200|I
ford_sierra|Ford|Sierra|1982|1993|de|sedan|150|9.0|700|I
ford_cortina|Ford|Cortina|1962|1982|de|sedan|90|12.0|400|V
ford_capri|Ford|Capri|1968|1986|de|coupe|110|10.0|700|III
ford_puma|Ford|Puma|1997|2027|de|suv|200|7.5|1800|II
ford_galaxy|Ford|Galaxy|1995|2027|de|van|240|8.5|2500|III
ford_kuga|Ford|Kuga|2008|2027|de|suv|190|9.0|2200|III
ford_transit|Ford|Transit|1965|2027|de|van|170|11.0|2500|VII
chevrolet_nova|Chevrolet|Nova|1962|1979|us|sedan|200|7.5|1500|III
chevrolet_belair|Chevrolet|Bel Air|1950|1975|us|sedan|180|8.5|2200|V
chevrolet_chevelle|Chevrolet|Chevelle|1964|1977|us|coupe|300|6.0|2400|II
chevrolet_monte_carlo|Chevrolet|Monte Carlo|1970|2007|us|coupe|250|7.0|1500|VI
chevrolet_el_camino|Chevrolet|El Camino|1959|1987|us|pickup|250|7.0|1800|V
chevrolet_c10|Chevrolet|C10|1960|1987|us|pickup|200|10.0|2200|III
chevrolet_suburban|Chevrolet|Suburban|1935|2027|us|suv|355|6.0|5500|XIII
chevrolet_colorado|Chevrolet|Colorado|2004|2027|us|pickup|310|7.5|3200|III
chevrolet_equinox|Chevrolet|Equinox|2004|2027|us|suv|175|9.0|2200|IV
chevrolet_traverse|Chevrolet|Traverse|2009|2027|us|suv|310|7.0|3500|III
chevrolet_spark|Chevrolet|Spark|2009|2022|us|hatch|98|11.0|700|IV
chevrolet_sonic|Chevrolet|Sonic|2011|2020|us|hatch|138|9.0|800|I
chevrolet_volt|Chevrolet|Volt|2010|2019|us|hatch|150|8.5|1500|II
chevrolet_corvair|Chevrolet|Corvair|1960|1969|us|coupe|110|11.0|1500|I
ford_thunderbird|Ford|Thunderbird|1955|2005|us|coupe|250|7.0|3000|XI
ford_galaxie|Ford|Galaxie|1959|1974|us|sedan|250|7.5|2200|III
ford_fairlane|Ford|Fairlane|1955|1970|us|sedan|200|8.0|1800|VI
ford_ltd|Ford|LTD|1965|1986|us|sedan|180|9.0|1200|IV
ford_probe|Ford|Probe|1989|1997|us|coupe|164|8.0|700|II
ford_fusion|Ford|Fusion|2005|2020|us|sedan|175|8.5|1200|II
ford_edge|Ford|Edge|2006|2024|us|suv|250|7.5|2500|II
ford_escape|Ford|Escape|2000|2027|us|suv|250|7.5|2500|IV
ford_expedition|Ford|Expedition|1997|2027|us|suv|400|5.9|5500|IV
ford_maverick|Ford|Maverick|2022|2027|us|pickup|250|6.5|2800|I
ford_bronco_sport|Ford|Bronco Sport|2020|2027|us|suv|250|6.5|3000|I
dodge_dart|Dodge|Dart|1960|2016|us|sedan|184|8.0|900|VI
dodge_coronet|Dodge|Coronet|1949|1976|us|sedan|250|7.0|1800|VII
dodge_magnum|Dodge|Magnum|2005|2008|us|wagon|340|6.0|1200|LX
dodge_nitro|Dodge|Nitro|2006|2011|us|suv|210|9.0|1000|I
dodge_journey|Dodge|Journey|2008|2020|us|suv|173|10.0|900|JC
dodge_caliber|Dodge|Caliber|2006|2012|us|hatch|158|9.5|700|PM
dodge_avenger|Dodge|Avenger|1994|2014|us|sedan|173|9.0|800|JS
chrysler_imperial|Chrysler|Imperial|1955|1993|us|sedan|250|8.0|2000|I
chrysler_new_yorker|Chrysler|New Yorker|1939|1996|us|sedan|200|8.5|1500|XV
chrysler_sebring|Chrysler|Sebring|1995|2010|us|sedan|173|9.0|600|III
chrysler_crossfire|Chrysler|Crossfire|2003|2008|us|coupe|215|6.5|900|I
chrysler_pacifica|Chrysler|Pacifica|2003|2027|us|van|287|7.5|3000|III
plymouth_barracuda|Plymouth|Barracuda|1964|1974|us|coupe|300|6.0|3000|III
plymouth_road_runner|Plymouth|Road Runner|1968|1980|us|coupe|335|6.0|2600|I
plymouth_duster|Plymouth|Duster|1969|1976|us|coupe|200|7.5|1800|I
plymouth_prowler|Plymouth|Prowler|1997|2002|us|roadster|253|5.9|2000|I
jeep_cj|Jeep|CJ|1944|1986|us|suv|100|15.0|1500|CJ
jeep_comanche|Jeep|Comanche|1985|1992|us|pickup|130|12.0|900|MJ
jeep_wagoneer|Jeep|Wagoneer|1963|2027|us|suv|400|6.0|6000|WS
jeep_liberty|Jeep|Liberty|2001|2012|us|suv|210|9.0|1500|KK
jeep_patriot|Jeep|Patriot|2006|2017|us|suv|172|10.0|1200|MK
cadillac_deville|Cadillac|DeVille|1949|2005|us|sedan|300|7.0|2500|VIII
cadillac_eldorado|Cadillac|Eldorado|1953|2002|us|coupe|300|7.0|3000|X
cadillac_ats|Cadillac|ATS|2012|2019|us|sedan|272|5.9|2000|I
cadillac_xt4|Cadillac|XT4|2018|2027|us|suv|237|7.5|3000|I
cadillac_xt6|Cadillac|XT6|2019|2027|us|suv|310|7.0|4000|I
cadillac_lyriq|Cadillac|Lyriq|2022|2027|us|suv|500|4.6|6000|I
lincoln_continental|Lincoln|Continental|1939|2020|us|sedan|400|5.5|3000|X
lincoln_ls|Lincoln|LS|1999|2006|us|sedan|252|6.5|900|I
lincoln_mkz|Lincoln|MKZ|2006|2020|us|sedan|400|5.5|2000|II
lincoln_aviator|Lincoln|Aviator|2002|2027|us|suv|400|5.5|6000|II
lincoln_corsair|Lincoln|Corsair|2019|2027|us|suv|280|6.5|4000|I
rivian_r1t|Rivian|R1T|2021|2027|us|pickup|835|3.0|9000|I
rivian_r1s|Rivian|R1S|2022|2027|us|suv|835|3.1|9500|I
lucid_air|Lucid|Air|2021|2027|us|sedan|819|3.0|9000|I
fisker_karma|Fisker|Karma|2011|2012|us|sedan|403|5.9|3000|I
toyota_starlet|Toyota|Starlet|1973|1999|jp|hatch|75|12.0|400|V
toyota_tercel|Toyota|Tercel|1978|1999|jp|hatch|82|12.0|350|II
toyota_corona|Toyota|Corona|1957|2001|jp|sedan|110|11.0|400|XI
toyota_cressida|Toyota|Cressida|1978|1996|jp|sedan|160|9.5|600|X
toyota_soarer|Toyota|Soarer|1981|2005|jp|coupe|280|6.0|1500|IV
toyota_aristo|Toyota|Aristo|1991|2004|jp|sedan|280|6.0|1400|II
toyota_altezza|Toyota|Altezza|1998|2005|jp|sedan|220|7.0|1000|I
toyota_probox|Toyota|Probox|2002|2027|jp|wagon|103|13.0|900|I
toyota_previa|Toyota|Previa|1990|1999|jp|van|160|11.0|700|I
toyota_estima|Toyota|Estima|1990|2019|jp|van|280|8.0|1500|III
toyota_voxy|Toyota|Voxy|2001|2027|jp|van|204|9.0|2500|III
toyota_noah|Toyota|Noah|2001|2027|jp|van|204|9.0|2500|III
toyota_harrier|Toyota|Harrier|1997|2027|jp|suv|249|8.0|3500|XU80
toyota_fortuner|Toyota|Fortuner|2004|2027|jp|suv|235|9.0|3000|II
toyota_sequoia|Toyota|Sequoia|2000|2027|jp|suv|389|6.5|5000|III
toyota_century|Toyota|Century|1967|2027|jp|sedan|425|6.0|12000|III
toyota_comfort|Toyota|Comfort|1995|2017|jp|sedan|110|12.0|700|TSS10
honda_city|Honda|City|1981|2027|jp|sedan|121|10.5|1200|VII
honda_logo|Honda|Logo|1996|2001|jp|hatch|65|13.0|400|I
honda_concerto|Honda|Concerto|1988|1994|jp|sedan|110|10.5|350|I
honda_stream|Honda|Stream|2000|2014|jp|van|160|9.5|700|II
honda_mobilio|Honda|Mobilio|2001|2020|jp|van|120|11.0|800|II
honda_stepwgn|Honda|Stepwgn|1996|2027|jp|van|150|10.0|1800|VI
honda_vezel|Honda|Vezel|2013|2027|jp|suv|131|10.0|1700|III
honda_element|Honda|Element|2003|2011|jp|suv|160|10.0|800|YH
honda_ridgeline|Honda|Ridgeline|2005|2027|jp|pickup|280|7.5|3500|II
honda_clarity|Honda|Clarity|2016|2021|jp|sedan|174|8.5|1500|I
nissan_gloria|Nissan|Gloria|1959|2004|jp|sedan|220|8.0|800|Y34
nissan_cedric|Nissan|Cedric|1960|2004|jp|sedan|220|8.0|800|Y34
nissan_cima|Nissan|Cima|1988|2027|jp|sedan|340|5.5|2500|G15
nissan_fuga|Nissan|Fuga|2003|2022|jp|sedan|330|5.5|1800|Y51
nissan_march|Nissan|March|1982|2027|jp|hatch|82|12.0|700|K14
nissan_tiida|Nissan|Tiida|2004|2022|jp|hatch|110|10.5|700|C13
nissan_note|Nissan|Note|2005|2027|jp|hatch|116|10.0|1000|E13
nissan_serena|Nissan|Serena|1991|2027|jp|van|150|10.0|2000|C28
nissan_elgrand|Nissan|Elgrand|1997|2027|jp|van|280|8.0|3000|E52
nissan_terrano|Nissan|Terrano|1986|2004|jp|suv|150|11.0|900|R50
nissan_armada|Nissan|Armada|2003|2027|jp|suv|400|6.0|5000|Y62
nissan_titan|Nissan|Titan|2003|2024|jp|pickup|400|6.0|4500|A61
nissan_frontier|Nissan|Frontier|1997|2027|jp|pickup|310|7.5|3000|D41
nissan_rogue|Nissan|Rogue|2007|2027|jp|suv|184|9.0|2200|T33
nissan_murano|Nissan|Murano|2002|2027|jp|suv|260|7.5|3000|Z52
nissan_maxima|Nissan|Maxima|1981|2023|jp|sedan|300|5.9|2000|A36
nissan_sentra|Nissan|Sentra|1982|2027|jp|sedan|149|9.0|1300|B18
nissan_versa|Nissan|Versa|2006|2027|jp|sedan|122|10.5|1000|C17
nissan_figaro|Nissan|Figaro|1991|1991|jp|hatch|75|12.0|1500|FK10
nissan_pao|Nissan|Pao|1989|1990|jp|hatch|52|14.0|1200|PK10
mazda_cosmo|Mazda|Cosmo|1967|1996|jp|coupe|280|6.0|4000|JC
mazda_luce|Mazda|Luce|1966|1991|jp|sedan|130|10.0|600|IV
mazda_capella|Mazda|Capella|1970|2002|jp|sedan|150|9.0|500|GF
mazda_atenza|Mazda|Atenza|2002|2019|jp|sedan|190|8.0|1200|III
mazda_demio|Mazda|Demio|1996|2019|jp|hatch|110|9.5|700|IV
mazda_premacy|Mazda|Premacy|1999|2018|jp|van|150|9.5|800|III
mazda_cx3|Mazda|CX-3|2015|2027|jp|suv|150|8.5|2000|I
mazda_cx30|Mazda|CX-30|2019|2027|jp|suv|180|8.0|2500|I
mazda_cx7|Mazda|CX-7|2006|2012|jp|suv|244|8.0|900|I
mazda_cx8|Mazda|CX-8|2017|2027|jp|suv|190|9.0|3000|I
mazda_cx90|Mazda|CX-90|2023|2027|jp|suv|340|6.5|4500|I
mazda_bt50|Mazda|BT-50|2006|2027|jp|pickup|190|10.0|2500|III
subaru_leone|Subaru|Leone|1971|1994|jp|sedan|90|12.0|500|III
subaru_alcyone|Subaru|Alcyone|1985|1991|jp|coupe|150|9.0|900|I
subaru_svx|Subaru|SVX|1991|1997|jp|coupe|230|7.0|1200|I
subaru_justy|Subaru|Justy|1984|2010|jp|hatch|75|12.0|450|V
subaru_pleo|Subaru|Pleo|1998|2010|jp|hatch|58|14.0|400|II
subaru_exiga|Subaru|Exiga|2008|2018|jp|van|225|8.0|1200|I
subaru_tribeca|Subaru|Tribeca|2005|2014|jp|suv|260|8.0|1200|I
subaru_ascent|Subaru|Ascent|2018|2027|jp|suv|260|7.5|3500|I
subaru_solterra|Subaru|Solterra|2022|2027|jp|suv|218|6.9|3500|I
mitsubishi_minica|Mitsubishi|Minica|1962|2011|jp|hatch|50|14.0|400|VIII
mitsubishi_colt|Mitsubishi|Colt|1962|2013|jp|hatch|150|8.5|800|VI
mitsubishi_galant|Mitsubishi|Galant|1969|2012|jp|sedan|160|9.0|800|IX
mitsubishi_diamante|Mitsubishi|Diamante|1990|2005|jp|sedan|210|8.0|900|II
mitsubishi_starion|Mitsubishi|Starion|1982|1989|jp|coupe|180|7.5|1200|I
mitsubishi_fto|Mitsubishi|FTO|1994|2000|jp|coupe|200|7.0|900|I
mitsubishi_delica|Mitsubishi|Delica|1968|2027|jp|van|170|11.0|2500|D5
mitsubishi_mirage|Mitsubishi|Mirage|1978|2027|jp|hatch|78|12.0|700|VI
mitsubishi_xpander|Mitsubishi|Xpander|2017|2027|jp|van|105|12.5|1600|I
suzuki_alto|Suzuki|Alto|1979|2027|jp|hatch|68|13.0|600|IX
suzuki_cervo|Suzuki|Cervo|1977|2009|jp|hatch|60|13.5|400|VI
suzuki_wagonr|Suzuki|Wagon R|1993|2027|jp|hatch|64|13.0|700|VI
suzuki_hustler|Suzuki|Hustler|2014|2027|jp|hatch|52|14.0|900|I
suzuki_ignis|Suzuki|Ignis|2000|2027|jp|hatch|90|11.5|1200|III
suzuki_baleno|Suzuki|Baleno|1995|2027|jp|hatch|115|10.0|1300|II
suzuki_ciaz|Suzuki|Ciaz|2014|2027|jp|sedan|105|11.0|1100|I
suzuki_ertiga|Suzuki|Ertiga|2012|2027|jp|van|105|12.0|1200|II
suzuki_grand_vitara|Suzuki|Grand Vitara|1998|2027|jp|suv|140|11.0|1800|IV
suzuki_samurai|Suzuki|Samurai|1985|1995|jp|suv|64|16.0|700|I
suzuki_carry|Suzuki|Carry|1961|2027|jp|van|80|14.0|800|XII
daihatsu_mira|Daihatsu|Mira|1980|2027|jp|hatch|64|13.0|600|IX
daihatsu_move|Daihatsu|Move|1995|2027|jp|hatch|64|13.0|700|VI
daihatsu_terios|Daihatsu|Terios|1997|2027|jp|suv|140|11.0|1200|II
daihatsu_materia|Daihatsu|Materia|2006|2012|jp|hatch|103|11.0|500|I
daihatsu_sirion|Daihatsu|Sirion|1998|2015|jp|hatch|87|11.0|500|II
daihatsu_rocky|Daihatsu|Rocky|2019|2027|jp|suv|100|11.0|1600|I
lexus_ct|Lexus|CT|2010|2022|jp|hatch|136|10.0|1500|ZWA10
lexus_hs|Lexus|HS|2009|2012|jp|sedan|190|8.5|1200|ANF10
lexus_sc|Lexus|SC|1991|2010|jp|coupe|288|6.5|2500|Z40
lexus_rz|Lexus|RZ|2022|2027|jp|suv|313|5.6|5000|XEBM10
lexus_lbx|Lexus|LBX|2023|2027|jp|suv|136|9.0|3000|I
lexus_tx|Lexus|TX|2023|2027|jp|suv|366|6.5|5500|I
infiniti_q30|Infiniti|Q30|2015|2019|jp|hatch|156|9.0|1500|I
infiniti_q60|Infiniti|Q60|2013|2022|jp|coupe|405|5.0|3000|V37
infiniti_qx50|Infiniti|QX50|2013|2027|jp|suv|268|7.0|3000|J55
infiniti_qx60|Infiniti|QX60|2013|2027|jp|suv|295|7.5|4000|L51
infiniti_qx80|Infiniti|QX80|2010|2027|jp|suv|405|6.0|6000|Z62
acura_tlx|Acura|TLX|2014|2027|jp|sedan|272|6.0|2500|I
acura_rdx|Acura|RDX|2006|2027|jp|suv|272|6.5|3000|III
acura_mdx|Acura|MDX|2000|2027|jp|suv|290|6.5|3500|IV
kia_picanto|Kia|Picanto|2004|2027|kr|hatch|84|12.0|700|III
kia_venga|Kia|Venga|2009|2019|kr|hatch|90|11.5|600|I
kia_niro|Kia|Niro|2016|2027|kr|suv|141|9.5|2000|II
kia_ev9|Kia|EV9|2023|2027|kr|suv|384|5.3|6000|I
kia_telluride|Kia|Telluride|2019|2027|kr|suv|291|7.0|4500|I
kia_mohave|Kia|Mohave|2008|2027|kr|suv|260|8.5|3500|I
hyundai_getz|Hyundai|Getz|2002|2011|kr|hatch|97|11.0|400|I
hyundai_atos|Hyundai|Atos|1997|2014|kr|hatch|55|14.0|350|I
hyundai_matrix|Hyundai|Matrix|2001|2013|kr|hatch|122|10.5|400|I
hyundai_ix35|Hyundai|ix35|2010|2015|kr|suv|150|10.0|1200|I
hyundai_veracruz|Hyundai|Veracruz|2006|2015|kr|suv|260|8.5|1200|I
hyundai_nexo|Hyundai|Nexo|2018|2027|kr|suv|163|9.2|3500|I
hyundai_ioniq5|Hyundai|Ioniq 5|2021|2027|kr|hatch|325|5.2|3500|NE
hyundai_ioniq6|Hyundai|Ioniq 6|2022|2027|kr|sedan|325|5.1|4000|CE
hyundai_bayon|Hyundai|Bayon|2021|2027|kr|suv|100|10.5|1500|I
hyundai_kona|Hyundai|Kona|2017|2027|kr|suv|198|7.9|2200|II
hyundai_venue|Hyundai|Venue|2019|2027|kr|suv|123|10.5|1500|I
genesis_gv60|Genesis|GV60|2021|2027|kr|suv|490|4.0|5000|I
byd_qin|BYD|Qin|2013|2027|cn|sedan|218|7.0|1500|I
byd_yuan|BYD|Yuan|2016|2027|cn|suv|204|7.5|2000|I
byd_seal_u|BYD|Seal U|2023|2027|cn|suv|517|4.4|3500|I
nio_es8|NIO|ES8|2018|2027|cn|suv|653|4.1|5500|II
nio_et5|NIO|ET5|2022|2027|cn|sedan|490|4.0|4500|I
zeekr_009|Zeekr|009|2023|2027|cn|van|536|4.5|6000|I
li_l8|Li Auto|L8|2022|2027|cn|suv|449|5.3|5500|I
leapmotor_c11|Leapmotor|C11|2021|2027|cn|suv|272|7.9|2500|I
ora_goodcat|Ora|Good Cat|2020|2027|cn|hatch|143|8.5|1800|I
xiaomi_su7|Xiaomi|SU7|2024|2027|cn|sedan|673|2.8|4000|I
aito_m5|AITO|M5|2022|2027|cn|suv|496|4.5|3500|I
aito_m7|AITO|M7|2022|2027|cn|suv|449|4.8|4000|I
avatr_11|Avatr|11|2022|2027|cn|suv|578|4.0|5000|I
hiphi_x|HiPhi|X|2021|2027|cn|suv|598|3.9|6000|I
gac_gs8|GAC|GS8|2016|2027|cn|suv|252|8.0|3000|II
gac_gs4|GAC|GS4|2015|2027|cn|suv|177|9.0|2000|I
baic_bj40|BAIC|BJ40|2013|2027|cn|suv|218|9.5|2500|I
wuling_hongguang|Wuling|Hongguang|2010|2027|cn|van|99|13.0|700|I
baojun_510|Baojun|510|2017|2022|cn|suv|112|11.5|1200|I
changan_cs35|Changan|CS35|2012|2027|cn|suv|143|10.0|1500|II
changan_cs55|Changan|CS55|2017|2027|cn|suv|188|9.0|1800|II
changan_unit|Changan|UNI-T|2020|2027|cn|suv|188|8.5|2000|I
changan_univ|Changan|UNI-V|2022|2027|cn|sedan|188|7.5|2000|I
geely_emgrand|Geely|Emgrand|2009|2027|cn|sedan|126|10.5|1300|IV
haval_h9|Haval|H9|2014|2027|cn|suv|245|9.0|3500|I
haval_h5|Haval|H5|2010|2027|cn|suv|190|10.0|2200|II
greatwall_poer|Great Wall|Poer|2019|2027|cn|pickup|218|9.5|2800|I
chery_qq|Chery|QQ|2003|2022|cn|hatch|68|14.0|400|I
chery_bonus|Chery|Bonus|2010|2017|cn|sedan|109|11.0|500|I
`;

  const MODELS = (RAW + RAW2).trim().split('\n').map((line, i) => {
    const [id, brand, name, y0, y1, region, body, hp, accel, priceK, gen] = line.split('|');
    const value = Number(priceK) * 1000;
    const tier = value < 250000 ? 'start' : value < 1500000 ? 'mid' : 'dream';
    const platform = { ru: 'ru', jp: 'jp', kr: 'kr', us: 'us', de: 'de', cn: 'cn' }[region] || 'de';
    return {
      id, brand, name, year: Number(y0), generation: gen || 'I',
      years: [Number(y0), Number(y1)],
      markets: [region === 'de' ? 'eu' : region],
      body, platform, tier,
      power: Number(hp), accel, value,
      diff: tier === 'start' ? 1 : tier === 'mid' ? 2 + (value > 800000 ? 1 : 0) : 4,
      geo: { len: .84, roof: .52, roofPos: .30, roofLen: .38 },
      slots: ['Кузов', 'Двигатель', 'КПП', 'Подвеска', 'Колёса', 'Салон'],
      body_desc: `${BODY[body] || 'car'}, ${SIG[brand] || 'clean body lines'}, ${COLORS[i % COLORS.length]} paint`,
      source: 'catalog v2: nameplate years and market (internal reference)',
    };
  });

  root.RAZBORKA_CARS400 = { models: MODELS, raw: RAW };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RAZBORKA_CARS400;
})(typeof window !== 'undefined' ? window : globalThis);
