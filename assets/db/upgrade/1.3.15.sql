-- Upgrade to v1.3.15 - schema changes made on 2026-12-17.
-- Brings an already-installed database in line with the v1.3.15 databaseSchema.sql.
-- (New installs should use databaseSchema.sql directly and skip this file.)

-- Add one book's unprinted stock labels to the print queue by scanning its ISBN.
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'PRINT_SCAN_ISBN', 'Scan or type an ISBN to add its unprinted labels'),
       ('ca', 'PRINT_SCAN_ISBN', 'Escaneja o escriu un ISBN per afegir les seves etiquetes no impreses'),
       ('es', 'PRINT_SCAN_ISBN', 'Escanea o escribe un ISBN para añadir sus etiquetas sin imprimir'),
       ('it', 'PRINT_SCAN_ISBN', 'Scansiona o digita un ISBN per aggiungere le sue etichette non stampate'),
       ('fr', 'PRINT_SCAN_ISBN', 'Scanne ou saisis un ISBN pour ajouter ses étiquettes non imprimées'),
       ('de', 'PRINT_SCAN_ISBN', 'ISBN scannen oder eingeben, um ungedruckte Etiketten hinzuzufügen'),
       ('en', 'SNACKBAR_NO_PENDING_LABELS_ISBN', 'No unprinted labels found for this ISBN'),
       ('ca', 'SNACKBAR_NO_PENDING_LABELS_ISBN', 'No s’han trobat etiquetes no impreses per a aquest ISBN'),
       ('es', 'SNACKBAR_NO_PENDING_LABELS_ISBN', 'No se han encontrado etiquetas sin imprimir para este ISBN'),
       ('it', 'SNACKBAR_NO_PENDING_LABELS_ISBN', 'Nessuna etichetta non stampata trovata per questo ISBN'),
       ('fr', 'SNACKBAR_NO_PENDING_LABELS_ISBN', 'Aucune étiquette non imprimée trouvée pour cet ISBN'),
       ('de', 'SNACKBAR_NO_PENDING_LABELS_ISBN', 'Keine ungedruckten Etiketten für diese ISBN gefunden');
