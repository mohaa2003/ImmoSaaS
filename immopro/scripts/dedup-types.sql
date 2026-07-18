-- Remove duplicate type records, keeping only the first occurrence (by id)
-- Must delete junction records first to avoid FK violations

-- EstateEquipment duplicates
DELETE FROM estate_equipments
WHERE id NOT IN (
  SELECT MIN(id) FROM estate_equipments GROUP BY "estateId", "equipmentTypeId"
);

-- EstateFunctionality duplicates
DELETE FROM estate_functionalities
WHERE id NOT IN (
  SELECT MIN(id) FROM estate_functionalities GROUP BY "estateId", "functionalityTypeId"
);

-- EstateNearby duplicates
DELETE FROM estate_nearby
WHERE id NOT IN (
  SELECT MIN(id) FROM estate_nearby GROUP BY "estateId", "nearbyTypeId"
);

-- EstateLegalPaper duplicates
DELETE FROM estate_legal_papers
WHERE id NOT IN (
  SELECT MIN(id) FROM estate_legal_papers GROUP BY "estateId", "legalPaperTypeId"
);

-- EquipmentType duplicates
DELETE FROM equipment_types
WHERE id NOT IN (
  SELECT MIN(id) FROM equipment_types GROUP BY "nameFr"
);

-- FunctionalityType duplicates
DELETE FROM functionality_types
WHERE id NOT IN (
  SELECT MIN(id) FROM functionality_types GROUP BY "nameFr"
);

-- NearbyType duplicates
DELETE FROM nearby_types
WHERE id NOT IN (
  SELECT MIN(id) FROM nearby_types GROUP BY "nameFr"
);

-- LegalPaperType duplicates
DELETE FROM legal_paper_types
WHERE id NOT IN (
  SELECT MIN(id) FROM legal_paper_types GROUP BY "nameFr"
);
