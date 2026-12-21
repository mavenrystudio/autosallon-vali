# Auto Salloni VALI - Inventory review

Generated from [data/inventory.json](./data/inventory.json). Source SHA-256 at generation: `3a496c9de318eb316efc0a195ed18c00a7494b0550502fb20c629f253244006d`.

> This is a historical audit worksheet, not a live publication control or seed manifest. The later full-catalog policy supersedes the pending-selection recommendations below.

## Field and data notes

- Source records: **168**; order below matches the JSON array.
- Missing in source: year 10; price 163; currency 168; mileage 87; fuel 55; transmission 43. A "Not supplied" cell is not inferred or filled.
- The vehicle `published` field is absent from all 168 JSON records. Price visibility is separate: 5 records set pricePublished=true; 163 set it false. Currency is not supplied for any record, including priced vehicles.
- Mileage review: 13 records have a free-text mileage note but no numeric mileage. Notes such as `012 km` and `015 KM` are ambiguous and should be confirmed as written; no units or missing digits were inferred. Their IDs and exact source notes appear in the table.
- A coarse numeric sanity check found no out-of-range years (1950-2027), prices (0-1,000,000), or numeric mileages (0-1,000,000). This does not validate the accuracy of source-posted values.
- Featured: 8; archived: 6; status distribution: unverified 168.
- Images: 819 image records (2 vehicles x 3, 17 vehicles x 4, 149 vehicles x 5); 0 missing/unsafe local references across 5106 file/format references checked.
- No duplicate IDs, slugs, canonical IDs, or source URLs; no exact duplicate signature matched across make/model/specifications and image paths. 6 rows explicitly reference duplicateOf, and 6 of those targets exist.
- 26 repeated cluster keys cover 67 records. These are possible same make/model/year candidates only; they are not confirmed duplicates unless duplicateOf explicitly says so.

## Current full-catalog policy

The original JSON remains unchanged. The application now maps all 168 records into the admin inventory; 162 non-archived vehicles are eligible for public display and the six archived rows remain manageable but unpublished. Initial price visibility and homepage featuring are both off. The seed validates duplicate IDs and all local image paths, creates missing rows only, and never updates or deletes existing vehicle records.

The previous selection-workflow recommendation is superseded. The duplicate and missing-data notes below remain useful owner review prompts, but do not hide or remove inventory records.

## Duplicate review groups

Explicit duplicateOf relationships are source-marked duplicates. Repeated cluster keys are only candidates because several vehicles can share a make/model/year.

| Group | Cluster | Count | Inventory IDs |
|---|---|---:|---|
| C01 | Volkswagen / Caddy Maxi / 2016 | 2 | `volkswagen-caddy-maxi-2016`, `volkswagen-caddy-maxi-2016-24241186` |
| C02 | Audi / A6 Matrix / 2016 | 4 | `audi-a6-matrix-2016`, `audi-a6-matrix-2016-63969944`, `audi-a6-matrix-2016-56890316`, `audi-a6-matrix-2016-45206108` |
| C03 | Volkswagen / Golf 7.5 / 2020 | 2 | `volkswagen-golf-7.5-2020`, `volkswagen-golf-7.5-2020-79008056` |
| C04 | Volkswagen / Golf 8 Style / 2022 | 5 | `volkswagen-golf-8-style-2022`, `volkswagen-golf-8-style-2022-27339202`, `volkswagen-golf-8-style-2022-16174300`, `volkswagen-golf-8-style-2022-13373584`, `volkswagen-golf-8-style-2022-91741772` |
| C05 | Volkswagen / T-ROC / 2020 | 2 | `volkswagen-t-roc-2020`, `volkswagen-t-roc-2020-20612242` |
| C06 | Volkswagen / Golf 8 / 2021 | 2 | `volkswagen-golf-8-2021`, `volkswagen-golf-8-2021-91998746` |
| C07 | Volkswagen / Passat / 2016 | 3 | `volkswagen-passat-2016`, `volkswagen-passat-2016-95601062`, `volkswagen-passat-2016-86081594` |
| C08 | BMW / X1 / 2017 | 2 | `bmw-x1-2017`, `bmw-x1-2017-21664840` |
| C09 | Volkswagen / Golf 7 / 2014 | 5 | `volkswagen-golf-7-2014`, `volkswagen-golf-7-2014-17239876`, `volkswagen-golf-7-2014-06404674`, `volkswagen-golf-7-2014-98167964`, `volkswagen-golf-7-2014-46155782` |
| C10 | Audi / A6 / 2020 | 2 | `audi-a6-2020`, `audi-a6-2020-21604492` |
| C11 | Volkswagen / Passat / 2012 | 2 | `volkswagen-passat-2012`, `volkswagen-passat-2012-43434362` |
| C12 | Audi / A6 / 2016 | 3 | `audi-a6-2016`, `audi-a6-2016-16180510`, `audi-a6-2016-16178236` |
| C13 | Volkswagen / Tiguan / 2021 | 2 | `volkswagen-tiguan-2021`, `volkswagen-tiguan-2021-99026054` |
| C14 | Audi / A6 Matrix / Year not supplied | 2 | `audi-a6-matrix`, `audi-a6-matrix-72773606` |
| C15 | Volkswagen / Tiguan Highline / 2022 | 2 | `volkswagen-tiguan-highline-2022`, `volkswagen-tiguan-highline-2022-14049448` |
| C16 | Volkswagen / Golf 7 / 2016 | 2 | `volkswagen-golf-7-2016`, `volkswagen-golf-7-2016-05445988` |
| C17 | Volkswagen / Passat / 2013 | 2 | `volkswagen-passat-2013`, `volkswagen-passat-2013-67493120` |
| C18 | Audi / A6 / 2012 | 3 | `audi-a6-2012`, `audi-a6-2012-98346770`, `audi-a6-2012-76747544` |
| C19 | Volkswagen / Passat / 2015 | 4 | `volkswagen-passat-2015`, `volkswagen-passat-2015-99023948`, `volkswagen-passat-2015-62804714`, `volkswagen-passat-2015-59629664` |
| C20 | Volkswagen / Golf 7.5 / 2018 | 2 | `volkswagen-golf-7.5-2018`, `volkswagen-golf-7.5-2018-42029468` |
| C21 | Volkswagen / Golf 7 / 2013 | 3 | `volkswagen-golf-7-2013`, `volkswagen-golf-7-2013-95481044`, `volkswagen-golf-7-2013-58317860` |
| C22 | Audi / Q5 50TDI / 2018 | 2 | `audi-q5-50tdi-2018`, `audi-q5-50tdi-2018-82502102` |
| C23 | Volkswagen / Golf 7 / 2015 | 2 | `volkswagen-golf-7-2015`, `volkswagen-golf-7-2015-57912398` |
| C24 | Volkswagen / Passat / 2017 | 2 | `volkswagen-passat-2017`, `volkswagen-passat-2017-76225172` |
| C25 | Volkswagen / Caddy / Year not supplied | 3 | `volkswagen-caddy`, `volkswagen-caddy-74969150`, `volkswagen-caddy-74509844` |
| C26 | Volkswagen / Golf 6 / 2010 | 2 | `volkswagen-golf-6-2010`, `volkswagen-golf-6-2010-51823298` |

