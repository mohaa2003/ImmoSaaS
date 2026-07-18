-- Verify no duplicates remain
SELECT 'equipment_types' as tbl, "nameFr", COUNT(*) as cnt FROM equipment_types GROUP BY "nameFr" HAVING COUNT(*) > 1
UNION ALL
SELECT 'functionality_types', "nameFr", COUNT(*) FROM functionality_types GROUP BY "nameFr" HAVING COUNT(*) > 1
UNION ALL
SELECT 'nearby_types', "nameFr", COUNT(*) FROM nearby_types GROUP BY "nameFr" HAVING COUNT(*) > 1
UNION ALL
SELECT 'legal_paper_types', "nameFr", COUNT(*) FROM legal_paper_types GROUP BY "nameFr" HAVING COUNT(*) > 1;