### Explicit duplicateOf links

| Duplicate inventory ID | Target ID | Target exists | Archived | Source reason |
|---|---|---:|---:|---|
| `volkswagen-golf-8-style-2022-27339202` | `volkswagen-golf-8-style-2022` | Yes | Yes | Postim i përsëritur i volkswagen-golf-8-style-2022 (2026-11-05), me kilometrazh identik 180000 km. |
| `audi-a6-2020-21604492` | `audi-a6-2020` | Yes | Yes | Postim i përsëritur i audi-a6-2020 (2026-10-23), me kilometrazh identik 150000 km. |
| `volkswagen-t-roc-2020-20612242` | `volkswagen-t-roc-2020` | Yes | Yes | Postim i përsëritur i volkswagen-t-roc-2020 (2026-11-02), me kilometrazh identik 204000 km. |
| `volkswagen-golf-8-style-2022-16174300` | `volkswagen-golf-8-style-2022` | Yes | Yes | Postim i përsëritur i volkswagen-golf-8-style-2022 (2026-11-05), me kilometrazh identik 180000 km. |
| `volkswagen-golf-7-2014-98167964` | `volkswagen-golf-7-2014-06404674` | Yes | Yes | Postim i përsëritur i volkswagen-golf-7-2014-06404674 (2026-04-18), me kilometrazh identik 230000 km. |
| `volkswagen-passat-2016-86081594` | `volkswagen-passat-2016-95601062` | Yes | Yes | Postim i përsëritur i volkswagen-passat-2016-95601062 (2026-01-13), me kilometrazh identik 180000 km. |

## Vehicle selection worksheet

In the "Published / price shown" column, the first value is the source vehicle `published` field and the second is `pricePublished`. `Unset` means absent from source. Review flags identify verification work; no row is auto-excluded.

| # | Inventory ID | Make | Model | Year | Price | Currency | Mileage | Fuel | Transmission | Published / price shown | Featured | Images | Review flags | Recommendation |
|---:|---|---|---|---:|---:|---|---|---|---|---|---:|---:|---|---|
| 001 | volkswagen-tiguan-2023 | Volkswagen | Tiguan | 2023 | Not supplied | Not supplied | 197,000 km | Diesel | DSG | Unset / No | Yes | 5 | None noted | Pending owner decision |
| 002 | volkswagen-caddy-maxi-2016 | Volkswagen | Caddy Maxi | 2016 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | Yes | 5 | Possible repeat cluster C01 (not confirmed) | Pending owner decision |
| 003 | audi-a6-matrix-premium-2016 | Audi | A6 Matrix Premium | 2016 | Not supplied | Not supplied | 182,000 km | Diesel | Automatik | Unset / No | Yes | 5 | None noted | Pending owner decision |
| 004 | audi-a6-matrix-2016 | Audi | A6 Matrix | 2016 | Not supplied | Not supplied | 185,000 km | Diesel | Automatik | Unset / No | No | 5 | Possible repeat cluster C02 (not confirmed) | Pending owner decision |
| 005 | audi-a6-2018 | Audi | A6 | 2018 | Not supplied | Not supplied | 230,000 km | Diesel | Automatik | Unset / No | Yes | 5 | None noted | Pending owner decision |
| 006 | volkswagen-golf-7.5-2020 | Volkswagen | Golf 7.5 | 2020 | Not supplied | Not supplied | 220,000 km | Diesel | DSG | Unset / No | Yes | 5 | Possible repeat cluster C03 (not confirmed) | Pending owner decision |
| 007 | bmw-118d-2017 | BMW | 118D | 2017 | Not supplied | Not supplied | 230,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 008 | volkswagen-tiguan-2018 | Volkswagen | Tiguan | 2018 | Not supplied | Not supplied | 214,000 km | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 009 | jaguar-xe-2016 | Jaguar | XE | 2016 | Not supplied | Not supplied | 213,000 km | Diesel | Automatik | Unset / No | Yes | 5 | None noted | Pending owner decision |
| 010 | mercedes-benz-e250-4matic-2012 | Mercedes-Benz | E250 4Matic | 2012 | 6,900 | Not supplied | Not supplied | Not supplied | Not supplied | Unset / Yes | Yes | 5 | None noted | Pending owner decision |
| 011 | volkswagen-golf-7-2017 | Volkswagen | Golf 7 | 2017 | Not supplied | Not supplied | Not supplied | Benzin | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 012 | volkswagen-golf-8-style-2022 | Volkswagen | Golf 8 Style | 2022 | 21,900 | Not supplied | 180,000 km | Not supplied | Not supplied | Unset / Yes | Yes | 4 | Possible repeat cluster C04 (not confirmed) | Pending owner decision |
| 013 | volkswagen-t-roc-2020 | Volkswagen | T-ROC | 2020 | Not supplied | Not supplied | 204,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C05 (not confirmed) | Pending owner decision |
| 014 | volkswagen-golf-8-2021 | Volkswagen | Golf 8 | 2021 | 18,700 | Not supplied | Not supplied | Diesel | DSG | Unset / Yes | No | 5 | Possible repeat cluster C06 (not confirmed) | Pending owner decision |
| 015 | bmw-gt530-2011 | BMW | GT530 | 2011 | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 016 | volkswagen-passat-2016 | Volkswagen | Passat | 2016 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C07 (not confirmed) | Pending owner decision |
| 017 | bmw-x1-2017 | BMW | X1 | 2017 | 14,500 | Not supplied | 255,000 km | Diesel | Automatik | Unset / Yes | No | 4 | Possible repeat cluster C08 (not confirmed) | Pending owner decision |
| 018 | volkswagen-golf-7-2014 | Volkswagen | Golf 7 | 2014 | Not supplied | Not supplied | 286,000 km | Diesel | DSG | Unset / No | No | 4 | Possible repeat cluster C09 (not confirmed) | Pending owner decision |
| 019 | volkswagen-tiguan-2015 | Volkswagen | Tiguan | 2015 | Not supplied | Not supplied | 274,000 km | Diesel | DSG | Unset / No | No | 4 | None noted | Pending owner decision |
| 020 | audi-a6-2020 | Audi | A6 | 2020 | Not supplied | Not supplied | 150,000 km | Diesel | Automatik | Unset / No | No | 4 | Possible repeat cluster C10 (not confirmed) | Pending owner decision |
| 021 | volkswagen-passat-2012 | Volkswagen | Passat | 2012 | Not supplied | Not supplied | 238,000 km | Diesel | DSG | Unset / No | No | 4 | Possible repeat cluster C11 (not confirmed) | Pending owner decision |
| 022 | audi-a6-2016 | Audi | A6 | 2016 | Not supplied | Not supplied | 160,000 km | Diesel | Not supplied | Unset / No | No | 5 | Possible repeat cluster C12 (not confirmed) | Pending owner decision |
| 023 | volkswagen-golf-8-style-2022-27339202 | Volkswagen | Golf 8 Style | 2022 | Not supplied | Not supplied | 180,000 km | Not supplied | Not supplied | Unset / No | No | 5 | Explicit duplicate of volkswagen-golf-8-style-2022; Archived; Possible repeat cluster C04 (not confirmed) | Pending owner decision |
| 024 | volkswagen-golf-7.5-r-line-2018 | Volkswagen | Golf 7.5 R-Line | 2018 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 025 | bmw-125d-2016 | BMW | 125D | 2016 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 026 | volkswagen-passat-2018 | Volkswagen | Passat | 2018 | Not supplied | Not supplied | 116,000 km | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 027 | bmw-320d-x-drive-2014 | BMW | 320D X-drive | 2014 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 4 | None noted | Pending owner decision |
| 028 | volkswagen-caddy-maxi-2016-24241186 | Volkswagen | Caddy Maxi | 2016 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C01 (not confirmed) | Pending owner decision |
| 029 | audi-a4-quattro-2022 | Audi | A4 Quattro | 2022 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 030 | volkswagen-tiguan-allspace-2018 | Volkswagen | Tiguan Allspace | 2018 | Not supplied | Not supplied | 214,000 km | Diesel | DSG | Unset / No | No | 4 | None noted | Pending owner decision |
| 031 | bmw-x1-2017-21664840 | BMW | X1 | 2017 | Not supplied | Not supplied | 260,000 km | Diesel | Automatik | Unset / No | No | 4 | Possible repeat cluster C08 (not confirmed) | Pending owner decision |
| 032 | audi-a6-2020-21604492 | Audi | A6 | 2020 | Not supplied | Not supplied | 150,000 km | Diesel | Automatik | Unset / No | No | 5 | Explicit duplicate of audi-a6-2020; Archived; Possible repeat cluster C10 (not confirmed) | Pending owner decision |
| 033 | audi-a6-matrix-s-line-2016 | Audi | A6 Matrix S-LINE | 2016 | Not supplied | Not supplied | 180,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 034 | volkswagen-t-roc-2020-20612242 | Volkswagen | T-ROC | 2020 | Not supplied | Not supplied | 204,000 km | Diesel | DSG | Unset / No | No | 5 | Explicit duplicate of volkswagen-t-roc-2020; Archived; Possible repeat cluster C05 (not confirmed) | Pending owner decision |
| 035 | bmw-530d-xdrive-2015 | BMW | 530D xDRIVE | 2015 | Not supplied | Not supplied | 240,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 036 | mercedes-benz-c-220-2010 | Mercedes-Benz | C 220 | 2010 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 4 | None noted | Pending owner decision |
| 037 | volkswagen-tiguan-2021 | Volkswagen | Tiguan | 2021 | Not supplied | Not supplied | 220,000 km | Not supplied | Not supplied | Unset / No | No | 5 | Possible repeat cluster C13 (not confirmed) | Pending owner decision |
| 038 | audi-a6-matrix | Audi | A6 Matrix | Not supplied | Not supplied | Not supplied | 190,000 km | Diesel | Automatik | Unset / No | No | 5 | Possible repeat cluster C14 (not confirmed); Year not supplied | Pending owner decision |
| 039 | renault-clio-2019 | Renault | Clio | 2019 | Not supplied | Not supplied | 80,000 km | Diesel | Automatik | Unset / No | No | 4 | None noted | Pending owner decision |
| 040 | mercedes-benz-c-220-2014 | Mercedes-Benz | C 220 | 2014 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 041 | audi-a3-sportback-2018 | Audi | A3 Sportback | 2018 | Not supplied | Not supplied | 217,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 042 | volkswagen-tiguan-highline-2020 | Volkswagen | Tiguan Highline | 2020 | Not supplied | Not supplied | 211,000 km | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 043 | volkswagen-tiguan-highline-2022 | Volkswagen | Tiguan Highline | 2022 | Not supplied | Not supplied | 250,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C15 (not confirmed) | Pending owner decision |
| 044 | volkswagen-golf-4-2002 | Volkswagen | Golf 4 | 2002 | Not supplied | Not supplied | 261,000 km | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 045 | volkswagen-golf-5-line-2005 | Volkswagen | Golf 5 Line | 2005 | Not supplied | Not supplied | 289,000 km | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 046 | mercedes-benz-e280-2005 | Mercedes-Benz | E280 | 2005 | Not supplied | Not supplied | 350,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 047 | volkswagen-golf-6-2011 | Volkswagen | Golf 6 | 2011 | Not supplied | Not supplied | Not supplied | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 048 | volkswagen-golf-7-2014-17239876 | Volkswagen | Golf 7 | 2014 | Not supplied | Not supplied | 249,000 km | Diesel | DSG | Unset / No | No | 4 | Possible repeat cluster C09 (not confirmed) | Pending owner decision |
| 049 | audi-a6-2016-16180510 | Audi | A6 | 2016 | Not supplied | Not supplied | 205,000 km | Not supplied | Automatik | Unset / No | No | 4 | Possible repeat cluster C12 (not confirmed) | Pending owner decision |
| 050 | audi-a6-2016-16178236 | Audi | A6 | 2016 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | Possible repeat cluster C12 (not confirmed) | Pending owner decision |
| 051 | audi-a3-2012 | Audi | A3 | 2012 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 052 | volkswagen-golf-8-style-2022-16174300 | Volkswagen | Golf 8 Style | 2022 | Not supplied | Not supplied | 180,000 km | Diesel | DSG | Unset / No | No | 5 | Explicit duplicate of volkswagen-golf-8-style-2022; Archived; Possible repeat cluster C04 (not confirmed) | Pending owner decision |
| 053 | volkswagen-tiguan-highline-2022-14049448 | Volkswagen | Tiguan Highline | 2022 | Not supplied | Not supplied | 190,000 km | Diesel | DSG | Unset / No | No | 3 | Possible repeat cluster C15 (not confirmed) | Pending owner decision |
| 054 | volkswagen-jetta-2015 | Volkswagen | Jetta | 2015 | Not supplied | Not supplied | 280,000 km | Diesel | DSG | Unset / No | No | 4 | None noted | Pending owner decision |
| 055 | volkswagen-golf-7-2016 | Volkswagen | Golf 7 | 2016 | Not supplied | Not supplied | Not supplied | Benzin | DSG | Unset / No | No | 5 | Possible repeat cluster C16 (not confirmed) | Pending owner decision |
| 056 | volkswagen-golf-8-style-2022-13373584 | Volkswagen | Golf 8 Style | 2022 | Not supplied | Not supplied | 177,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C04 (not confirmed) | Pending owner decision |
| 057 | volkswagen-tiguan-highline-2018 | Volkswagen | Tiguan Highline | 2018 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 058 | mercedes-benz-e350-2009 | Mercedes-Benz | E350 | 2009 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 059 | volkswagen-golf-5-2004 | Volkswagen | Golf 5 | 2004 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 060 | volkswagen-passat-2013 | Volkswagen | Passat | 2013 | Not supplied | Not supplied | 330,000 km | Benzin | DSG | Unset / No | No | 5 | Possible repeat cluster C17 (not confirmed) | Pending owner decision |
| 061 | volkswagen-tiguan-2013 | Volkswagen | Tiguan | 2013 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 062 | land-rover-range-rover-hse-2017 | Land Rover | Range Rover HSE | 2017 | Not supplied | Not supplied | 199,000 km | Diesel | Not supplied | Unset / No | No | 4 | None noted | Pending owner decision |
| 063 | audi-q3 | Audi | Q3 | Not supplied | Not supplied | Not supplied | 297,000 km | Diesel | Automatik | Unset / No | No | 5 | Year not supplied | Pending owner decision |
| 064 | volkswagen-tiguan-2012 | Volkswagen | Tiguan | 2012 | Not supplied | Not supplied | 280,000 km | Diesel | DSG | Unset / No | No | 4 | None noted | Pending owner decision |
| 065 | volkswagen-golf-7-2014-06404674 | Volkswagen | Golf 7 | 2014 | Not supplied | Not supplied | 230,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C09 (not confirmed) | Pending owner decision |
| 066 | audi-sq5-2015 | Audi | SQ5 | 2015 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 067 | audi-a6-2012 | Audi | A6 | 2012 | Not supplied | Not supplied | 255,000 km | Diesel | Not supplied | Unset / No | No | 5 | Possible repeat cluster C18 (not confirmed) | Pending owner decision |
| 068 | volkswagen-golf-8-r-line-2022 | Volkswagen | Golf 8 R-Line | 2022 | Not supplied | Not supplied | 150,000 km | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 069 | volkswagen-golf-7-2016-05445988 | Volkswagen | Golf 7 | 2016 | 8,999 | Not supplied | Not supplied | Diesel | DSG | Unset / Yes | No | 5 | Possible repeat cluster C16 (not confirmed) | Pending owner decision |
| 070 | mercedes-benz-e220d-4matic-amg-2021 | Mercedes-Benz | E220d 4MATIC AMG | 2021 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 071 | skoda-octavia-2013 | Škoda | Octavia | 2013 | Not supplied | Not supplied | 275,000 km | Diesel | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 072 | volkswagen-golf-6-plus-2013 | Volkswagen | Golf 6 Plus | 2013 | Not supplied | Not supplied | 229,000 km | Not supplied | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 073 | volkswagen-golf-6-2009 | Volkswagen | Golf 6 | 2009 | Not supplied | Not supplied | 298,000 km | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 074 | volkswagen-golf-5-line-2004 | Volkswagen | Golf 5 Line | 2004 | Not supplied | Not supplied | Not supplied | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 075 | audi-a4-s-line-2012 | Audi | A4 S-Line | 2012 | Not supplied | Not supplied | 270,000 km | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 076 | volkswagen-touran-2007 | Volkswagen | Touran | 2007 | Not supplied | Not supplied | Not supplied | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 077 | mercedes-benz-gl-350-4matic-2012 | Mercedes-Benz | GL 350 4MATIC | 2012 | Not supplied | Not supplied | 270,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 078 | volkswagen-passat-2015 | Volkswagen | Passat | 2015 | Not supplied | Not supplied | Not supplied | Not supplied | Manuell | Unset / No | No | 5 | Possible repeat cluster C19 (not confirmed) | Pending owner decision |
| 079 | mercedes-benz-e-class-w211-2004 | Mercedes-Benz | E-CLASS W211 | 2004 | Not supplied | Not supplied | 277,000 km | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 080 | volkswagen-tiguan-2021-99026054 | Volkswagen | Tiguan | 2021 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C13 (not confirmed) | Pending owner decision |
| 081 | volkswagen-passat-2015-99023948 | Volkswagen | Passat | 2015 | Not supplied | Not supplied | Not supplied | Diesel | Manuell | Unset / No | No | 5 | Possible repeat cluster C19 (not confirmed) | Pending owner decision |
| 082 | bmw-x5-30d-2011 | BMW | X5 30D | 2011 | Not supplied | Not supplied | 280,000 km | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 083 | audi-a6-2012-98346770 | Audi | A6 | 2012 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | Possible repeat cluster C18 (not confirmed) | Pending owner decision |
| 084 | volkswagen-golf-7-2014-98167964 | Volkswagen | Golf 7 | 2014 | Not supplied | Not supplied | 230,000 km | Diesel | DSG | Unset / No | No | 5 | Explicit duplicate of volkswagen-golf-7-2014-06404674; Archived; Possible repeat cluster C09 (not confirmed) | Pending owner decision |
| 085 | volkswagen-golf-7.5-2018 | Volkswagen | Golf 7.5 | 2018 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C20 (not confirmed) | Pending owner decision |
| 086 | bmw-328d-xdrive-2014 | BMW | 328d xDrive | 2014 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 087 | mercedes-benz-c-class-c180-2011 | Mercedes-Benz | C-Class C180 | 2011 | Not supplied | Not supplied | 320,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 088 | volkswagen-golf-7-2013 | Volkswagen | Golf 7 | 2013 | Not supplied | Not supplied | 300,000 km | Diesel | Manuell | Unset / No | No | 5 | Possible repeat cluster C21 (not confirmed) | Pending owner decision |
| 089 | mercedes-benz-c-class-amg-line-2015 | Mercedes-Benz | C-Class AMG Line | 2015 | Not supplied | Not supplied | 245,000 km | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 090 | volkswagen-passat-2016-95601062 | Volkswagen | Passat | 2016 | Not supplied | Not supplied | 180,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C07 (not confirmed) | Pending owner decision |
| 091 | audi-a6 | Audi | A6 | Not supplied | Not supplied | Not supplied | 288,000 km | Diesel | Automatik | Unset / No | No | 5 | Year not supplied | Pending owner decision |
| 092 | volkswagen-golf-7-2013-95481044 | Volkswagen | Golf 7 | 2013 | Not supplied | Not supplied | 288,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C21 (not confirmed) | Pending owner decision |
| 093 | volkswagen-golf-5-2005 | Volkswagen | Golf 5 | 2005 | Not supplied | Not supplied | Not numeric; 280 km | Diesel | Not supplied | Unset / No | No | 5 | Mileage note: 280 km | Pending owner decision |
| 094 | bmw-116d-2016 | BMW | 116d | 2016 | Not supplied | Not supplied | 174,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 095 | opel-corsa-2015 | Opel | Corsa | 2015 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 096 | mercedes-benz-c220-2012 | Mercedes-Benz | C220 | 2012 | Not supplied | Not supplied | 280,000 km | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 097 | volkswagen-golf-8-2021-91998746 | Volkswagen | Golf 8 | 2021 | Not supplied | Not supplied | 150,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C06 (not confirmed) | Pending owner decision |
| 098 | mercedes-benz-c220-2014 | Mercedes-Benz | C220 | 2014 | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 099 | volkswagen-golf-8-style-2022-91741772 | Volkswagen | Golf 8 Style | 2022 | Not supplied | Not supplied | 170,000 km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C04 (not confirmed) | Pending owner decision |
| 100 | volkswagen-touran-2003 | Volkswagen | Touran | 2003 | Not supplied | Not supplied | 202,000 km | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 101 | volkswagen-golf-7-gti-2015 | Volkswagen | Golf 7 GTI | 2015 | Not supplied | Not supplied | Not supplied | Benzin | Tiptronic | Unset / No | No | 5 | None noted | Pending owner decision |
| 102 | bmw-120d-xdrive-2015 | BMW | 120D xDrive | 2015 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 103 | audi-q3-2015 | Audi | Q3 | 2015 | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 104 | volkswagen-passat-2011 | Volkswagen | Passat | 2011 | Not supplied | Not supplied | 250,000 km | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 105 | audi-a4-allroad-2017 | Audi | A4 Allroad | 2017 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 106 | audi-q5-50tdi-2018 | Audi | Q5 50TDI | 2018 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | Possible repeat cluster C22 (not confirmed) | Pending owner decision |
| 107 | volkswagen-passat-2016-86081594 | Volkswagen | Passat | 2016 | Not supplied | Not supplied | 180,000 km | Not supplied | DSG | Unset / No | No | 5 | Explicit duplicate of volkswagen-passat-2016-95601062; Archived; Possible repeat cluster C07 (not confirmed) | Pending owner decision |
| 108 | volkswagen-tiguan-2019 | Volkswagen | Tiguan | 2019 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 109 | bmw-gt-530d-2011 | BMW | GT 530D | 2011 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 110 | mercedes-benz-ml | Mercedes-Benz | ML | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | Year not supplied | Pending owner decision |
| 111 | volkswagen-golf-7-2015 | Volkswagen | Golf 7 | 2015 | Not supplied | Not supplied | 240,000 km | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C23 (not confirmed) | Pending owner decision |
| 112 | mercedes-benz-c220-2013 | Mercedes-Benz | C220 | 2013 | Not supplied | Not supplied | 280,000 km | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 113 | volkswagen-passat-2017 | Volkswagen | Passat | 2017 | Not supplied | Not supplied | Not supplied | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C24 (not confirmed) | Pending owner decision |
| 114 | audi-q5-50tdi-2018-82502102 | Audi | Q5 50TDI | 2018 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | Possible repeat cluster C22 (not confirmed) | Pending owner decision |
| 115 | mercedes-benz-e250-amg-line | Mercedes-Benz | E250 AMG Line | Not supplied | Not supplied | Not supplied | 260,000 km | Not supplied | Not supplied | Unset / No | No | 5 | Year not supplied | Pending owner decision |
| 116 | volkswagen-golf-7-2018 | Volkswagen | Golf 7 | 2018 | Not supplied | Not supplied | Not supplied | Not supplied | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 117 | skoda-oktavia-vrs-2018 | Škoda | Oktavia VRS | 2018 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 118 | volkswagen-golf-7.5-2020-79008056 | Volkswagen | Golf 7.5 | 2020 | Not supplied | Not supplied | 120,000 km | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C03 (not confirmed) | Pending owner decision |
| 119 | audi-q3-2013 | Audi | Q3 | 2013 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 120 | audi-a6-2012-76747544 | Audi | A6 | 2012 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | Possible repeat cluster C18 (not confirmed) | Pending owner decision |
| 121 | volkswagen-passat-2017-76225172 | Volkswagen | Passat | 2017 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C24 (not confirmed) | Pending owner decision |
| 122 | mercedes-benz-c220-2010 | Mercedes-Benz | C220 | 2010 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 123 | volkswagen-caddy | Volkswagen | Caddy | Not supplied | Not supplied | Not supplied | Not numeric; 200km | Diesel | Manuell | Unset / No | No | 5 | Possible repeat cluster C25 (not confirmed); Year not supplied; Mileage note: 200km | Pending owner decision |
| 124 | audi-a3 | Audi | A3 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | Year not supplied | Pending owner decision |
| 125 | volkswagen-caddy-74969150 | Volkswagen | Caddy | Not supplied | Not supplied | Not supplied | Not numeric; 180 km | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C25 (not confirmed); Year not supplied; Mileage note: 180 km | Pending owner decision |
| 126 | volkswagen-caddy-74509844 | Volkswagen | Caddy | Not supplied | Not supplied | Not supplied | Not numeric; 200km | Diesel | DSG | Unset / No | No | 5 | Possible repeat cluster C25 (not confirmed); Year not supplied; Mileage note: 200km | Pending owner decision |
| 127 | volkswagen-passat-2006 | Volkswagen | Passat | 2006 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 128 | volkswagen-golf-8-2020 | Volkswagen | Golf 8 | 2020 | Not supplied | Not supplied | 166,000 km | Not supplied | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 129 | volkswagen-caddy-2013 | Volkswagen | Caddy | 2013 | Not supplied | Not supplied | Not numeric; 190 km | Not supplied | Manuell | Unset / No | No | 5 | Mileage note: 190 km | Pending owner decision |
| 130 | audi-a6-matrix-72773606 | Audi | A6 Matrix | Not supplied | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | Possible repeat cluster C14 (not confirmed); Year not supplied | Pending owner decision |
| 131 | volkswagen-tiguan-r-line-2017 | Volkswagen | Tiguan R-Line | 2017 | Not supplied | Not supplied | 227,000 km | Diesel | DSG | Unset / No | No | 4 | None noted | Pending owner decision |
| 132 | mercedes-benz-ml320d-4matic-2007 | Mercedes-Benz | ML320D 4matic | 2007 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 133 | audi-a6-matrix-2015 | Audi | A6 Matrix | 2015 | Not supplied | Not supplied | 230,000 km | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 134 | volkswagen-touareg-2011 | Volkswagen | Touareg | 2011 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 135 | volkswagen-passat-2013-67493120 | Volkswagen | Passat | 2013 | Not supplied | Not supplied | 240,000 km | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C17 (not confirmed) | Pending owner decision |
| 136 | seat-leon-2015 | SEAT | Leon | 2015 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 137 | volkswagen-tiguan-2008 | Volkswagen | Tiguan | 2008 | Not supplied | Not supplied | Not numeric; 270 km | Not supplied | DSG | Unset / No | No | 5 | Mileage note: 270 km | Pending owner decision |
| 138 | volkswagen-golf-4-2003 | Volkswagen | Golf 4 | 2003 | Not supplied | Not supplied | 260,000 km | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 139 | audi-a6-matrix-2016-63969944 | Audi | A6 Matrix | 2016 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | Possible repeat cluster C02 (not confirmed) | Pending owner decision |
| 140 | mercedes-benz-cla220-4matic-2015 | Mercedes-Benz | CLA220 4Matic | 2015 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 141 | mercedes-benz-c250-4matic-2012 | Mercedes-Benz | C250 4Matic | 2012 | Not supplied | Not supplied | 231,000 km | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 142 | land-rover-range-rover-2012 | Land Rover | Range Rover | 2012 | Not supplied | Not supplied | Not numeric; 012 km | Diesel | Not supplied | Unset / No | No | 5 | Mileage note: 012 km | Pending owner decision |
| 143 | volkswagen-passat-2015-62804714 | Volkswagen | Passat | 2015 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C19 (not confirmed) | Pending owner decision |
| 144 | volkswagen-polo-2016 | Volkswagen | Polo | 2016 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 145 | audi-q5-2019 | Audi | Q5 | 2019 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 146 | audi-a4-2012 | Audi | A4 | 2012 | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 147 | volkswagen-polo-2015 | Volkswagen | Polo | 2015 | Not supplied | Not supplied | 180,000 km | Diesel | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 148 | bmw-525d-xdrive-2014 | BMW | 525D Xdrive | 2014 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 149 | audi-a3-2020 | Audi | A3 | 2020 | Not supplied | Not supplied | 140,000 km | Not supplied | Not supplied | Unset / No | No | 3 | None noted | Pending owner decision |
| 150 | volkswagen-golf-6-2010 | Volkswagen | Golf 6 | 2010 | Not supplied | Not supplied | Not supplied | Not supplied | Manuell | Unset / No | No | 5 | Possible repeat cluster C26 (not confirmed) | Pending owner decision |
| 151 | volkswagen-golf-6-plus-2014 | Volkswagen | Golf 6 Plus | 2014 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | None noted | Pending owner decision |
| 152 | audi-a7-matrix-2015 | Audi | A7 Matrix | 2015 | Not supplied | Not supplied | 191,000 km | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 153 | volkswagen-passat-2015-59629664 | Volkswagen | Passat | 2015 | Not supplied | Not supplied | Not numeric; 015 KM | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C19 (not confirmed); Mileage note: 015 KM | Pending owner decision |
| 154 | volkswagen-golf-7-2013-58317860 | Volkswagen | Golf 7 | 2013 | Not supplied | Not supplied | Not numeric; 250km | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C21 (not confirmed); Mileage note: 250km | Pending owner decision |
| 155 | volkswagen-golf-7-2015-57912398 | Volkswagen | Golf 7 | 2015 | Not supplied | Not supplied | Not supplied | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C23 (not confirmed) | Pending owner decision |
| 156 | audi-a6-matrix-2016-56890316 | Audi | A6 Matrix | 2016 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | Possible repeat cluster C02 (not confirmed) | Pending owner decision |
| 157 | audi-a6-2014 | Audi | A6 | 2014 | Not supplied | Not supplied | Not supplied | Not supplied | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 158 | audi-q3-2018 | Audi | Q3 | 2018 | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 159 | volkswagen-golf-6-2010-51823298 | Volkswagen | Golf 6 | 2010 | Not supplied | Not supplied | Not numeric; 288km | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C26 (not confirmed); Mileage note: 288km | Pending owner decision |
| 160 | volkswagen-passat-2008 | Volkswagen | Passat | 2008 | Not supplied | Not supplied | Not supplied | Not supplied | Manuell | Unset / No | No | 5 | None noted | Pending owner decision |
| 161 | volkswagen-golf-6-highline-2010 | Volkswagen | Golf 6 Highline | 2010 | Not supplied | Not supplied | Not numeric; 280KM | Not supplied | Manuell | Unset / No | No | 5 | Mileage note: 280KM | Pending owner decision |
| 162 | bmw-320d-2015 | BMW | 320D | 2015 | Not supplied | Not supplied | Not supplied | Diesel | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 163 | audi-q5-50tdi-quattro-2019 | Audi | Q5 50TDI Quattro | 2019 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | None noted | Pending owner decision |
| 164 | volkswagen-golf-7-2014-46155782 | Volkswagen | Golf 7 | 2014 | Not supplied | Not supplied | Not numeric; 240KM | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C09 (not confirmed); Mileage note: 240KM | Pending owner decision |
| 165 | audi-a6-matrix-2016-45206108 | Audi | A6 Matrix | 2016 | Not supplied | Not supplied | 213,000 km | Not supplied | Not supplied | Unset / No | No | 5 | Possible repeat cluster C02 (not confirmed) | Pending owner decision |
| 166 | volkswagen-passat-2012-43434362 | Volkswagen | Passat | 2012 | Not supplied | Not supplied | Not numeric; 250 KM | Not supplied | DSG | Unset / No | No | 5 | Possible repeat cluster C11 (not confirmed); Mileage note: 250 KM | Pending owner decision |
| 167 | audi-a6-2007 | Audi | A6 | 2007 | Not supplied | Not supplied | Not supplied | Not supplied | Automatik | Unset / No | No | 5 | None noted | Pending owner decision |
| 168 | volkswagen-golf-7.5-2018-42029468 | Volkswagen | Golf 7.5 | 2018 | Not supplied | Not supplied | Not supplied | Diesel | Not supplied | Unset / No | No | 5 | Possible repeat cluster C20 (not confirmed) | Pending owner decision |

## TestDrive audit

No TestDrive model, route, API, or UI functionality remains in `app/`, `components/`, `lib/`, or the current `prisma/schema.prisma`. The only application text match is the generic phrase "test drive" in `lib/i18n.ts` contact-hours copy; remove that wording only if the dealership no longer wants to advertise arranging a test drive. Historical migrations still create and then drop TestDrive; retain migration files as history and do not edit them as part of this inventory review.

## Publication status

This worksheet does not record database publication state. The source inventory remains intact; no database write, migration, or deployment is performed by this audit.
