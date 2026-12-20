-- Tracks which files under assets/db/upgrade/ have been applied, so the
-- migration runner (server/src/migrate/index.ts) never re-applies one. Also
-- created defensively by the runner itself on first start, so this is only
-- needed here for a fresh install to already have it.
CREATE TABLE schema_migrations
(
    filename   VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Every upgrade file that exists as of this schema snapshot is already
-- reflected above - a fresh install must not have the migration runner try
-- (and fail) to re-apply any of them. Whenever you add a new
-- assets/db/upgrade/X.Y.Z.sql file per that directory's README, add its
-- filename here too, in the same commit - no LEGACY_CHECKS entry in
-- migrate/index.ts is needed for it (that's only for files that shipped
-- before this table existed at all, applied to real installs from back then).
INSERT INTO schema_migrations (filename)
VALUES ('1.0.0/1.sql'),
       ('1.0.0/2.sql'),
       ('1.0.0/3.sql'),
       ('1.0.2.sql'),
       ('1.1.0/1.sql'),
       ('1.1.0/2.sql'),
       ('1.1.0/3.sql'),
       ('1.1.2.sql'),
       ('1.1.5.sql'),
       ('1.1.6.sql'),
       ('1.1.7.sql'),
       ('1.1.8.sql'),
       ('1.2.2.sql'),
       ('1.3.0.sql'),
       ('1.3.2.sql'),
       ('1.3.4.sql'),
       ('1.3.5.sql'),
       ('1.3.6.sql'),
       ('1.3.7.sql'),
       ('1.3.9.sql'),
       ('1.3.12.sql'),
       ('1.3.15.sql'),
       ('1.3.16/1.sql'),
       ('1.3.16/2.sql');

CREATE TABLE app_languages
(
    code CHAR(2) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO app_languages (code, name)
VALUES ('ca', 'Catalan'),
       ('en', 'English'),
       ('es', 'Spanish'),
       ('it', 'Italian'),
       ('fr', 'French'),
       ('de', 'German');

CREATE TABLE app_labels
(
    code     VARCHAR(50)  NOT NULL,
    language CHAR(2),
    text     VARCHAR(500) NOT NULL,
    PRIMARY KEY (code, language),
    FOREIGN KEY (language) REFERENCES app_languages (code) ON DELETE CASCADE
);

-- english labels
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'ADD_BOOK', 'Add book'),
       ('en', 'ADD_BOOK_MANUALLY', 'Add book manually'),
       ('en', 'STOCK_CODE', 'Stock code'),
       ('en', 'CODE', 'Code'),
       ('en', 'STOCKS', 'Stocks'),
       ('en', 'CLOSE', 'Close'),
       ('en', 'DELETE', 'Delete'),
       ('en', 'CANCEL', 'Cancel'),
       ('en', 'SAVE', 'Save'),
       ('en', 'EDIT', 'Edit'),
       ('en', 'GENERATE_REPORT', 'Generate report'),
       ('en', 'LOAN_REPORT_TITLE', 'Loan report'),
       ('en', 'CUSTOMER', 'Customer'),
       ('en', 'ALL_CUSTOMERS', 'All customers'),
       ('en', 'RETURNED_ON', 'Returned on'),
       ('en', 'STILL_ON_LOAN', 'Still on loan'),
       ('en', 'NO_LOANS_FOUND', 'No loans found for the selected filters'),
       ('en', 'ADD', 'Add'),
       ('en', 'UPDATE', 'Update'),
       ('en', 'ACTIONS', 'Actions'),
       ('en', 'ADD_AND_PRINT', 'Add & print'),
       ('en', 'PRINT_QUEUE', 'Printer queue'),
       ('en', 'TOTAL_LABELS_TO_PRINT', 'Total labels to print:'),
       ('en', 'CLEAR_QUEUE', 'Clear queue'),
       ('en', 'PRINT', 'Print'),
       ('en', 'SNACKBAR_PRINT_LABEL_ALREADY_ADDED', 'Label already added into the queue'),
       ('en', 'SNACKBAR_PRINT_LABEL_ADDED', 'Label added into the queue'),
       ('en', 'SEARCH_BOOKS', 'Search books'),
       ('en', 'DASHBOARD', 'Dashboard'),
       ('en', 'LIBRARY', 'Library'),
       ('en', 'IMAGE', 'Image'),
       ('en', 'LOCATIONS', 'Locations'),
       ('en', 'LOCATION', 'Location'),
       ('en', 'NO_LOCATION', '[No location]'),
       ('en', 'CATEGORIES', 'Categories'),
       ('en', 'CATEGORY', 'Category'),
       ('en', 'CUSTOMERS', 'Customers'),
       ('en', 'AUTHORS', 'Authors'),
       ('en', 'SETTINGS', 'Settings'),
       ('en', 'LOG_OUT', 'Log out'),
       ('en', 'HELP', 'Help'),
       ('en', 'SCAN_BARCODE', 'Scan barcode'),
       ('en', 'BARCODE_SCANNER_INSECURE_CONNECTION', 'Camera access requires a secure connection (HTTPS). Ask your administrator to enable HTTPS for this site.'),
       ('en', 'BARCODE_SCANNER_CAMERA_ERROR', 'Couldn''t access the camera. Check that camera permission is allowed for this site and try again.'),
       ('en', 'ERROR_OCCURRED', 'An error has occurred'),
       ('en', 'SNACKBAR_NEW_AUTHOR_ADDED', 'New author added:'),
       ('en', 'SNACKBAR_AUTHOR_DELETED', 'Author has been deleted successfully'),
       ('en', 'BOOK', 'Book'),
       ('en', 'SNACKBAR_NEW_CATEGORY_ADDED', 'Category was been added successfully'),
       ('en', 'SNACKBAR_DELETED_CATEGORY', 'Category was been deleted successfully'),
       ('en', 'SNACKBAR_NEW_CUSTOMER_ADDED', 'Customer has been added successfully'),
       ('en', 'SNACKBAR_DELETED_CUSTOMER', 'Customer has been deleted successfully'),
       ('en', 'SNACKBAR_NEW_LOCATION_ADDED', 'Location has been added successfully'),
       ('en', 'SNACKBAR_LOCATION_UPDATED', 'Location has been updated successfully'),
       ('en', 'SNACKBAR_DELETED_LOCATION', 'Location has been deleted successfully'),
       ('en', 'SNACKBAR_LOCATION_SET_DEFAULT', 'Location set as default successfully'),
       ('en', 'SNACKBAR_AUTHOR_UPDATED', 'Author updated successfully'),
       ('en', 'SNACKBAR_BOOK_STOCK_ADDED', 'Book stock has been added'),
       ('en', 'SNACKBAR_BOOK_STOCK_DELETED', 'Book stock deleted successfully'),
       ('en', 'SNACKBAR_BOOK_STOCK_UPDATED', 'Book stock updated successfully'),
       ('en', 'SNACKBAR_BOOK_UPDATED', 'Book updated successfully'),
       ('en', 'SNACKBAR_BOOK_IMAGE_UPDATED', 'Book image has been changed'),
       ('en', 'SNACKBAR_BOOK_DELETED', 'Book has been deleted'),
       ('en', 'SNACKBAR_BOOK_COVER_NOT_FOUND', 'No cover found for this book'),
       ('en', 'BOOKED', 'On loan'),
       ('en', 'AVAILABLE', 'Available'),
       ('en', 'NOT_AVAILABLE', 'Not available'),
       ('en', 'DAMAGE', 'Damage'),
       ('en', 'SNACKBAR_CATEGORY_UPDATED', 'Category was updated successfully'),
       ('en', 'SNACKBAR_PROFILE_UPDATED', 'Profile information updated successfully'),
       ('en', 'SNACKBAR_PROFILE_IMAGE_DELETED', 'Profile image has been removed successfully'),
       ('en', 'SNACKBAR_PROFILE_IMAGE_UPDATED', 'Profile image has been updated successfully'),
       ('en', 'EDIT_AUTHOR', 'Edit author'),
       ('en', 'ADD_AUTHOR', 'Add author'),
       ('en', 'NAME', 'Name'),
       ('en', 'DELETE_AUTHOR_TITLE', 'Delete author '),
       ('en', 'DELETE_AUTHOR_DESC', 'Are you sure that you want to remove this author?'),
       ('en', 'IMAGE_DRAG_AND_DROP', 'Drag and drop an image'),
       ('en', 'BOOK_HOVER_INFO', '(Hover to change book image)'),
       ('en', 'FIND_COVER', 'Find cover'),
       ('en', 'EDIT_BOOK_STOCK', 'Edit book stock'),
       ('en', 'OVERVIEW', 'Overview'),
       ('en', 'BOOKED_BOOKS', 'Books on loan'),
       ('en', 'ADD_BOOK_STOCK', 'Add book stock'),
       ('en', 'BOOK_HAS_BEEN_ADDED', 'Book "{{name}" has been added'),
       ('en', 'ONLY_IMAGES_ALLOWED', 'Only images are allowed'),
       ('en', 'BOOK_STOCK_INFO',        'Book stock represents individual copies of a book, allowing you to track quantity and status. Each book stock has a unique barcode for identification. Please ensure the stock barcode is added to the book.'),
       ('en', 'BOOK_STOCK_STATUS', 'Status'),
       ('en', 'BOOKED_BY', 'Lent to'),
       ('en', 'DELETE_STOCK', 'Delete stock'),
       ('en', 'DELETE_STOCK_DESC', 'Are you sure that you want to remove this book stock?'),
       ('en', 'LANGUAGE', 'Language'),
       ('en', 'FORMAT', 'Format'),
       ('en', 'PAGES', 'Pages'),
       ('en', 'PUBLISHER', 'Publisher'),
       ('en', 'PUBLISHED_DATE', 'Published date'),
       ('en', 'DESCRIPTION', 'Description'),
       ('en', 'DELETE_BOOK', 'Delete book '),
       ('en', 'DELETE_BOOK_DESC', 'Are you sure that you want to delete this book?'),
       ('en', 'EBOOK_FILE', 'Ebook files'),
       ('en', 'EBOOK_FILE_DRAG_AND_DROP', 'Drag and drop an epub, pdf or Kindle file'),
       ('en', 'EBOOK_FILE_HOVER_INFO', '(Backup copy in case you lose your e-reader)'),
       ('en', 'ONLY_EBOOK_FILES_ALLOWED', 'Only EPUB, PDF or Kindle files are allowed'),
       ('en', 'PREVIEW_UNAVAILABLE', 'Preview unavailable'),
       ('en', 'FILE_TOO_LARGE', 'File is too large (max 100MB)'),
       ('en', 'DOWNLOAD', 'Download'),
       ('en', 'FULLSCREEN', 'Fullscreen'),
       ('en', 'EXIT_FULLSCREEN', 'Exit fullscreen'),
       ('en', 'SNACKBAR_BOOK_FILE_UPLOADED', 'Ebook file uploaded'),
       ('en', 'SNACKBAR_BOOK_FILE_DELETED', 'Ebook file deleted'),
       ('en', 'DELETE_FILE', 'Delete file '),
       ('en', 'DELETE_FILE_DESC', 'Are you sure that you want to delete this ebook file?'),
       ('en', 'DELETE_CATEGORY', 'Delete category '),
       ('en', 'DELETE_CATEGORY_DESC', 'Are you sure that you want to remove this category ?'),
       ('en', 'ADD_A_BOOK', 'Add a Book'),
       ('en', 'REMOVE_BOOK', 'Remove book'),
       ('en', 'REMOVE_BOOK_DESC', 'Are you sure that you want to remove this book from this customer ?'),
       ('en', 'EDIT_CUSTOMER', 'Edit customer'),
       ('en', 'ADD_CUSTOMER', 'Add customer'),
       ('en', 'TOTAL_BOOKS', 'Total books'),
       ('en', 'DELETE_CUSTOMER', 'Delete customer '),
       ('en', 'DELETE_CUSTOMER_DESC', 'Are you sure that you want to remove this customer?'),
       ('en', 'DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME', 'Books Added Over Time'),
       ('en', 'DASHBOARD_TOTAL', 'Total'),
       ('en', 'RETURN_BOOKS', 'Return books'),
       ('en', 'SNACKBAR_RETURN_BOOKS', 'Books has been returned successfully'),
       ('en', 'RETURN', 'Return'),
       ('en', 'DASHBOARD_CHART', 'Chart'),
       ('en', 'DASHBOARD_LAST_BOOKS', 'Last books'),
       ('en', 'DASHBOARD_HERO_PREFIX', 'You have'),
       ('en', 'DASHBOARD_HERO_SUFFIX', 'new books this month'),
       ('en', 'DASHBOARD_ALL_CATEGORIES', 'All'),
       ('en', 'DASHBOARD_BROWSE_CATEGORIES', 'Browse by category'),
       ('en', 'DASHBOARD_ON_LOAN', 'Currently on loan'),
       ('en', 'DASHBOARD_LOANED_TO', 'Loaned to'),
       ('en', 'DASHBOARD_NO_LOANS', 'Nothing out right now'),
       ('en', 'LOANS', 'Loans'),
       ('en', 'MY_LOANS', 'My loans'),
       ('en', 'LOAN_HISTORY', 'Loan history'),
       ('en', 'MY_LOANS_EMPTY_DESC', 'Books you borrow from this library will show up here.'),
       ('en', 'MY_LOAN_HISTORY_EMPTY', 'You haven''t borrowed any books yet'),
       ('en', 'LOANED_ON', 'Loaned on'),
       ('en', 'DATE_FROM', 'From'),
       ('en', 'DATE_TO', 'To'),
       ('en', 'ALL_GROUPS', 'All groups'),
       ('en', 'EMPTY_LOANS_TITLE', 'No books on loan'),
       ('en', 'EMPTY_LOANS_DESC', 'Books currently loaned to a customer will show up here.'),
       ('en', 'VIEW_ALL', 'View all'),
       ('en', 'DASHBOARD_LOANS_NOTE', 'Showing the 5 most recent loans'),
       ('en', 'EDIT_LOCATION', 'Edit location'),
       ('en', 'ADD_LOCATION', 'Add location'),
       ('en', 'DELETE_LOCATION', 'Delete location '),
       ('en', 'DELETE_LOCATION_DESC', 'Are you sure that you want to remove this location ?'),
       ('en', 'DEFAULT', 'Default'),
       ('en', 'SET_AS_DEFAULT_LOCATION', 'Set as default location'),
       ('en', 'NOT_FOUND_DESC', 'The page was not found.'),
       ('en', 'NOT_FOUND_GO_HOME', 'Go to home'),
       ('en', 'ADD_BOOK_ISBN', 'Add book (ISBN)'),
       ('en', 'ADD_BOOK_ISBN_DESC',        'Easily add a book to your library by entering its ISBN code. The app will automatically fetch the book''s details, including title, author, description, and more, and seamlessly add it to your collection.'),
       ('en', 'ISBN_CODE', 'ISBN code'),
       ('en', 'INVALID_ISBN_CODE', 'Invalid ISBN format. Please enter a valid ISBN-10 or ISBN-13.'),
       ('en', 'ISBN_BOOK_NOT_FOUND', 'Book not found'),
       ('en', 'ISBN_ADD_ERROR', 'Error while adding the book'),
       ('en', 'DRAG_AND_DROP_BOOK_COVER', 'Drag and drop book cover'),
       ('en', 'USERCONF_CHANGE_PASSWORD', 'Change password'),
       ('en', 'USERCONF_CURRENT_PASSWORD', 'Current password'),
       ('en', 'USERCONF_NEW_PASSWORD', 'New password'),
       ('en', 'USERCONF_MY_PROFILE', 'My profile'),
       ('en', 'USERCONF_PASSWORD_SECURITY', 'Please add all necessary characters to create safe password.'),
       ('en', 'USERCONF_PASSWORD_MINIMUM_CHAR', 'At least 8 characters'),
       ('en', 'USERCONF_PASSWORD_UPPERCASE', 'At least one uppercase letter'),
       ('en', 'USERCONF_PASSWORD_ONE_NUMBER', 'At least one number'),
       ('en', 'USERCONF_PASSWORD_SPECIAL_CHAR', 'At least one special character'),
       ('en', 'USEERCONF_PASSWORD_REPEAT', 'Repeat new password'),
       ('en', 'USERCONF_PASSWORD_NOT_MATCH', 'Passwords do not match!'),
       ('en', 'USERCONF_PASSWORD_CHANGED', 'Password changed successfully'),
       ('en', 'USERCONF_CHANGE_IMAGE', 'Change image'),
       ('en', 'USERCONF_REMOVE_IMAGE', 'Remove image'),
       ('en', 'USERCONF_IMAGE_SUPPORT', 'We only support PNGs, JPGs under 2MB'),
       ('en', 'USERCONF_NAME', 'Name'),
       ('en', 'USERCONF_LANGUAGE_REGION', 'Language & Region'),
       ('en', 'USERCONF_LANGUAGE', 'Language'),
       ('en', 'USERCONF_REGION', 'Region'),
       ('en', 'USERCONF_ACCOUNT_SECURITY', 'Account Security'),
       ('en', 'USERCONF_EMAIL', 'Email'),
       ('en', 'USERCONF_EMAIL_DESC', 'Used to sign in and for account notifications.'),
       ('en', 'USERCONF_CHANGE_PASSWORD_DESC',      'Update your account password to keep your account secure. You’ll need to enter your current password and choose a new one that meets security requirements.'),
       ('en', 'USERCONF_DELETE_DESC', 'Permanently delete the account and remove workspace and books.'),
       ('en', 'USERCONF_DELETE', 'Delete account'),
       ('en', 'USERCONF_DELETE_USER_TITLE', 'Delete user'),
       ('en', 'USERCONF_DELETE_USER_DESC',       'Are you sure you want to delete your Vaultisse account? This will permanently remove your account and all associated content.'),
       ('en', 'USERCONF_APPEARANCE', 'Appearance'),
       ('en', 'USERCONF_THEME_BEIGE', 'Reading Room'),
       ('en', 'USERCONF_THEME_BEIGE_DESC', 'Warm, light, and paper-toned.'),
       ('en', 'USERCONF_THEME_LIBRARY', 'Open Shelf'),
       ('en', 'USERCONF_THEME_LIBRARY_DESC', 'Dark, cool-toned, easy on the eyes at night.'),
       ('en', 'USERCONF_COMPACT_MENU', 'Compact menu'),
       ('en', 'USERCONF_COMPACT_MENU_DESC', 'Collapse the sidebar to icons only, expanding it when you hover over it.'),
       ('en', 'SNACKBAR_APPEARANCE_UPDATED', 'Appearance updated'),
       ('en', 'USERCONF_FEATURES', 'Features'),
       ('en', 'VAULT_LOANS', 'Loans'),
       ('en', 'VAULT_LOANS_DESC', 'Track who''s borrowing what. Turns on the Loans and Customers pages and the borrower role for this vault.'),
       ('en', 'USERCONF_SESSIONS', 'Active sessions'),
       ('en', 'USERCONF_SESSIONS_DESC', 'Devices currently signed in to your account.'),
       ('en', 'USERCONF_OPDS', 'OPDS feed'),
       ('en', 'USERCONF_OPDS_DESC', 'Browse and download your digital books from reader apps such as KOReader. Anyone with the link can read your library, so keep it private. It only lists books from your active vault, and switching vault changes what the feed shows.'),
       ('en', 'USERCONF_OPDS_ENABLE', 'Create feed link'),
       ('en', 'USERCONF_OPDS_REGENERATE', 'New link'),
       ('en', 'USERCONF_OPDS_REGENERATE_DESC', 'The current link will stop working. Apps using it will need the new one.'),
       ('en', 'USERCONF_OPDS_DISABLE', 'Disable'),
       ('en', 'USERCONF_OPDS_ACTIVE', 'The feed is active. For security the link is only shown when it is created; create a new one if you lost it.'),
       ('en', 'USERCONF_OPDS_COPY', 'Copy'),
       ('en', 'SNACKBAR_OPDS_COPIED', 'Link copied'),
       ('en', 'SNACKBAR_OPDS_DISABLED', 'OPDS feed disabled'),
       ('en', 'USERCONF_SESSIONS_EMPTY', 'No active sessions'),
       ('en', 'USERCONF_SESSION_CURRENT', 'This device'),
       ('en', 'USERCONF_SESSION_LOG_OUT', 'Log out'),
       ('en', 'USERCONF_SESSION_LAST_ACTIVE', 'Last active'),
       ('en', 'USERCONF_SESSION_LOGOUT_TITLE', 'Log out this device?'),
       ('en', 'USERCONF_SESSION_LOGOUT_DESC', 'This device will be signed out immediately.'),
       ('en', 'SNACKBAR_SESSION_REVOKED', 'Device signed out'),
       ('en', 'USERCONF_LOGIN_ACTIVITY', 'Recent logins'),
       ('en', 'USERCONF_LOGIN_ACTIVITY_DESC', 'The last sign-ins to your account.'),
       ('en', 'USERCONF_LOGIN_ACTIVITY_EMPTY', 'No login activity yet'),
       ('en', 'ACTIVITY_LOGIN', 'Signed in'),
       ('en', 'ACTIVITY_LOGIN_FAILED', 'Failed sign-in attempt'),
       ('en', 'ACTIVITY_LOGOUT', 'Signed out'),
       ('en', 'ACTIVITY_PASSWORD_CHANGED', 'Password changed'),
       ('en', 'DEVICE_UNKNOWN', 'Unknown device'),
       ('en', 'TWOFA_TITLE', 'Two-factor authentication'),
       ('en', 'TWOFA_DESC', 'Require a code from an authenticator app when signing in.'),
       ('en', 'TWOFA_STATUS_ENABLED', 'Enabled'),
       ('en', 'TWOFA_STATUS_DISABLED', 'Disabled'),
       ('en', 'TWOFA_ENABLE', 'Enable'),
       ('en', 'TWOFA_DISABLE', 'Disable'),
       ('en', 'TWOFA_SETUP_TITLE', 'Set up two-factor authentication'),
       ('en', 'TWOFA_SETUP_SCAN_DESC', 'Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password, ...), then enter the 6-digit code it shows.'),
       ('en', 'TWOFA_SETUP_MANUAL_KEY', 'Or enter this key manually:'),
       ('en', 'TWOFA_CODE', 'Verification code'),
       ('en', 'TWOFA_INVALID_CODE', 'Invalid code. Please try again.'),
       ('en', 'TWOFA_BACKUP_CODES_TITLE', 'Save your backup codes'),
       ('en', 'TWOFA_BACKUP_CODES_DESC', 'Each code can be used once to sign in if you lose access to your authenticator app. Store them somewhere safe - they won''t be shown again.'),
       ('en', 'TWOFA_SAVED_CODES_CONFIRM', 'I''ve saved these codes'),
       ('en', 'TWOFA_DISABLE_TITLE', 'Disable two-factor authentication'),
       ('en', 'TWOFA_DISABLE_DESC', 'Enter your password to disable two-factor authentication. Your backup codes will stop working.'),
       ('en', 'TWOFA_DISABLE_PASSWORD', 'Password'),
       ('en', 'TWOFA_ENABLED_SNACKBAR', 'Two-factor authentication enabled'),
       ('en', 'TWOFA_DISABLED_SNACKBAR', 'Two-factor authentication disabled'),
       ('en', 'USERCONF_IMAGE_FORMAT_ALERT', 'Please upload a PNG or JPEG image.'),
       ('en', 'EDIT_CATEGORY', 'Edit category'),
       ('en', 'ADD_CATEGORY', 'Add category'),
       ('en', 'USERCONF_IMAGE_SIZE_ALERT', 'File size must be less than 2MB'),
       ('en', 'ADD_FILTER', 'Add filter'),
       ('en', 'NO_STOCK_FILTER', 'No stock'),
       ('en', 'HAS_STOCK_FILTER', 'Has stock'),
       ('en', 'ON_LOAN_FILTER', 'On loan'),
       ('en', 'RECENT_FILTER', 'Recent'),
       ('en', 'UPLOAD_DATE_FILTER', 'Upload date'),
       ('en', 'CATEGORY_FILTER', 'Category'),
       ('en', 'ALL_CATEGORIES', 'All categories'),
       ('en', 'GROUP_BY_CATEGORY', 'Group by category'),
       ('en', 'UNCATEGORIZED', 'Uncategorized'),
       ('en', 'WANT_TO_READ', 'Want to read'),
       ('en', 'CURRENTLY_READING', 'Currently reading'),
       ('en', 'READ', 'Read'),
       ('en', 'READING_STATUS', 'Reading status'),
       ('en', 'DASHBOARD_TOTAL_READ', 'Books read'),
       ('en', 'DASHBOARD_NO_WANT_TO_READ', 'Your want-to-read list is empty'),
       ('en', 'DASHBOARD_NO_CURRENTLY_READING', 'You''re not currently reading anything'),
       ('en', 'SORT_BY', 'Sort by'),
       ('en', 'SORT_NAME_ASC', 'Name (A-Z)'),
       ('en', 'SORT_NAME_DESC', 'Name (Z-A)'),
       ('en', 'SORT_DATE_NEWEST', 'Newest first'),
       ('en', 'SORT_DATE_OLDEST', 'Oldest first'),
       ('en', 'APPLY', 'Apply'),
       ('en', 'CLEAR', 'Clear'),
       ('en', 'GROUPS', 'Groups'),
       ('en', 'GROUP', 'Group'),
       ('en', 'NO_GROUP', 'No group'),
       ('en', 'NO_MEMBERS', 'No members'),
       ('en', 'MANAGE_GROUPS', 'Manage groups'),
       ('en', 'ADD_GROUP', 'Add group'),
       ('en', 'EDIT_GROUP', 'Edit group'),
       ('en', 'DELETE_GROUP', 'Delete group'),
       ('en', 'DELETE_GROUP_DESC', 'Are you sure that you want to remove this group? Customers in this group will not be deleted.'),
       ('en', 'GROUP_MEMBERS', 'Group members'),
       ('en', 'ADD_MEMBERS_TO_GROUP', 'Add members'),
       ('en', 'TOTAL_CUSTOMERS', 'Customers'),
       ('en', 'SNACKBAR_NEW_GROUP_ADDED', 'Group added'),
       ('en', 'SNACKBAR_GROUP_UPDATED', 'Group updated'),
       ('en', 'SNACKBAR_DELETED_GROUP', 'Group deleted'),
       ('en', 'MOVE_TO_GROUP', 'Move to group'),
       ('en', 'MOVE', 'Move'),
       ('en', 'SELECTED', 'selected'),
       ('en', 'GROUPS_DRAG_DROP_HINT', 'Drag and drop customers between groups, or select multiple to move them at once.'),
       ('en', 'EMPTY_LIBRARY_TITLE', 'Add your first book'),
       ('en', 'EMPTY_LIBRARY_DESC', 'Scan an ISBN or add a book manually to start building your library.'),
       ('en', 'EMPTY_LOCATIONS_TITLE', 'Add your first location'),
       ('en', 'EMPTY_LOCATIONS_DESC', 'Create shelves, rooms or branches to organize where your books live.'),
       ('en', 'EMPTY_CUSTOMERS_TITLE', 'Add your first customer'),
       ('en', 'EMPTY_CUSTOMERS_DESC', 'Add customers to start lending and tracking your books.'),
       ('en', 'EMPTY_CATEGORIES_TITLE', 'Add your first category'),
       ('en', 'EMPTY_CATEGORIES_DESC', 'Create categories to organize and classify your books.'),
       ('en', 'EMPTY_AUTHORS_TITLE', 'Add your first author'),
       ('en', 'EMPTY_AUTHORS_DESC', 'Add authors to link them to the books in your library.'),
       ('en', 'EMPTY_LAST_BOOKS_TITLE', 'No books yet'),
       ('en', 'EMPTY_LAST_BOOKS_DESC', 'Books you add will show up here.'),
       ('en', 'PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING', 'This account is registered as a public institution. Avoid entering sensitive personal information here — use student codes or IDs that only you can identify instead of full names.'),
       ('en', 'IMPORT', 'Import'),
       ('en', 'IMPORT_LIBRARY_DESC', 'Bulk-add books to your library from a CSV file. Choose where the file is coming from, then upload it — each row becomes a new book, and any book you already have (matched by ISBN, or by title when there''s no ISBN) is skipped automatically.'),
       ('en', 'IMPORT_SELECT_ORIGIN', 'Import from'),
       ('en', 'IMPORT_ORIGIN_VAULTISSE', 'Vaultisse'),
       ('en', 'IMPORT_ORIGIN_VAULTISSE_DESC', 'A CSV following Vaultisse''s own template'),
       ('en', 'IMPORT_ORIGIN_GOODREADS', 'Goodreads'),
       ('en', 'IMPORT_ORIGIN_GOODREADS_DESC', 'Your library exported from Goodreads'),
       ('en', 'IMPORT_DROPZONE_TITLE', 'Click or drag and drop a CSV file'),
       ('en', 'IMPORT_MAX_SIZE', 'Maximum file size: {maxSizeMb} MB'),
       ('en', 'IMPORT_FILE_TOO_LARGE', 'This file is too large — the maximum allowed size is {maxSizeMb} MB'),
       ('en', 'IMPORT_ONLY_CSV_ALLOWED', 'Only CSV files are allowed'),
       ('en', 'IMPORT_DOWNLOAD_TEMPLATE', 'Download template'),
       ('en', 'SNACKBAR_IMPORT_SUCCESS', 'Total imported books: {count}');

-- catalan labels
INSERT INTO app_labels (language, code, text)
VALUES ('ca', 'ADD_BOOK', 'Afegir llibre'),
       ('ca', 'ADD_BOOK_MANUALLY', 'Afegir llibre manualment'),
       ('ca', 'STOCK_CODE', 'Codi d’estoc'),
       ('ca', 'CODE', 'Codi'),
       ('ca', 'STOCKS', 'Estocs'),
       ('ca', 'CLOSE', 'Tancar'),
       ('ca', 'DELETE', 'Esborrar'),
       ('ca', 'CANCEL', 'Cancel·lar'),
       ('ca', 'SAVE', 'Desar'),
       ('ca', 'EDIT', 'Editar'),
       ('ca', 'GENERATE_REPORT', 'Generar informe'),
       ('ca', 'LOAN_REPORT_TITLE', 'Informe de préstecs'),
       ('ca', 'CUSTOMER', 'Client'),
       ('ca', 'ALL_CUSTOMERS', 'Tots els clients'),
       ('ca', 'RETURNED_ON', 'Retornat el'),
       ('ca', 'STILL_ON_LOAN', 'Encara en préstec'),
       ('ca', 'NO_LOANS_FOUND', 'No s''ha trobat cap préstec amb aquests filtres'),
       ('ca', 'ADD', 'Afegir'),
       ('ca', 'UPDATE', 'Actualitzar'),
       ('ca', 'ACTIONS', 'Accions'),
       ('ca', 'ADD_AND_PRINT', 'Afegir i imprimir'),
       ('ca', 'PRINT_QUEUE', 'Cua d’impressió'),
       ('ca', 'TOTAL_LABELS_TO_PRINT', 'Total d’etiquetes a imprimir:'),
       ('ca', 'CLEAR_QUEUE', 'Buida la cua'),
       ('ca', 'PRINT', 'Imprimeix'),
       ('ca', 'SNACKBAR_PRINT_LABEL_ALREADY_ADDED', 'L’etiqueta ja s’ha afegit a la cua'),
       ('ca', 'SNACKBAR_PRINT_LABEL_ADDED', 'Etiqueta afegida a la cua'),
       ('ca', 'SEARCH_BOOKS', 'Cercar llibres'),
       ('ca', 'DASHBOARD', 'Panell de control'),
       ('ca', 'LIBRARY', 'Biblioteca'),
       ('ca', 'IMAGE', 'Imatge'),
       ('ca', 'LOCATIONS', 'Ubicacions'),
       ('ca', 'LOCATION', 'Ubicació'),
       ('ca', 'NO_LOCATION', '[Sense ubicació]'),
       ('ca', 'CATEGORIES', 'Categories'),
       ('ca', 'CATEGORY', 'Categoria'),
       ('ca', 'CUSTOMERS', 'Clients'),
       ('ca', 'AUTHORS', 'Autors'),
       ('ca', 'SETTINGS', 'Configuració'),
       ('ca', 'LOG_OUT', 'Tancar sessió'),
       ('ca', 'HELP', 'Ajuda'),
       ('ca', 'SCAN_BARCODE', 'Escanejar codi de barres'),
       ('ca', 'BARCODE_SCANNER_INSECURE_CONNECTION', 'L’accés a la càmera requereix una connexió segura (HTTPS). Demana a l’administrador que habiliti HTTPS per a aquest lloc.'),
       ('ca', 'BARCODE_SCANNER_CAMERA_ERROR', 'No s’ha pogut accedir a la càmera. Comprova que el permís de càmera estigui habilitat per a aquest lloc i torna-ho a provar.'),
       ('ca', 'ERROR_OCCURRED', 'S’ha produït un error'),
       ('ca', 'SNACKBAR_NEW_AUTHOR_ADDED', 'Nou autor afegit:'),
       ('ca', 'SNACKBAR_AUTHOR_DELETED', 'L’autor s’ha eliminat correctament'),
       ('ca', 'BOOK', 'Llibre'),
       ('ca', 'SNACKBAR_NEW_CATEGORY_ADDED', 'La categoria s’ha afegit correctament'),
       ('ca', 'SNACKBAR_DELETED_CATEGORY', 'La categoria s’ha eliminat correctament'),
       ('ca', 'SNACKBAR_NEW_CUSTOMER_ADDED', 'El client s’ha afegit correctament'),
       ('ca', 'SNACKBAR_DELETED_CUSTOMER', 'El client s’ha eliminat correctament'),
       ('ca', 'SNACKBAR_NEW_LOCATION_ADDED', 'L’ubicació s’ha afegit correctament'),
       ('ca', 'SNACKBAR_LOCATION_UPDATED', 'L’ubicació s’ha actualitzat correctament'),
       ('ca', 'SNACKBAR_DELETED_LOCATION', 'L’ubicació s’ha eliminat correctament'),
       ('ca', 'SNACKBAR_LOCATION_SET_DEFAULT', 'L’ubicació s’ha establert com a predeterminada'),
       ('ca', 'SNACKBAR_AUTHOR_UPDATED', 'L’autor s’ha actualitzat correctament'),
       ('ca', 'SNACKBAR_BOOK_STOCK_ADDED', 'S’ha afegit l’estoc del llibre'),
       ('ca', 'SNACKBAR_BOOK_STOCK_DELETED', 'L’estoc del llibre s’ha eliminat correctament'),
       ('ca', 'SNACKBAR_BOOK_STOCK_UPDATED', 'L’estoc del llibre s’ha actualitzat correctament'),
       ('ca', 'SNACKBAR_BOOK_UPDATED', 'El llibre s’ha actualitzat correctament'),
       ('ca', 'SNACKBAR_BOOK_IMAGE_UPDATED', 'S’ha canviat la imatge del llibre'),
       ('ca', 'SNACKBAR_BOOK_DELETED', 'El llibre s’ha eliminat'),
       ('ca', 'SNACKBAR_BOOK_COVER_NOT_FOUND', 'No s’ha trobat cap coberta per a aquest llibre'),
       ('ca', 'BOOKED', 'En préstec'),
       ('ca', 'AVAILABLE', 'Disponible'),
       ('ca', 'NOT_AVAILABLE', 'No disponible'),
       ('ca', 'DAMAGE', 'Dany'),
       ('ca', 'SNACKBAR_CATEGORY_UPDATED', 'La categoria s’ha actualitzat correctament'),
       ('ca', 'SNACKBAR_PROFILE_UPDATED', 'La informació del perfil s’ha actualitzat correctament'),
       ('ca', 'SNACKBAR_PROFILE_IMAGE_DELETED', 'La imatge del perfil s’ha eliminat correctament'),
       ('ca', 'SNACKBAR_PROFILE_IMAGE_UPDATED', 'La imatge del perfil s’ha actualitzat correctament'),
       ('ca', 'EDIT_AUTHOR', 'Editar autor'),
       ('ca', 'ADD_AUTHOR', 'Afegir autor'),
       ('ca', 'NAME', 'Nom'),
       ('ca', 'DELETE_AUTHOR_TITLE', 'Eliminar autor '),
       ('ca', 'DELETE_AUTHOR_DESC', 'Segur que voleu eliminar aquest autor?'),
       ('ca', 'IMAGE_DRAG_AND_DROP', 'Arrossega i deixa anar una imatge'),
       ('ca', 'BOOK_HOVER_INFO', '(Passeu el cursor per canviar la imatge del llibre)'),
       ('ca', 'FIND_COVER', 'Cerca coberta'),
       ('ca', 'EDIT_BOOK_STOCK', 'Editar estoc del llibre'),
       ('ca', 'OVERVIEW', 'Visió general'),
       ('ca', 'BOOKED_BOOKS', 'Llibres en préstec'),
       ('ca', 'ADD_BOOK_STOCK', 'Afegir estoc del llibre'),
       ('ca', 'BOOK_HAS_BEEN_ADDED', 'El llibre "{{name}}" s’ha afegit'),
       ('ca', 'ONLY_IMAGES_ALLOWED', 'Només es permeten imatges'),
       ('ca', 'BOOK_STOCK_INFO', 'L’estoc del llibre representa còpies individuals d’un llibre, permetent controlar la quantitat i l’estat. Cada estoc té un codi de barres únic per a la identificació. Assegureu-vos d’afegir el codi de barres a la fitxa del llibre.'),
       ('ca', 'BOOK_STOCK_STATUS', 'Estat'),
       ('ca', 'BOOKED_BY', 'Prestat a'),
       ('ca', 'DELETE_STOCK', 'Eliminar estoc'),
       ('ca', 'DELETE_STOCK_DESC', 'Segur que voleu eliminar aquest estoc del llibre?'),
       ('ca', 'LANGUAGE', 'Idioma'),
       ('ca', 'FORMAT', 'Format'),
       ('ca', 'PAGES', 'Pàgines'),
       ('ca', 'PUBLISHER', 'Editorial'),
       ('ca', 'PUBLISHED_DATE', 'Data de publicació'),
       ('ca', 'DESCRIPTION', 'Descripció'),
       ('ca', 'DELETE_BOOK', 'Eliminar llibre '),
       ('ca', 'DELETE_BOOK_DESC', 'Segur que voleu eliminar aquest llibre?'),
       ('ca', 'EBOOK_FILE', 'Fitxers digitals'),
       ('ca', 'EBOOK_FILE_DRAG_AND_DROP', 'Arrossega i deixa anar un epub, pdf o fitxer Kindle'),
       ('ca', 'EBOOK_FILE_HOVER_INFO', '(Còpia de seguretat per si perdeu el vostre lector electrònic)'),
       ('ca', 'ONLY_EBOOK_FILES_ALLOWED', 'Només es permeten fitxers EPUB, PDF o Kindle'),
       ('ca', 'PREVIEW_UNAVAILABLE', 'Vista prèvia no disponible'),
       ('ca', 'FILE_TOO_LARGE', 'El fitxer és massa gran (màxim 100MB)'),
       ('ca', 'DOWNLOAD', 'Descarregar'),
       ('ca', 'FULLSCREEN', 'Pantalla completa'),
       ('ca', 'EXIT_FULLSCREEN', 'Sortir de pantalla completa'),
       ('ca', 'SNACKBAR_BOOK_FILE_UPLOADED', 'S’ha pujat el fitxer digital'),
       ('ca', 'SNACKBAR_BOOK_FILE_DELETED', 'S’ha eliminat el fitxer digital'),
       ('ca', 'DELETE_FILE', 'Eliminar fitxer '),
       ('ca', 'DELETE_FILE_DESC', 'Segur que voleu eliminar aquest fitxer digital?'),
       ('ca', 'DELETE_CATEGORY', 'Eliminar categoria '),
       ('ca', 'DELETE_CATEGORY_DESC', 'Segur que voleu eliminar aquesta categoria?'),
       ('ca', 'ADD_A_BOOK', 'Afegir un llibre'),
       ('ca', 'REMOVE_BOOK', 'Eliminar llibre'),
       ('ca', 'REMOVE_BOOK_DESC', 'Segur que voleu eliminar aquest llibre d’aquest client?'),
       ('ca', 'EDIT_CUSTOMER', 'Editar client'),
       ('ca', 'ADD_CUSTOMER', 'Afegir client'),
       ('ca', 'TOTAL_BOOKS', 'Total de llibres'),
       ('ca', 'DELETE_CUSTOMER', 'Eliminar client '),
       ('ca', 'DELETE_CUSTOMER_DESC', 'Segur que voleu eliminar aquest client?'),
       ('ca', 'DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME', 'Llibres afegits al llarg del temps'),
       ('ca', 'DASHBOARD_TOTAL', 'Total'),
       ('ca', 'RETURN_BOOKS', 'Retornar llibres'),
       ('ca', 'SNACKBAR_RETURN_BOOKS', 'Els llibres s’han tornat correctament'),
       ('ca', 'RETURN', 'Retornar'),
       ('ca', 'DASHBOARD_CHART', 'Gràfic'),
       ('ca', 'DASHBOARD_LAST_BOOKS', 'Últims llibres'),
       ('ca', 'DASHBOARD_HERO_PREFIX', 'Tens'),
       ('ca', 'DASHBOARD_HERO_SUFFIX', 'llibres nous aquest mes'),
       ('ca', 'DASHBOARD_ALL_CATEGORIES', 'Tots'),
       ('ca', 'DASHBOARD_BROWSE_CATEGORIES', 'Explora per categoria'),
       ('ca', 'DASHBOARD_ON_LOAN', 'Actualment en préstec'),
       ('ca', 'DASHBOARD_LOANED_TO', 'En préstec a'),
       ('ca', 'DASHBOARD_NO_LOANS', 'Ara mateix no hi ha res prestat'),
       ('ca', 'LOANS', 'Préstecs'),
       ('ca', 'MY_LOANS', 'Els meus préstecs'),
       ('ca', 'LOAN_HISTORY', 'Historial de préstecs'),
       ('ca', 'MY_LOANS_EMPTY_DESC', 'Els llibres que agafis en préstec d''aquesta biblioteca apareixeran aquí.'),
       ('ca', 'MY_LOAN_HISTORY_EMPTY', 'Encara no has agafat cap llibre en préstec'),
       ('ca', 'LOANED_ON', 'Prestat el'),
       ('ca', 'DATE_FROM', 'Des de'),
       ('ca', 'DATE_TO', 'Fins a'),
       ('ca', 'ALL_GROUPS', 'Tots els grups'),
       ('ca', 'EMPTY_LOANS_TITLE', 'Cap llibre en préstec'),
       ('ca', 'EMPTY_LOANS_DESC', 'Els llibres actualment prestats a un client apareixeran aquí.'),
       ('ca', 'VIEW_ALL', 'Veure-ho tot'),
       ('ca', 'DASHBOARD_LOANS_NOTE', 'Es mostren els 5 préstecs més recents'),
       ('ca', 'EDIT_LOCATION', 'Editar ubicació'),
       ('ca', 'ADD_LOCATION', 'Afegir ubicació'),
       ('ca', 'DELETE_LOCATION', 'Eliminar ubicació '),
       ('ca', 'DELETE_LOCATION_DESC', 'Segur que voleu eliminar aquesta ubicació?'),
       ('ca', 'DEFAULT', 'Predeterminada'),
       ('ca', 'SET_AS_DEFAULT_LOCATION', 'Estableix com a ubicació predeterminada'),
       ('ca', 'NOT_FOUND_DESC', 'No s’ha trobat la pàgina.'),
       ('ca', 'NOT_FOUND_GO_HOME', 'Anar a l’inici'),
       ('ca', 'ADD_BOOK_ISBN', 'Afegir llibre (ISBN)'),
       ('ca', 'ADD_BOOK_ISBN_DESC', 'Afegiu fàcilment un llibre a la vostra biblioteca introduint el codi ISBN. L’aplicació recuperarà automàticament les dades del llibre, inclòs títol, autor, descripció i més, i l’afegirà a la vostra col·lecció.'),
       ('ca', 'ISBN_CODE', 'Codi ISBN'),
       ('ca', 'INVALID_ISBN_CODE', 'Format ISBN invàlid. Introduïu un ISBN-10 o ISBN-13 vàlid.'),
       ('ca', 'ISBN_BOOK_NOT_FOUND', 'Llibre no trobat'),
       ('ca', 'ISBN_ADD_ERROR', 'Error en afegir el llibre'),
       ('ca', 'DRAG_AND_DROP_BOOK_COVER', 'Arrossega i deixa anar la coberta del llibre'),
       ('ca', 'USERCONF_CHANGE_PASSWORD', 'Canviar contrasenya'),
       ('ca', 'USERCONF_CURRENT_PASSWORD', 'Contrasenya actual'),
       ('ca', 'USERCONF_NEW_PASSWORD', 'Nova contrasenya'),
       ('ca', 'USERCONF_MY_PROFILE', 'El meu perfil'),
       ('ca', 'USERCONF_PASSWORD_SECURITY', 'Afegiu tots els caràcters necessaris per crear una contrasenya segura.'),
       ('ca', 'USERCONF_PASSWORD_MINIMUM_CHAR', 'Almenys 8 caràcters'),
       ('ca', 'USERCONF_PASSWORD_UPPERCASE', 'Almenys una lletra majúscula'),
       ('ca', 'USERCONF_PASSWORD_ONE_NUMBER', 'Almenys un número'),
       ('ca', 'USERCONF_PASSWORD_SPECIAL_CHAR', 'Almenys un caràcter especial'),
       ('ca', 'USEERCONF_PASSWORD_REPEAT', 'Repetiu la nova contrasenya'),
       ('ca', 'USERCONF_PASSWORD_NOT_MATCH', 'Les contrasenyes no coincideixen!'),
       ('ca', 'USERCONF_PASSWORD_CHANGED', 'Contrasenya canviada correctament'),
       ('ca', 'USERCONF_CHANGE_IMAGE', 'Canviar imatge'),
       ('ca', 'USERCONF_REMOVE_IMAGE', 'Eliminar imatge'),
       ('ca', 'USERCONF_IMAGE_SUPPORT', 'Només es suporten PNG i JPG de menys de 2 MB'),
       ('ca', 'USERCONF_NAME', 'Nom'),
       ('ca', 'USERCONF_LANGUAGE_REGION', 'Idioma i regió'),
       ('ca', 'USERCONF_LANGUAGE', 'Idioma'),
       ('ca', 'USERCONF_REGION', 'Regió'),
       ('ca', 'USERCONF_ACCOUNT_SECURITY', 'Seguretat del compte'),
       ('ca', 'USERCONF_EMAIL', 'Correu electrònic'),
       ('ca', 'USERCONF_EMAIL_DESC', 'S''utilitza per iniciar sessió i per a notificacions del compte.'),
       ('ca', 'USERCONF_CHANGE_PASSWORD_DESC', 'Actualitzeu la contrasenya del compte per mantenir-lo segur. Haureu d’introduir la contrasenya actual i triar-ne una de nova que compleixi els requisits de seguretat.'),
       ('ca', 'USERCONF_DELETE_DESC', 'Eliminar permanentment el compte i eliminar l’espai de treball i els llibres.'),
       ('ca', 'USERCONF_DELETE', 'Eliminar compte'),
       ('ca', 'USERCONF_DELETE_USER_TITLE', 'Eliminar usuari'),
       ('ca', 'USERCONF_DELETE_USER_DESC', 'Segur que voleu eliminar el vostre compte de Vaultisse? Això eliminarà permanentment el compte i tot el contingut associat.'),
       ('ca', 'USERCONF_APPEARANCE', 'Aparença'),
       ('ca', 'USERCONF_THEME_BEIGE', 'Sala de lectura'),
       ('ca', 'USERCONF_THEME_BEIGE_DESC', 'Càlida, clara i amb tons de paper.'),
       ('ca', 'USERCONF_THEME_LIBRARY', 'Prestatge obert'),
       ('ca', 'USERCONF_THEME_LIBRARY_DESC', 'Fosc, en tons freds, còmode per als ulls de nit.'),
       ('ca', 'USERCONF_COMPACT_MENU', 'Menú compacte'),
       ('ca', 'USERCONF_COMPACT_MENU_DESC', 'Redueix la barra lateral a només icones, expandint-la en passar-hi el ratolí per sobre.'),
       ('ca', 'SNACKBAR_APPEARANCE_UPDATED', 'Aparença actualitzada'),
       ('ca', 'USERCONF_FEATURES', 'Funcionalitats'),
       ('ca', 'VAULT_LOANS', 'Préstecs'),
       ('ca', 'VAULT_LOANS_DESC', 'Fes un seguiment de qui té cada llibre. Activa les pàgines de Préstecs i Clients al menú lateral.'),
       ('ca', 'USERCONF_SESSIONS', 'Sessions actives'),
       ('ca', 'USERCONF_SESSIONS_DESC', 'Dispositius que tenen la sessió iniciada al teu compte actualment.'),
       ('ca', 'USERCONF_OPDS', 'Feed OPDS'),
       ('ca', 'USERCONF_OPDS_DESC', 'Explora i descarrega els teus llibres digitals des d''aplicacions de lectura com KOReader. Qui tingui l''enllaç pot llegir la teva biblioteca, així que mantén-lo privat. Només mostra els llibres de la teva biblioteca activa, i canviar de biblioteca canvia el que mostra el feed.'),
       ('ca', 'USERCONF_OPDS_ENABLE', 'Crea l''enllaç del feed'),
       ('ca', 'USERCONF_OPDS_REGENERATE', 'Nou enllaç'),
       ('ca', 'USERCONF_OPDS_REGENERATE_DESC', 'L''enllaç actual deixarà de funcionar. Les aplicacions que l''usen necessitaran el nou.'),
       ('ca', 'USERCONF_OPDS_DISABLE', 'Desactiva'),
       ('ca', 'USERCONF_OPDS_ACTIVE', 'El feed està actiu. Per seguretat, l''enllaç només es mostra quan es crea; crea''n un de nou si l''has perdut.'),
       ('ca', 'USERCONF_OPDS_COPY', 'Copia'),
       ('ca', 'SNACKBAR_OPDS_COPIED', 'Enllaç copiat'),
       ('ca', 'SNACKBAR_OPDS_DISABLED', 'Feed OPDS desactivat'),
       ('ca', 'USERCONF_SESSIONS_EMPTY', 'Cap sessió activa'),
       ('ca', 'USERCONF_SESSION_CURRENT', 'Aquest dispositiu'),
       ('ca', 'USERCONF_SESSION_LOG_OUT', 'Tanca la sessió'),
       ('ca', 'USERCONF_SESSION_LAST_ACTIVE', 'Última activitat'),
       ('ca', 'USERCONF_SESSION_LOGOUT_TITLE', 'Tancar la sessió d''aquest dispositiu?'),
       ('ca', 'USERCONF_SESSION_LOGOUT_DESC', 'Aquest dispositiu tancarà la sessió immediatament.'),
       ('ca', 'SNACKBAR_SESSION_REVOKED', 'Sessió del dispositiu tancada'),
       ('ca', 'USERCONF_LOGIN_ACTIVITY', 'Inicis de sessió recents'),
       ('ca', 'USERCONF_LOGIN_ACTIVITY_DESC', 'Els últims inicis de sessió del teu compte.'),
       ('ca', 'USERCONF_LOGIN_ACTIVITY_EMPTY', 'Encara no hi ha cap activitat d''inici de sessió'),
       ('ca', 'ACTIVITY_LOGIN', 'Sessió iniciada'),
       ('ca', 'ACTIVITY_LOGIN_FAILED', 'Intent d''inici de sessió fallit'),
       ('ca', 'ACTIVITY_LOGOUT', 'Sessió tancada'),
       ('ca', 'ACTIVITY_PASSWORD_CHANGED', 'Contrasenya canviada'),
       ('ca', 'DEVICE_UNKNOWN', 'Dispositiu desconegut'),
       ('ca', 'TWOFA_TITLE', 'Autenticació de dos factors'),
       ('ca', 'TWOFA_DESC', 'Exigeix un codi d''una aplicació autenticadora en iniciar sessió.'),
       ('ca', 'TWOFA_STATUS_ENABLED', 'Activada'),
       ('ca', 'TWOFA_STATUS_DISABLED', 'Desactivada'),
       ('ca', 'TWOFA_ENABLE', 'Activar'),
       ('ca', 'TWOFA_DISABLE', 'Desactivar'),
       ('ca', 'TWOFA_SETUP_TITLE', 'Configurar l''autenticació de dos factors'),
       ('ca', 'TWOFA_SETUP_SCAN_DESC', 'Escanegeu aquest codi QR amb una aplicació autenticadora (Google Authenticator, Authy, 1Password...) i després introduïu el codi de 6 xifres que mostri.'),
       ('ca', 'TWOFA_SETUP_MANUAL_KEY', 'O introduïu aquesta clau manualment:'),
       ('ca', 'TWOFA_CODE', 'Codi de verificació'),
       ('ca', 'TWOFA_INVALID_CODE', 'Codi no vàlid. Torneu-ho a provar.'),
       ('ca', 'TWOFA_BACKUP_CODES_TITLE', 'Deseu els vostres codis de seguretat'),
       ('ca', 'TWOFA_BACKUP_CODES_DESC', 'Cada codi es pot fer servir una vegada per iniciar sessió si perdeu l''accés a la vostra aplicació autenticadora. Deseu-los en un lloc segur - no es tornaran a mostrar.'),
       ('ca', 'TWOFA_SAVED_CODES_CONFIRM', 'He desat aquests codis'),
       ('ca', 'TWOFA_DISABLE_TITLE', 'Desactivar l''autenticació de dos factors'),
       ('ca', 'TWOFA_DISABLE_DESC', 'Introduïu la vostra contrasenya per desactivar l''autenticació de dos factors. Els vostres codis de seguretat deixaran de funcionar.'),
       ('ca', 'TWOFA_DISABLE_PASSWORD', 'Contrasenya'),
       ('ca', 'TWOFA_ENABLED_SNACKBAR', 'Autenticació de dos factors activada'),
       ('ca', 'TWOFA_DISABLED_SNACKBAR', 'Autenticació de dos factors desactivada'),
       ('ca', 'USERCONF_IMAGE_FORMAT_ALERT', 'Si us plau, pengeu una imatge PNG o JPEG.'),
       ('ca', 'EDIT_CATEGORY', 'Editar categoria'),
       ('ca', 'ADD_CATEGORY', 'Afegir categoria'),
       ('ca', 'USERCONF_IMAGE_SIZE_ALERT', 'La mida del fitxer ha de ser inferior a 2 MB'),
       ('ca', 'ADD_FILTER', 'Afegir filtre'),
       ('ca', 'NO_STOCK_FILTER', 'Sense estoc'),
       ('ca', 'HAS_STOCK_FILTER', 'Amb estoc'),
       ('ca', 'ON_LOAN_FILTER', 'En préstec'),
       ('ca', 'RECENT_FILTER', 'Recent'),
       ('ca', 'UPLOAD_DATE_FILTER', 'Data de pujada'),
       ('ca', 'CATEGORY_FILTER', 'Categoria'),
       ('ca', 'ALL_CATEGORIES', 'Totes les categories'),
       ('ca', 'GROUP_BY_CATEGORY', 'Agrupar per categoria'),
       ('ca', 'UNCATEGORIZED', 'Sense categoria'),
       ('ca', 'WANT_TO_READ', 'Per llegir'),
       ('ca', 'CURRENTLY_READING', 'Llegint ara'),
       ('ca', 'READ', 'Llegit'),
       ('ca', 'READING_STATUS', 'Estat de lectura'),
       ('ca', 'DASHBOARD_TOTAL_READ', 'Llibres llegits'),
       ('ca', 'DASHBOARD_NO_WANT_TO_READ', 'La teva llista de lectura pendent està buida'),
       ('ca', 'DASHBOARD_NO_CURRENTLY_READING', 'Ara mateix no estàs llegint res'),
       ('ca', 'SORT_BY', 'Ordenar per'),
       ('ca', 'SORT_NAME_ASC', 'Nom (A-Z)'),
       ('ca', 'SORT_NAME_DESC', 'Nom (Z-A)'),
       ('ca', 'SORT_DATE_NEWEST', 'Més recents primer'),
       ('ca', 'SORT_DATE_OLDEST', 'Més antics primer'),
       ('ca', 'APPLY', 'Aplicar'),
       ('ca', 'CLEAR', 'Netejar'),
       ('ca', 'GROUPS', 'Grups'),
       ('ca', 'GROUP', 'Grup'),
       ('ca', 'NO_GROUP', 'Sense grup'),
       ('ca', 'NO_MEMBERS', 'Sense membres'),
       ('ca', 'MANAGE_GROUPS', 'Gestionar grups'),
       ('ca', 'ADD_GROUP', 'Afegir grup'),
       ('ca', 'EDIT_GROUP', 'Editar grup'),
       ('ca', 'DELETE_GROUP', 'Eliminar grup'),
       ('ca', 'DELETE_GROUP_DESC', 'Segur que voleu eliminar aquest grup? Els clients d''aquest grup no s''eliminaran.'),
       ('ca', 'GROUP_MEMBERS', 'Membres del grup'),
       ('ca', 'ADD_MEMBERS_TO_GROUP', 'Afegir membres'),
       ('ca', 'TOTAL_CUSTOMERS', 'Clients'),
       ('ca', 'SNACKBAR_NEW_GROUP_ADDED', 'Grup afegit'),
       ('ca', 'SNACKBAR_GROUP_UPDATED', 'Grup actualitzat'),
       ('ca', 'SNACKBAR_DELETED_GROUP', 'Grup eliminat'),
       ('ca', 'MOVE_TO_GROUP', 'Moure al grup'),
       ('ca', 'MOVE', 'Moure'),
       ('ca', 'SELECTED', 'seleccionats'),
       ('ca', 'GROUPS_DRAG_DROP_HINT', 'Arrossega els clients entre grups, o selecciona''n diversos per moure''ls alhora.'),
       ('ca', 'EMPTY_LIBRARY_TITLE', 'Afegeix el teu primer llibre'),
       ('ca', 'EMPTY_LIBRARY_DESC', 'Escaneja un ISBN o afegeix un llibre manualment per començar a construir la teva biblioteca.'),
       ('ca', 'EMPTY_LOCATIONS_TITLE', 'Afegeix la teva primera ubicació'),
       ('ca', 'EMPTY_LOCATIONS_DESC', 'Crea prestatges, sales o sucursals per organitzar on viuen els teus llibres.'),
       ('ca', 'EMPTY_CUSTOMERS_TITLE', 'Afegeix el teu primer client'),
       ('ca', 'EMPTY_CUSTOMERS_DESC', 'Afegeix clients per començar a prestar i fer seguiment dels teus llibres.'),
       ('ca', 'EMPTY_CATEGORIES_TITLE', 'Afegeix la teva primera categoria'),
       ('ca', 'EMPTY_CATEGORIES_DESC', 'Crea categories per organitzar i classificar els teus llibres.'),
       ('ca', 'EMPTY_AUTHORS_TITLE', 'Afegeix el teu primer autor'),
       ('ca', 'EMPTY_AUTHORS_DESC', 'Afegeix autors per vincular-los als llibres de la teva biblioteca.'),
       ('ca', 'EMPTY_LAST_BOOKS_TITLE', 'Encara no hi ha llibres'),
       ('ca', 'EMPTY_LAST_BOOKS_DESC', 'Els llibres que afegeixis apareixeran aquí.'),
       ('ca', 'PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING', 'Aquest compte està registrat com a institució pública. Evita introduir informació personal sensible aquí: utilitza codis o identificadors de l''alumnat que només tu puguis reconèixer, en lloc de noms complets.'),
       ('ca', 'IMPORT', 'Importa'),
       ('ca', 'IMPORT_LIBRARY_DESC', 'Afegeix llibres a la teva biblioteca en bloc des d''un fitxer CSV. Tria d''on prové el fitxer i puja''l: cada fila es converteix en un llibre nou, i qualsevol llibre que ja tinguis (per ISBN, o pel títol si no n''hi ha) s''omet automàticament.'),
       ('ca', 'IMPORT_SELECT_ORIGIN', 'Importa des de'),
       ('ca', 'IMPORT_ORIGIN_VAULTISSE', 'Vaultisse'),
       ('ca', 'IMPORT_ORIGIN_VAULTISSE_DESC', 'Un CSV amb la plantilla pròpia de Vaultisse'),
       ('ca', 'IMPORT_ORIGIN_GOODREADS', 'Goodreads'),
       ('ca', 'IMPORT_ORIGIN_GOODREADS_DESC', 'La teva biblioteca exportada des de Goodreads'),
       ('ca', 'IMPORT_DROPZONE_TITLE', 'Fes clic o arrossega i deixa anar un fitxer CSV'),
       ('ca', 'IMPORT_MAX_SIZE', 'Mida màxima del fitxer: {maxSizeMb} MB'),
       ('ca', 'IMPORT_FILE_TOO_LARGE', 'Aquest fitxer és massa gran — la mida màxima permesa és {maxSizeMb} MB'),
       ('ca', 'IMPORT_ONLY_CSV_ALLOWED', 'Només es permeten fitxers CSV'),
       ('ca', 'IMPORT_DOWNLOAD_TEMPLATE', 'Descarrega la plantilla'),
       ('ca', 'SNACKBAR_IMPORT_SUCCESS', 'Total de llibres importats: {count}');

-- spanish labels
INSERT INTO app_labels (language, code, text)
VALUES ('es', 'ADD_BOOK', 'Agregar libro'),
       ('es', 'ADD_BOOK_MANUALLY', 'Agregar libro manualmente'),
       ('es', 'STOCK_CODE', 'Código de stock'),
       ('es', 'CODE', 'Código'),
       ('es', 'STOCKS', 'Stocks'),
       ('es', 'CLOSE', 'Cerrar'),
       ('es', 'DELETE', 'Eliminar'),
       ('es', 'CANCEL', 'Cancelar'),
       ('es', 'SAVE', 'Guardar'),
       ('es', 'EDIT', 'Editar'),
       ('es', 'GENERATE_REPORT', 'Generar informe'),
       ('es', 'LOAN_REPORT_TITLE', 'Informe de préstamos'),
       ('es', 'CUSTOMER', 'Cliente'),
       ('es', 'ALL_CUSTOMERS', 'Todos los clientes'),
       ('es', 'RETURNED_ON', 'Devuelto el'),
       ('es', 'STILL_ON_LOAN', 'Aún en préstamo'),
       ('es', 'NO_LOANS_FOUND', 'No se ha encontrado ningún préstamo con estos filtros'),
       ('es', 'ADD', 'Agregar'),
       ('es', 'UPDATE', 'Actualizar'),
       ('es', 'ACTIONS', 'Acciones'),
       ('es', 'ADD_AND_PRINT', 'Agregar e imprimir'),
       ('es', 'PRINT_QUEUE', 'Cola de impresión'),
       ('es', 'TOTAL_LABELS_TO_PRINT', 'Total de etiquetas a imprimir:'),
       ('es', 'CLEAR_QUEUE', 'Vaciar la cola'),
       ('es', 'PRINT', 'Imprimir'),
       ('es', 'SNACKBAR_PRINT_LABEL_ALREADY_ADDED', 'La etiqueta ya se ha añadido a la cola'),
       ('es', 'SNACKBAR_PRINT_LABEL_ADDED', 'Etiqueta añadida a la cola'),
       ('es', 'SEARCH_BOOKS', 'Buscar libros'),
       ('es', 'DASHBOARD', 'Panel de control'),
       ('es', 'LIBRARY', 'Biblioteca'),
       ('es', 'IMAGE', 'Imagen'),
       ('es', 'LOCATIONS', 'Ubicaciones'),
       ('es', 'LOCATION', 'Ubicación'),
       ('es', 'NO_LOCATION', '[Sin ubicación]'),
       ('es', 'CATEGORIES', 'Categorías'),
       ('es', 'CATEGORY', 'Categoría'),
       ('es', 'CUSTOMERS', 'Clientes'),
       ('es', 'AUTHORS', 'Autores'),
       ('es', 'SETTINGS', 'Configuración'),
       ('es', 'LOG_OUT', 'Cerrar sesión'),
       ('es', 'HELP', 'Ayuda'),
       ('es', 'SCAN_BARCODE', 'Escanear código de barras'),
       ('es', 'BARCODE_SCANNER_INSECURE_CONNECTION', 'El acceso a la cámara requiere una conexión segura (HTTPS). Pide al administrador que habilite HTTPS para este sitio.'),
       ('es', 'BARCODE_SCANNER_CAMERA_ERROR', 'No se ha podido acceder a la cámara. Comprueba que el permiso de cámara esté habilitado para este sitio e inténtalo de nuevo.'),
       ('es', 'ERROR_OCCURRED', 'Ha ocurrido un error'),
       ('es', 'SNACKBAR_NEW_AUTHOR_ADDED', 'Nuevo autor agregado:'),
       ('es', 'SNACKBAR_AUTHOR_DELETED', 'El autor se ha eliminado correctamente'),
       ('es', 'BOOK', 'Libro'),
       ('es', 'SNACKBAR_NEW_CATEGORY_ADDED', 'La categoría se ha agregado correctamente'),
       ('es', 'SNACKBAR_DELETED_CATEGORY', 'La categoría se ha eliminado correctamente'),
       ('es', 'SNACKBAR_NEW_CUSTOMER_ADDED', 'El cliente se ha agregado correctamente'),
       ('es', 'SNACKBAR_DELETED_CUSTOMER', 'El cliente se ha eliminado correctamente'),
       ('es', 'SNACKBAR_NEW_LOCATION_ADDED', 'La ubicación se ha agregado correctamente'),
       ('es', 'SNACKBAR_LOCATION_UPDATED', 'La ubicación se ha actualizado correctamente'),
       ('es', 'SNACKBAR_DELETED_LOCATION', 'La ubicación se ha eliminado correctamente'),
       ('es', 'SNACKBAR_LOCATION_SET_DEFAULT', 'La ubicación se ha establecido como predeterminada'),
       ('es', 'SNACKBAR_AUTHOR_UPDATED', 'El autor se ha actualizado correctamente'),
       ('es', 'SNACKBAR_BOOK_STOCK_ADDED', 'Se ha agregado el stock del libro'),
       ('es', 'SNACKBAR_BOOK_STOCK_DELETED', 'El stock del libro se ha eliminado correctamente'),
       ('es', 'SNACKBAR_BOOK_STOCK_UPDATED', 'El stock del libro se ha actualizado correctamente'),
       ('es', 'SNACKBAR_BOOK_UPDATED', 'El libro se ha actualizado correctamente'),
       ('es', 'SNACKBAR_BOOK_IMAGE_UPDATED', 'Se ha cambiado la imagen del libro'),
       ('es', 'SNACKBAR_BOOK_DELETED', 'El libro se ha eliminado'),
       ('es', 'SNACKBAR_BOOK_COVER_NOT_FOUND', 'No se ha encontrado ninguna portada para este libro'),
       ('es', 'BOOKED', 'Prestado'),
       ('es', 'AVAILABLE', 'Disponible'),
       ('es', 'NOT_AVAILABLE', 'No disponible'),
       ('es', 'DAMAGE', 'Daño'),
       ('es', 'SNACKBAR_CATEGORY_UPDATED', 'La categoría se ha actualizado correctamente'),
       ('es', 'SNACKBAR_PROFILE_UPDATED', 'La información del perfil se ha actualizado correctamente'),
       ('es', 'SNACKBAR_PROFILE_IMAGE_DELETED', 'La imagen del perfil se ha eliminado correctamente'),
       ('es', 'SNACKBAR_PROFILE_IMAGE_UPDATED', 'La imagen del perfil se ha actualizado correctamente'),
       ('es', 'EDIT_AUTHOR', 'Editar autor'),
       ('es', 'ADD_AUTHOR', 'Agregar autor'),
       ('es', 'NAME', 'Nombre'),
       ('es', 'DELETE_AUTHOR_TITLE', 'Eliminar autor '),
       ('es', 'DELETE_AUTHOR_DESC', '¿Está seguro de que desea eliminar este autor?'),
       ('es', 'IMAGE_DRAG_AND_DROP', 'Arrastra y suelta una imagen'),
       ('es', 'BOOK_HOVER_INFO', '(Pase el cursor para cambiar la imagen del libro)'),
       ('es', 'FIND_COVER', 'Buscar portada'),
       ('es', 'EDIT_BOOK_STOCK', 'Editar stock del libro'),
       ('es', 'OVERVIEW', 'Resumen'),
       ('es', 'BOOKED_BOOKS', 'Libros prestados'),
       ('es', 'ADD_BOOK_STOCK', 'Agregar stock del libro'),
       ('es', 'BOOK_HAS_BEEN_ADDED', 'El libro "{{name}}" ha sido agregado'),
       ('es', 'ONLY_IMAGES_ALLOWED', 'Solo se permiten imágenes'),
       ('es', 'BOOK_STOCK_INFO', 'El stock del libro representa copias individuales de un libro, lo que permite controlar la cantidad y el estado. Cada stock tiene un código de barras único para su identificación. Asegúrese de agregar el código de barras al libro.'),
       ('es', 'BOOK_STOCK_STATUS', 'Estado'),
       ('es', 'BOOKED_BY', 'Prestado a'),
       ('es', 'DELETE_STOCK', 'Eliminar stock'),
       ('es', 'DELETE_STOCK_DESC', '¿Está seguro de que desea eliminar este stock del libro?'),
       ('es', 'LANGUAGE', 'Idioma'),
       ('es', 'FORMAT', 'Formato'),
       ('es', 'PAGES', 'Páginas'),
       ('es', 'PUBLISHER', 'Editorial'),
       ('es', 'PUBLISHED_DATE', 'Fecha de publicación'),
       ('es', 'DESCRIPTION', 'Descripción'),
       ('es', 'DELETE_BOOK', 'Eliminar libro '),
       ('es', 'DELETE_BOOK_DESC', '¿Está seguro de que desea eliminar este libro?'),
       ('es', 'EBOOK_FILE', 'Archivos digitales'),
       ('es', 'EBOOK_FILE_DRAG_AND_DROP', 'Arrastra y suelta un epub, pdf o archivo Kindle'),
       ('es', 'EBOOK_FILE_HOVER_INFO', '(Copia de seguridad por si pierdes tu lector electrónico)'),
       ('es', 'ONLY_EBOOK_FILES_ALLOWED', 'Solo se permiten archivos EPUB, PDF o Kindle'),
       ('es', 'PREVIEW_UNAVAILABLE', 'Vista previa no disponible'),
       ('es', 'FILE_TOO_LARGE', 'El archivo es demasiado grande (máximo 100MB)'),
       ('es', 'DOWNLOAD', 'Descargar'),
       ('es', 'FULLSCREEN', 'Pantalla completa'),
       ('es', 'EXIT_FULLSCREEN', 'Salir de pantalla completa'),
       ('es', 'SNACKBAR_BOOK_FILE_UPLOADED', 'Se ha subido el archivo digital'),
       ('es', 'SNACKBAR_BOOK_FILE_DELETED', 'Se ha eliminado el archivo digital'),
       ('es', 'DELETE_FILE', 'Eliminar archivo '),
       ('es', 'DELETE_FILE_DESC', '¿Está seguro de que desea eliminar este archivo digital?'),
       ('es', 'DELETE_CATEGORY', 'Eliminar categoría '),
       ('es', 'DELETE_CATEGORY_DESC', '¿Está seguro de que desea eliminar esta categoría?'),
       ('es', 'ADD_A_BOOK', 'Agregar un libro'),
       ('es', 'REMOVE_BOOK', 'Eliminar libro'),
       ('es', 'REMOVE_BOOK_DESC', '¿Está seguro de que desea eliminar este libro de este cliente?'),
       ('es', 'EDIT_CUSTOMER', 'Editar cliente'),
       ('es', 'ADD_CUSTOMER', 'Agregar cliente'),
       ('es', 'TOTAL_BOOKS', 'Total de libros'),
       ('es', 'DELETE_CUSTOMER', 'Eliminar cliente '),
       ('es', 'DELETE_CUSTOMER_DESC', '¿Está seguro de que desea eliminar este cliente?'),
       ('es', 'DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME', 'Libros agregados con el tiempo'),
       ('es', 'DASHBOARD_TOTAL', 'Total'),
       ('es', 'RETURN_BOOKS', 'Devolver libros'),
       ('es', 'SNACKBAR_RETURN_BOOKS', 'Los libros se han devuelto correctamente'),
       ('es', 'RETURN', 'Devolver'),
       ('es', 'DASHBOARD_CHART', 'Gráfico'),
       ('es', 'DASHBOARD_LAST_BOOKS', 'Últimos libros'),
       ('es', 'DASHBOARD_HERO_PREFIX', 'Tienes'),
       ('es', 'DASHBOARD_HERO_SUFFIX', 'libros nuevos este mes'),
       ('es', 'DASHBOARD_ALL_CATEGORIES', 'Todos'),
       ('es', 'DASHBOARD_BROWSE_CATEGORIES', 'Explora por categoría'),
       ('es', 'DASHBOARD_ON_LOAN', 'Actualmente en préstamo'),
       ('es', 'DASHBOARD_LOANED_TO', 'Prestado a'),
       ('es', 'DASHBOARD_NO_LOANS', 'Ahora mismo no hay nada prestado'),
       ('es', 'LOANS', 'Préstamos'),
       ('es', 'MY_LOANS', 'Mis préstamos'),
       ('es', 'LOAN_HISTORY', 'Historial de préstamos'),
       ('es', 'MY_LOANS_EMPTY_DESC', 'Los libros que tomes prestados de esta biblioteca aparecerán aquí.'),
       ('es', 'MY_LOAN_HISTORY_EMPTY', 'Todavía no has tomado prestado ningún libro'),
       ('es', 'LOANED_ON', 'Prestado el'),
       ('es', 'DATE_FROM', 'Desde'),
       ('es', 'DATE_TO', 'Hasta'),
       ('es', 'ALL_GROUPS', 'Todos los grupos'),
       ('es', 'EMPTY_LOANS_TITLE', 'Ningún libro en préstamo'),
       ('es', 'EMPTY_LOANS_DESC', 'Los libros actualmente prestados a un cliente aparecerán aquí.'),
       ('es', 'VIEW_ALL', 'Ver todo'),
       ('es', 'DASHBOARD_LOANS_NOTE', 'Se muestran los 5 préstamos más recientes'),
       ('es', 'EDIT_LOCATION', 'Editar ubicación'),
       ('es', 'ADD_LOCATION', 'Agregar ubicación'),
       ('es', 'DELETE_LOCATION', 'Eliminar ubicación '),
       ('es', 'DELETE_LOCATION_DESC', '¿Está seguro de que desea eliminar esta ubicación?'),
       ('es', 'DEFAULT', 'Predeterminada'),
       ('es', 'SET_AS_DEFAULT_LOCATION', 'Establecer como ubicación predeterminada'),
       ('es', 'NOT_FOUND_DESC', 'No se encontró la página.'),
       ('es', 'NOT_FOUND_GO_HOME', 'Ir al inicio'),
       ('es', 'ADD_BOOK_ISBN', 'Agregar libro (ISBN)'),
       ('es', 'ADD_BOOK_ISBN_DESC', 'Agregue fácilmente un libro a su biblioteca ingresando su código ISBN. La aplicación recuperará automáticamente los detalles del libro, incluido el título, autor, descripción y más, y lo agregará a su colección.'),
       ('es', 'ISBN_CODE', 'Código ISBN'),
       ('es', 'INVALID_ISBN_CODE', 'Formato de ISBN no válido. Ingrese un ISBN-10 o ISBN-13 válido.'),
       ('es', 'ISBN_BOOK_NOT_FOUND', 'Libro no encontrado'),
       ('es', 'ISBN_ADD_ERROR', 'Error al añadir el libro'),
       ('es', 'DRAG_AND_DROP_BOOK_COVER', 'Arrastra y suelta la portada del libro'),
       ('es', 'USERCONF_CHANGE_PASSWORD', 'Cambiar contraseña'),
       ('es', 'USERCONF_CURRENT_PASSWORD', 'Contraseña actual'),
       ('es', 'USERCONF_NEW_PASSWORD', 'Nueva contraseña'),
       ('es', 'USERCONF_MY_PROFILE', 'Mi perfil'),
       ('es', 'USERCONF_PASSWORD_SECURITY', 'Agregue todos los caracteres necesarios para crear una contraseña segura.'),
       ('es', 'USERCONF_PASSWORD_MINIMUM_CHAR', 'Al menos 8 caracteres'),
       ('es', 'USERCONF_PASSWORD_UPPERCASE', 'Al menos una letra mayúscula'),
       ('es', 'USERCONF_PASSWORD_ONE_NUMBER', 'Al menos un número'),
       ('es', 'USERCONF_PASSWORD_SPECIAL_CHAR', 'Al menos un carácter especial'),
       ('es', 'USEERCONF_PASSWORD_REPEAT', 'Repita la nueva contraseña'),
       ('es', 'USERCONF_PASSWORD_NOT_MATCH', '¡Las contraseñas no coinciden!'),
       ('es', 'USERCONF_PASSWORD_CHANGED', 'Contraseña cambiada correctamente'),
       ('es', 'USERCONF_CHANGE_IMAGE', 'Cambiar imagen'),
       ('es', 'USERCONF_REMOVE_IMAGE', 'Eliminar imagen'),
       ('es', 'USERCONF_IMAGE_SUPPORT', 'Solo se admiten PNG y JPG de menos de 2 MB'),
       ('es', 'USERCONF_NAME', 'Nombre'),
       ('es', 'USERCONF_LANGUAGE_REGION', 'Idioma y región'),
       ('es', 'USERCONF_LANGUAGE', 'Idioma'),
       ('es', 'USERCONF_REGION', 'Región'),
       ('es', 'USERCONF_ACCOUNT_SECURITY', 'Seguridad de la cuenta'),
       ('es', 'USERCONF_EMAIL', 'Correo electrónico'),
       ('es', 'USERCONF_EMAIL_DESC', 'Se utiliza para iniciar sesión y para las notificaciones de la cuenta.'),
       ('es', 'USERCONF_CHANGE_PASSWORD_DESC', 'Actualice la contraseña de su cuenta para mantenerla segura. Debe ingresar su contraseña actual y elegir una nueva que cumpla con los requisitos de seguridad.'),
       ('es', 'USERCONF_DELETE_DESC', 'Eliminar permanentemente la cuenta y eliminar espacio de trabajo y libros.'),
       ('es', 'USERCONF_DELETE', 'Eliminar cuenta'),
       ('es', 'USERCONF_DELETE_USER_TITLE', 'Eliminar usuario'),
       ('es', 'USERCONF_DELETE_USER_DESC', '¿Está seguro de que desea eliminar su cuenta de Vaultisse? Esto eliminará permanentemente su cuenta y todo el contenido asociado.'),
       ('es', 'USERCONF_APPEARANCE', 'Apariencia'),
       ('es', 'USERCONF_THEME_BEIGE', 'Sala de lectura'),
       ('es', 'USERCONF_THEME_BEIGE_DESC', 'Cálida, clara y con tonos de papel.'),
       ('es', 'USERCONF_THEME_LIBRARY', 'Estantería abierta'),
       ('es', 'USERCONF_THEME_LIBRARY_DESC', 'Oscuro, en tonos fríos, cómodo para los ojos de noche.'),
       ('es', 'USERCONF_COMPACT_MENU', 'Menú compacto'),
       ('es', 'USERCONF_COMPACT_MENU_DESC', 'Reduce la barra lateral a solo iconos, expandiéndola al pasar el ratón por encima.'),
       ('es', 'SNACKBAR_APPEARANCE_UPDATED', 'Apariencia actualizada'),
       ('es', 'USERCONF_FEATURES', 'Funciones'),
       ('es', 'VAULT_LOANS', 'Préstamos'),
       ('es', 'VAULT_LOANS_DESC', 'Haz un seguimiento de quién tiene cada libro. Activa las páginas de Préstamos y Clientes en el menú lateral.'),
       ('es', 'USERCONF_SESSIONS', 'Sesiones activas'),
       ('es', 'USERCONF_SESSIONS_DESC', 'Dispositivos con la sesión iniciada actualmente en tu cuenta.'),
       ('es', 'USERCONF_OPDS', 'Feed OPDS'),
       ('es', 'USERCONF_OPDS_DESC', 'Explora y descarga tus libros digitales desde aplicaciones de lectura como KOReader. Quien tenga el enlace puede leer tu biblioteca, así que mantenlo privado. Solo muestra los libros de tu biblioteca activa, y cambiar de biblioteca cambia lo que muestra el feed.'),
       ('es', 'USERCONF_OPDS_ENABLE', 'Crear enlace del feed'),
       ('es', 'USERCONF_OPDS_REGENERATE', 'Nuevo enlace'),
       ('es', 'USERCONF_OPDS_REGENERATE_DESC', 'El enlace actual dejará de funcionar. Las aplicaciones que lo usen necesitarán el nuevo.'),
       ('es', 'USERCONF_OPDS_DISABLE', 'Desactivar'),
       ('es', 'USERCONF_OPDS_ACTIVE', 'El feed está activo. Por seguridad, el enlace solo se muestra al crearlo; crea uno nuevo si lo has perdido.'),
       ('es', 'USERCONF_OPDS_COPY', 'Copiar'),
       ('es', 'SNACKBAR_OPDS_COPIED', 'Enlace copiado'),
       ('es', 'SNACKBAR_OPDS_DISABLED', 'Feed OPDS desactivado'),
       ('es', 'USERCONF_SESSIONS_EMPTY', 'No hay sesiones activas'),
       ('es', 'USERCONF_SESSION_CURRENT', 'Este dispositivo'),
       ('es', 'USERCONF_SESSION_LOG_OUT', 'Cerrar sesión'),
       ('es', 'USERCONF_SESSION_LAST_ACTIVE', 'Última actividad'),
       ('es', 'USERCONF_SESSION_LOGOUT_TITLE', '¿Cerrar la sesión de este dispositivo?'),
       ('es', 'USERCONF_SESSION_LOGOUT_DESC', 'Este dispositivo cerrará sesión inmediatamente.'),
       ('es', 'SNACKBAR_SESSION_REVOKED', 'Sesión del dispositivo cerrada'),
       ('es', 'USERCONF_LOGIN_ACTIVITY', 'Inicios de sesión recientes'),
       ('es', 'USERCONF_LOGIN_ACTIVITY_DESC', 'Los últimos inicios de sesión de tu cuenta.'),
       ('es', 'USERCONF_LOGIN_ACTIVITY_EMPTY', 'Todavía no hay actividad de inicio de sesión'),
       ('es', 'ACTIVITY_LOGIN', 'Sesión iniciada'),
       ('es', 'ACTIVITY_LOGIN_FAILED', 'Intento de inicio de sesión fallido'),
       ('es', 'ACTIVITY_LOGOUT', 'Sesión cerrada'),
       ('es', 'ACTIVITY_PASSWORD_CHANGED', 'Contraseña cambiada'),
       ('es', 'DEVICE_UNKNOWN', 'Dispositivo desconocido'),
       ('es', 'TWOFA_TITLE', 'Autenticación de dos factores'),
       ('es', 'TWOFA_DESC', 'Exige un código de una aplicación autenticadora al iniciar sesión.'),
       ('es', 'TWOFA_STATUS_ENABLED', 'Activada'),
       ('es', 'TWOFA_STATUS_DISABLED', 'Desactivada'),
       ('es', 'TWOFA_ENABLE', 'Activar'),
       ('es', 'TWOFA_DISABLE', 'Desactivar'),
       ('es', 'TWOFA_SETUP_TITLE', 'Configurar la autenticación de dos factores'),
       ('es', 'TWOFA_SETUP_SCAN_DESC', 'Escanea este código QR con una aplicación autenticadora (Google Authenticator, Authy, 1Password...) y luego introduce el código de 6 dígitos que muestre.'),
       ('es', 'TWOFA_SETUP_MANUAL_KEY', 'O introduce esta clave manualmente:'),
       ('es', 'TWOFA_CODE', 'Código de verificación'),
       ('es', 'TWOFA_INVALID_CODE', 'Código no válido. Inténtalo de nuevo.'),
       ('es', 'TWOFA_BACKUP_CODES_TITLE', 'Guarda tus códigos de respaldo'),
       ('es', 'TWOFA_BACKUP_CODES_DESC', 'Cada código se puede usar una vez para iniciar sesión si pierdes el acceso a tu aplicación autenticadora. Guárdalos en un lugar seguro - no se volverán a mostrar.'),
       ('es', 'TWOFA_SAVED_CODES_CONFIRM', 'He guardado estos códigos'),
       ('es', 'TWOFA_DISABLE_TITLE', 'Desactivar la autenticación de dos factores'),
       ('es', 'TWOFA_DISABLE_DESC', 'Introduce tu contraseña para desactivar la autenticación de dos factores. Tus códigos de respaldo dejarán de funcionar.'),
       ('es', 'TWOFA_DISABLE_PASSWORD', 'Contraseña'),
       ('es', 'TWOFA_ENABLED_SNACKBAR', 'Autenticación de dos factores activada'),
       ('es', 'TWOFA_DISABLED_SNACKBAR', 'Autenticación de dos factores desactivada'),
       ('es', 'USERCONF_IMAGE_FORMAT_ALERT', 'Por favor, cargue una imagen PNG o JPEG.'),
       ('es', 'EDIT_CATEGORY', 'Editar categoría'),
       ('es', 'ADD_CATEGORY', 'Agregar categoría'),
       ('es', 'USERCONF_IMAGE_SIZE_ALERT', 'El tamaño del archivo debe ser inferior a 2 MB'),
       ('es', 'ADD_FILTER', 'Agregar filtro'),
       ('es', 'NO_STOCK_FILTER', 'Sin stock'),
       ('es', 'HAS_STOCK_FILTER', 'Con stock'),
       ('es', 'ON_LOAN_FILTER', 'En préstamo'),
       ('es', 'RECENT_FILTER', 'Reciente'),
       ('es', 'UPLOAD_DATE_FILTER', 'Fecha de subida'),
       ('es', 'CATEGORY_FILTER', 'Categoría'),
       ('es', 'ALL_CATEGORIES', 'Todas las categorías'),
       ('es', 'GROUP_BY_CATEGORY', 'Agrupar por categoría'),
       ('es', 'UNCATEGORIZED', 'Sin categoría'),
       ('es', 'WANT_TO_READ', 'Por leer'),
       ('es', 'CURRENTLY_READING', 'Leyendo ahora'),
       ('es', 'READ', 'Leído'),
       ('es', 'READING_STATUS', 'Estado de lectura'),
       ('es', 'DASHBOARD_TOTAL_READ', 'Libros leídos'),
       ('es', 'DASHBOARD_NO_WANT_TO_READ', 'Tu lista de pendientes está vacía'),
       ('es', 'DASHBOARD_NO_CURRENTLY_READING', 'Ahora mismo no estás leyendo nada'),
       ('es', 'SORT_BY', 'Ordenar por'),
       ('es', 'SORT_NAME_ASC', 'Nombre (A-Z)'),
       ('es', 'SORT_NAME_DESC', 'Nombre (Z-A)'),
       ('es', 'SORT_DATE_NEWEST', 'Más recientes primero'),
       ('es', 'SORT_DATE_OLDEST', 'Más antiguos primero'),
       ('es', 'APPLY', 'Aplicar'),
       ('es', 'CLEAR', 'Limpiar'),
       ('es', 'GROUPS', 'Grupos'),
       ('es', 'GROUP', 'Grupo'),
       ('es', 'NO_GROUP', 'Sin grupo'),
       ('es', 'NO_MEMBERS', 'Sin miembros'),
       ('es', 'MANAGE_GROUPS', 'Gestionar grupos'),
       ('es', 'ADD_GROUP', 'Agregar grupo'),
       ('es', 'EDIT_GROUP', 'Editar grupo'),
       ('es', 'DELETE_GROUP', 'Eliminar grupo'),
       ('es', 'DELETE_GROUP_DESC', '¿Está seguro de que desea eliminar este grupo? Los clientes de este grupo no se eliminarán.'),
       ('es', 'GROUP_MEMBERS', 'Miembros del grupo'),
       ('es', 'ADD_MEMBERS_TO_GROUP', 'Agregar miembros'),
       ('es', 'TOTAL_CUSTOMERS', 'Clientes'),
       ('es', 'SNACKBAR_NEW_GROUP_ADDED', 'Grupo agregado'),
       ('es', 'SNACKBAR_GROUP_UPDATED', 'Grupo actualizado'),
       ('es', 'SNACKBAR_DELETED_GROUP', 'Grupo eliminado'),
       ('es', 'MOVE_TO_GROUP', 'Mover al grupo'),
       ('es', 'MOVE', 'Mover'),
       ('es', 'SELECTED', 'seleccionados'),
       ('es', 'GROUPS_DRAG_DROP_HINT', 'Arrastra los clientes entre grupos, o selecciona varios para moverlos a la vez.'),
       ('es', 'EMPTY_LIBRARY_TITLE', 'Agrega tu primer libro'),
       ('es', 'EMPTY_LIBRARY_DESC', 'Escanea un ISBN o agrega un libro manualmente para empezar a construir tu biblioteca.'),
       ('es', 'EMPTY_LOCATIONS_TITLE', 'Agrega tu primera ubicación'),
       ('es', 'EMPTY_LOCATIONS_DESC', 'Crea estanterías, salas o sucursales para organizar dónde viven tus libros.'),
       ('es', 'EMPTY_CUSTOMERS_TITLE', 'Agrega tu primer cliente'),
       ('es', 'EMPTY_CUSTOMERS_DESC', 'Agrega clientes para empezar a prestar y hacer seguimiento de tus libros.'),
       ('es', 'EMPTY_CATEGORIES_TITLE', 'Agrega tu primera categoría'),
       ('es', 'EMPTY_CATEGORIES_DESC', 'Crea categorías para organizar y clasificar tus libros.'),
       ('es', 'EMPTY_AUTHORS_TITLE', 'Agrega tu primer autor'),
       ('es', 'EMPTY_AUTHORS_DESC', 'Agrega autores para vincularlos a los libros de tu biblioteca.'),
       ('es', 'EMPTY_LAST_BOOKS_TITLE', 'Aún no hay libros'),
       ('es', 'EMPTY_LAST_BOOKS_DESC', 'Los libros que agregues aparecerán aquí.'),
       ('es', 'PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING', 'Esta cuenta está registrada como institución pública. Evita introducir información personal sensible aquí: usa códigos o identificadores de alumnos que solo tú puedas reconocer, en lugar de nombres completos.'),
       ('es', 'IMPORT', 'Importar'),
       ('es', 'IMPORT_LIBRARY_DESC', 'Agrega libros a tu biblioteca en bloque desde un archivo CSV. Elige de dónde proviene el archivo y súbelo: cada fila se convierte en un libro nuevo, y cualquier libro que ya tengas (por ISBN, o por título si no hay ISBN) se omite automáticamente.'),
       ('es', 'IMPORT_SELECT_ORIGIN', 'Importar desde'),
       ('es', 'IMPORT_ORIGIN_VAULTISSE', 'Vaultisse'),
       ('es', 'IMPORT_ORIGIN_VAULTISSE_DESC', 'Un CSV con la plantilla propia de Vaultisse'),
       ('es', 'IMPORT_ORIGIN_GOODREADS', 'Goodreads'),
       ('es', 'IMPORT_ORIGIN_GOODREADS_DESC', 'Tu biblioteca exportada desde Goodreads'),
       ('es', 'IMPORT_DROPZONE_TITLE', 'Haz clic o arrastra y suelta un archivo CSV'),
       ('es', 'IMPORT_MAX_SIZE', 'Tamaño máximo del archivo: {maxSizeMb} MB'),
       ('es', 'IMPORT_FILE_TOO_LARGE', 'Este archivo es demasiado grande — el tamaño máximo permitido es {maxSizeMb} MB'),
       ('es', 'IMPORT_ONLY_CSV_ALLOWED', 'Solo se permiten archivos CSV'),
       ('es', 'IMPORT_DOWNLOAD_TEMPLATE', 'Descargar plantilla'),
       ('es', 'SNACKBAR_IMPORT_SUCCESS', 'Total de libros importados: {count}');

    INSERT INTO app_labels (language, code, text)
VALUES ('it', 'ADD_BOOK', 'Aggiungi libro'),
       ('it', 'ADD_BOOK_MANUALLY', 'Aggiungi libro manualmente'),
       ('it', 'STOCK_CODE', 'Codice stock'),
       ('it', 'CODE', 'Codice'),
       ('it', 'STOCKS', 'Stock'),
       ('it', 'CLOSE', 'Chiudi'),
       ('it', 'DELETE', 'Elimina'),
       ('it', 'CANCEL', 'Annulla'),
       ('it', 'SAVE', 'Salva'),
       ('it', 'EDIT', 'Modifica'),
       ('it', 'GENERATE_REPORT', 'Genera report'),
       ('it', 'LOAN_REPORT_TITLE', 'Report prestiti'),
       ('it', 'CUSTOMER', 'Cliente'),
       ('it', 'ALL_CUSTOMERS', 'Tutti i clienti'),
       ('it', 'RETURNED_ON', 'Restituito il'),
       ('it', 'STILL_ON_LOAN', 'Ancora in prestito'),
       ('it', 'NO_LOANS_FOUND', 'Nessun prestito trovato con questi filtri'),
       ('it', 'ADD', 'Aggiungi'),
       ('it', 'UPDATE', 'Aggiorna'),
       ('it', 'ACTIONS', 'Azioni'),
       ('it', 'ADD_AND_PRINT', 'Aggiungi e stampa'),
       ('it', 'PRINT_QUEUE', 'Coda di stampa'),
       ('it', 'TOTAL_LABELS_TO_PRINT', 'Totale etichette da stampare:'),
       ('it', 'CLEAR_QUEUE', 'Svuota coda'),
       ('it', 'PRINT', 'Stampa'),
       ('it', 'SNACKBAR_PRINT_LABEL_ALREADY_ADDED', 'Etichetta già aggiunta alla coda'),
       ('it', 'SNACKBAR_PRINT_LABEL_ADDED', 'Etichetta aggiunta alla coda'),
       ('it', 'SEARCH_BOOKS', 'Cerca libri'),
       ('it', 'DASHBOARD', 'Cruscotto'),
       ('it', 'LIBRARY', 'Biblioteca'),
       ('it', 'IMAGE', 'Immagine'),
       ('it', 'LOCATIONS', 'Posizioni'),
       ('it', 'LOCATION', 'Posizione'),
       ('it', 'NO_LOCATION', '[Nessuna posizione]'),
       ('it', 'CATEGORIES', 'Categorie'),
       ('it', 'CATEGORY', 'Categoria'),
       ('it', 'CUSTOMERS', 'Clienti'),
       ('it', 'AUTHORS', 'Autori'),
       ('it', 'SETTINGS', 'Impostazioni'),
       ('it', 'LOG_OUT', 'Esci'),
       ('it', 'HELP', 'Aiuto'),
       ('it', 'SCAN_BARCODE', 'Scansiona codice a barre'),
       ('it', 'BARCODE_SCANNER_INSECURE_CONNECTION', 'L''accesso alla fotocamera richiede una connessione sicura (HTTPS). Chiedi all''amministratore di abilitare HTTPS per questo sito.'),
       ('it', 'BARCODE_SCANNER_CAMERA_ERROR', 'Impossibile accedere alla fotocamera. Verifica che il permesso della fotocamera sia abilitato per questo sito e riprova.'),
       ('it', 'ERROR_OCCURRED', 'Si è verificato un errore'),
       ('it', 'SNACKBAR_NEW_AUTHOR_ADDED', 'Nuovo autore aggiunto:'),
       ('it', 'SNACKBAR_AUTHOR_DELETED', 'autore a stato eliminato correttamente'),
       ('it', 'BOOK', 'Libro'),
       ('it', 'SNACKBAR_NEW_CATEGORY_ADDED', 'La categoria è stata aggiunta correttamente'),
       ('it', 'SNACKBAR_DELETED_CATEGORY', 'La categoria è stata eliminata correttamente'),
       ('it', 'SNACKBAR_NEW_CUSTOMER_ADDED', 'Il cliente è stato aggiunto correttamente'),
       ('it', 'SNACKBAR_DELETED_CUSTOMER', 'Il cliente è stato eliminato correttamente'),
       ('it', 'SNACKBAR_NEW_LOCATION_ADDED', 'La posizione è stata aggiunta correttamente'),
       ('it', 'SNACKBAR_LOCATION_UPDATED', 'La posizione è stata aggiornata correttamente'),
       ('it', 'SNACKBAR_DELETED_LOCATION', 'La posizione è stata eliminata correttamente'),
       ('it', 'SNACKBAR_LOCATION_SET_DEFAULT', 'La posizione è stata impostata come predefinita'),
       ('it', 'SNACKBAR_AUTHOR_UPDATED', 'L autore e stato aggiornato correttamente'),
       ('it', 'SNACKBAR_BOOK_STOCK_ADDED', 'Lo stock del libro è stato aggiunto'),
       ('it', 'SNACKBAR_BOOK_STOCK_DELETED', 'Lo stock del libro è stato eliminato correttamente'),
       ('it', 'SNACKBAR_BOOK_STOCK_UPDATED', 'Lo stock del libro è stato aggiornato correttamente'),
       ('it', 'SNACKBAR_BOOK_UPDATED', 'Il libro è stato aggiornato correttamente'),
       ('it', 'SNACKBAR_BOOK_IMAGE_UPDATED', 'L immagine del libro è stata modificata'),
       ('it', 'SNACKBAR_BOOK_DELETED', 'Il libro è stato eliminato'),
       ('it', 'SNACKBAR_BOOK_COVER_NOT_FOUND', 'Nessuna copertina trovata per questo libro'),
       ('it', 'BOOKED', 'In prestito'),
       ('it', 'AVAILABLE', 'Disponibile'),
       ('it', 'NOT_AVAILABLE', 'Non disponibile'),
       ('it', 'DAMAGE', 'Danno'),
       ('it', 'SNACKBAR_CATEGORY_UPDATED', 'La categoria è stata aggiornata correttamente'),
       ('it', 'SNACKBAR_PROFILE_UPDATED', 'Le informazioni del profilo sono state aggiornate correttamente'),
       ('it', 'SNACKBAR_PROFILE_IMAGE_DELETED', 'L immagine del profilo è stata rimossa correttamente'),
       ('it', 'SNACKBAR_PROFILE_IMAGE_UPDATED', 'L immagine del profilo è stata aggiornata correttamente'),
       ('it', 'EDIT_AUTHOR', 'Modifica autore'),
       ('it', 'ADD_AUTHOR', 'Aggiungi autore'),
       ('it', 'NAME', 'Nome'),
       ('it', 'DELETE_AUTHOR_TITLE', 'Elimina autore '),
       ('it', 'DELETE_AUTHOR_DESC', 'Sei sicuro di voler rimuovere questo autore?'),
       ('it', 'IMAGE_DRAG_AND_DROP', 'Trascina e rilascia un’immagine'),
       ('it', 'BOOK_HOVER_INFO', '(Passa sopra per cambiare l’immagine del libro)'),
       ('it', 'FIND_COVER', 'Cerca copertina'),
       ('it', 'EDIT_BOOK_STOCK', 'Modifica stock del libro'),
       ('it', 'OVERVIEW', 'Panoramica'),
       ('it', 'BOOKED_BOOKS', 'Libri in prestito'),
       ('it', 'ADD_BOOK_STOCK', 'Aggiungi stock del libro'),
       ('it', 'BOOK_HAS_BEEN_ADDED', 'Il libro "{{name}}" è stato aggiunto'),
       ('it', 'ONLY_IMAGES_ALLOWED', 'Sono consentite solo immagini'),
       ('it', 'BOOK_STOCK_INFO', 'Lo stock del libro rappresenta copie individuali di un libro, permettendo di tracciare quantità e stato. Ogni stock ha un codice a barre unico per l’identificazione. Assicurati di aggiungere il codice a barre al libro.'),
       ('it', 'BOOK_STOCK_STATUS', 'Stato'),
       ('it', 'BOOKED_BY', 'Prestato a'),
       ('it', 'DELETE_STOCK', 'Elimina stock'),
       ('it', 'DELETE_STOCK_DESC', 'Sei sicuro di voler rimuovere questo stock del libro?'),
       ('it', 'LANGUAGE', 'Lingua'),
       ('it', 'FORMAT', 'Formato'),
       ('it', 'PAGES', 'Pagine'),
       ('it', 'PUBLISHER', 'Editore'),
       ('it', 'PUBLISHED_DATE', 'Data di pubblicazione'),
       ('it', 'DESCRIPTION', 'Descrizione'),
       ('it', 'DELETE_BOOK', 'Elimina libro '),
       ('it', 'DELETE_BOOK_DESC', 'Sei sicuro di voler eliminare questo libro?'),
       ('it', 'EBOOK_FILE', 'File digitali'),
       ('it', 'EBOOK_FILE_DRAG_AND_DROP', 'Trascina e rilascia un epub, pdf o file Kindle'),
       ('it', 'EBOOK_FILE_HOVER_INFO', '(Copia di backup nel caso perdessi il tuo e-reader)'),
       ('it', 'ONLY_EBOOK_FILES_ALLOWED', 'Sono consentiti solo file EPUB, PDF o Kindle'),
       ('it', 'PREVIEW_UNAVAILABLE', 'Anteprima non disponibile'),
       ('it', 'FILE_TOO_LARGE', 'Il file è troppo grande (massimo 100MB)'),
       ('it', 'DOWNLOAD', 'Scarica'),
       ('it', 'FULLSCREEN', 'Schermo intero'),
       ('it', 'EXIT_FULLSCREEN', 'Esci da schermo intero'),
       ('it', 'SNACKBAR_BOOK_FILE_UPLOADED', 'File digitale caricato'),
       ('it', 'SNACKBAR_BOOK_FILE_DELETED', 'File digitale eliminato'),
       ('it', 'DELETE_FILE', 'Elimina file '),
       ('it', 'DELETE_FILE_DESC', 'Sei sicuro di voler eliminare questo file digitale?'),
       ('it', 'DELETE_CATEGORY', 'Elimina categoria '),
       ('it', 'DELETE_CATEGORY_DESC', 'Sei sicuro di voler rimuovere questa categoria?'),
       ('it', 'ADD_A_BOOK', 'Aggiungi un libro'),
       ('it', 'REMOVE_BOOK', 'Rimuovi libro'),
       ('it', 'REMOVE_BOOK_DESC', 'Sei sicuro di voler rimuovere questo libro da questo cliente?'),
       ('it', 'EDIT_CUSTOMER', 'Modifica cliente'),
       ('it', 'ADD_CUSTOMER', 'Aggiungi cliente'),
       ('it', 'TOTAL_BOOKS', 'Totale libri'),
       ('it', 'DELETE_CUSTOMER', 'Elimina cliente '),
       ('it', 'DELETE_CUSTOMER_DESC', 'Sei sicuro di voler rimuovere questo cliente?'),
       ('it', 'DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME', 'Libri aggiunti nel tempo'),
       ('it', 'DASHBOARD_TOTAL', 'Totale'),
       ('it', 'SNACKBAR_RETURN_BOOKS', 'I libri sono stati restituiti con successo'),
       ('it', 'RELEASE', 'Pubblicazione'),
       ('it', 'DASHBOARD_CHART', 'Grafico'),
       ('it', 'DASHBOARD_LAST_BOOKS', 'Ultimi libri'),
       ('it', 'DASHBOARD_HERO_PREFIX', 'Hai'),
       ('it', 'DASHBOARD_HERO_SUFFIX', 'nuovi libri questo mese'),
       ('it', 'DASHBOARD_ALL_CATEGORIES', 'Tutti'),
       ('it', 'DASHBOARD_BROWSE_CATEGORIES', 'Sfoglia per categoria'),
       ('it', 'DASHBOARD_ON_LOAN', 'Attualmente in prestito'),
       ('it', 'DASHBOARD_LOANED_TO', 'In prestito a'),
       ('it', 'DASHBOARD_NO_LOANS', 'Al momento non c''è nulla in prestito'),
       ('it', 'LOANS', 'Prestiti'),
       ('it', 'MY_LOANS', 'I miei prestiti'),
       ('it', 'LOAN_HISTORY', 'Storico dei prestiti'),
       ('it', 'MY_LOANS_EMPTY_DESC', 'I libri che prendi in prestito da questa biblioteca appariranno qui.'),
       ('it', 'MY_LOAN_HISTORY_EMPTY', 'Non hai ancora preso in prestito nessun libro'),
       ('it', 'LOANED_ON', 'Prestato il'),
       ('it', 'DATE_FROM', 'Da'),
       ('it', 'DATE_TO', 'A'),
       ('it', 'ALL_GROUPS', 'Tutti i gruppi'),
       ('it', 'EMPTY_LOANS_TITLE', 'Nessun libro in prestito'),
       ('it', 'EMPTY_LOANS_DESC', 'I libri attualmente prestati a un cliente appariranno qui.'),
       ('it', 'VIEW_ALL', 'Vedi tutto'),
       ('it', 'DASHBOARD_LOANS_NOTE', 'Vengono mostrati i 5 prestiti più recenti'),
       ('it', 'EDIT_LOCATION', 'Modifica posizione'),
       ('it', 'ADD_LOCATION', 'Aggiungi posizione'),
       ('it', 'DELETE_LOCATION', 'Elimina posizione '),
       ('it', 'DELETE_LOCATION_DESC', 'Sei sicuro di voler rimuovere questa posizione?'),
       ('it', 'DEFAULT', 'Predefinita'),
       ('it', 'SET_AS_DEFAULT_LOCATION', 'Imposta come posizione predefinita'),
       ('it', 'NOT_FOUND_DESC', 'Pagina non trovata.'),
       ('it', 'NOT_FOUND_GO_HOME', 'Vai alla home'),
       ('it', 'ADD_BOOK_ISBN', 'Aggiungi libro (ISBN)'),
       ('it', 'ADD_BOOK_ISBN_DESC', 'Aggiungi facilmente un libro alla tua biblioteca inserendo il codice ISBN. L’app recupererà automaticamente i dettagli del libro, incluso titolo, autore, descrizione e altro, e lo aggiungerà alla tua collezione.'),
       ('it', 'ISBN_CODE', 'Codice ISBN'),
       ('it', 'INVALID_ISBN_CODE', 'Formato ISBN non valido. Inserisci un ISBN-10 o ISBN-13 valido.'),
       ('it', 'ISBN_BOOK_NOT_FOUND', 'Libro non trovato'),
       ('it', 'ISBN_ADD_ERROR', 'Errore durante l’aggiunta del libro'),
       ('it', 'DRAG_AND_DROP_BOOK_COVER', 'Trascina e rilascia la copertina del libro'),
       ('it', 'USERCONF_CHANGE_PASSWORD', 'Cambia password'),
       ('it', 'USERCONF_CURRENT_PASSWORD', 'Password attuale'),
       ('it', 'USERCONF_NEW_PASSWORD', 'Nuova password'),
       ('it', 'USERCONF_MY_PROFILE', 'Il mio profilo'),
       ('it', 'USERCONF_PASSWORD_SECURITY', 'Aggiungi tutti i caratteri necessari per creare una password sicura.'),
       ('it', 'USERCONF_PASSWORD_MINIMUM_CHAR', 'Almeno 8 caratteri'),
       ('it', 'USERCONF_PASSWORD_UPPERCASE', 'Almeno una lettera maiuscola'),
       ('it', 'USERCONF_PASSWORD_ONE_NUMBER', 'Almeno un numero'),
       ('it', 'USERCONF_PASSWORD_SPECIAL_CHAR', 'Almeno un carattere speciale'),
       ('it', 'USEERCONF_PASSWORD_REPEAT', 'Ripeti la nuova password'),
       ('it', 'USERCONF_PASSWORD_NOT_MATCH', 'Le password non corrispondono!'),
       ('it', 'USERCONF_PASSWORD_CHANGED', 'Password modificata correttamente'),
       ('it', 'USERCONF_CHANGE_IMAGE', 'Cambia immagine'),
       ('it', 'USERCONF_REMOVE_IMAGE', 'Rimuovi immagine'),
       ('it', 'USERCONF_IMAGE_SUPPORT', 'Supportiamo solo PNG e JPG inferiori a 2 MB'),
       ('it', 'USERCONF_NAME', 'Nome'),
       ('it', 'USERCONF_LANGUAGE_REGION', 'Lingua e regione'),
       ('it', 'USERCONF_LANGUAGE', 'Lingua'),
       ('it', 'USERCONF_REGION', 'Regione'),
       ('it', 'USERCONF_ACCOUNT_SECURITY', 'Sicurezza account'),
       ('it', 'USERCONF_EMAIL', 'Email'),
       ('it', 'USERCONF_EMAIL_DESC', 'Usata per accedere e per le notifiche dell''account.'),
       ('it', 'USERCONF_CHANGE_PASSWORD_DESC', 'Aggiorna la password del tuo account per mantenerlo sicuro. Dovrai inserire la password attuale e scegliere una nuova che soddisfi i requisiti di sicurezza.'),
       ('it', 'USERCONF_DELETE_DESC', 'Elimina permanentemente l’account e rimuovi workspace e libri.'),
       ('it', 'USERCONF_DELETE', 'Elimina account'),
       ('it', 'USERCONF_DELETE_USER_TITLE', 'Elimina utente'),
       ('it', 'USERCONF_DELETE_USER_DESC', 'Sei sicuro di voler eliminare il tuo account Vaultisse? Questo rimuoverà permanentemente l’account e tutti i contenuti associati.'),
       ('it', 'USERCONF_APPEARANCE', 'Aspetto'),
       ('it', 'USERCONF_THEME_BEIGE', 'Sala lettura'),
       ('it', 'USERCONF_THEME_BEIGE_DESC', 'Caldo, chiaro e con toni carta.'),
       ('it', 'USERCONF_THEME_LIBRARY', 'Scaffale aperto'),
       ('it', 'USERCONF_THEME_LIBRARY_DESC', 'Scuro, toni freddi, riposante per gli occhi di sera.'),
       ('it', 'USERCONF_COMPACT_MENU', 'Menu compatto'),
       ('it', 'USERCONF_COMPACT_MENU_DESC', 'Riduci la barra laterale alle sole icone, espandendola al passaggio del mouse.'),
       ('it', 'SNACKBAR_APPEARANCE_UPDATED', 'Aspetto aggiornato'),
       ('it', 'USERCONF_FEATURES', 'Funzionalità'),
       ('it', 'VAULT_LOANS', 'Prestiti'),
       ('it', 'VAULT_LOANS_DESC', 'Tieni traccia di chi ha ogni libro. Attiva le pagine Prestiti e Clienti nel menu laterale.'),
       ('it', 'USERCONF_SESSIONS', 'Sessioni attive'),
       ('it', 'USERCONF_SESSIONS_DESC', 'Dispositivi attualmente connessi al tuo account.'),
       ('it', 'USERCONF_OPDS', 'Feed OPDS'),
       ('it', 'USERCONF_OPDS_DESC', 'Sfoglia e scarica i tuoi libri digitali da app di lettura come KOReader. Chiunque abbia il link può leggere la tua libreria, quindi tienilo privato. Mostra solo i libri della tua biblioteca attiva, e cambiare biblioteca cambia ciò che mostra il feed.'),
       ('it', 'USERCONF_OPDS_ENABLE', 'Crea link del feed'),
       ('it', 'USERCONF_OPDS_REGENERATE', 'Nuovo link'),
       ('it', 'USERCONF_OPDS_REGENERATE_DESC', 'Il link attuale smetterà di funzionare. Le app che lo usano avranno bisogno del nuovo.'),
       ('it', 'USERCONF_OPDS_DISABLE', 'Disattiva'),
       ('it', 'USERCONF_OPDS_ACTIVE', 'Il feed è attivo. Per sicurezza il link viene mostrato solo alla creazione; creane uno nuovo se l''hai perso.'),
       ('it', 'USERCONF_OPDS_COPY', 'Copia'),
       ('it', 'SNACKBAR_OPDS_COPIED', 'Link copiato'),
       ('it', 'SNACKBAR_OPDS_DISABLED', 'Feed OPDS disattivato'),
       ('it', 'USERCONF_SESSIONS_EMPTY', 'Nessuna sessione attiva'),
       ('it', 'USERCONF_SESSION_CURRENT', 'Questo dispositivo'),
       ('it', 'USERCONF_SESSION_LOG_OUT', 'Disconnetti'),
       ('it', 'USERCONF_SESSION_LAST_ACTIVE', 'Ultima attività'),
       ('it', 'USERCONF_SESSION_LOGOUT_TITLE', 'Disconnettere questo dispositivo?'),
       ('it', 'USERCONF_SESSION_LOGOUT_DESC', 'Questo dispositivo verrà disconnesso immediatamente.'),
       ('it', 'SNACKBAR_SESSION_REVOKED', 'Dispositivo disconnesso'),
       ('it', 'USERCONF_LOGIN_ACTIVITY', 'Accessi recenti'),
       ('it', 'USERCONF_LOGIN_ACTIVITY_DESC', 'Gli ultimi accessi al tuo account.'),
       ('it', 'USERCONF_LOGIN_ACTIVITY_EMPTY', 'Nessuna attività di accesso ancora'),
       ('it', 'ACTIVITY_LOGIN', 'Accesso effettuato'),
       ('it', 'ACTIVITY_LOGIN_FAILED', 'Tentativo di accesso fallito'),
       ('it', 'ACTIVITY_LOGOUT', 'Disconnesso'),
       ('it', 'ACTIVITY_PASSWORD_CHANGED', 'Password modificata'),
       ('it', 'DEVICE_UNKNOWN', 'Dispositivo sconosciuto'),
       ('it', 'TWOFA_TITLE', 'Autenticazione a due fattori'),
       ('it', 'TWOFA_DESC', 'Richiedi un codice da un''app di autenticazione per accedere.'),
       ('it', 'TWOFA_STATUS_ENABLED', 'Attiva'),
       ('it', 'TWOFA_STATUS_DISABLED', 'Disattivata'),
       ('it', 'TWOFA_ENABLE', 'Attiva'),
       ('it', 'TWOFA_DISABLE', 'Disattiva'),
       ('it', 'TWOFA_SETUP_TITLE', 'Configura l''autenticazione a due fattori'),
       ('it', 'TWOFA_SETUP_SCAN_DESC', 'Scansiona questo codice QR con un''app di autenticazione (Google Authenticator, Authy, 1Password...), poi inserisci il codice a 6 cifre mostrato.'),
       ('it', 'TWOFA_SETUP_MANUAL_KEY', 'Oppure inserisci questa chiave manualmente:'),
       ('it', 'TWOFA_CODE', 'Codice di verifica'),
       ('it', 'TWOFA_INVALID_CODE', 'Codice non valido. Riprova.'),
       ('it', 'TWOFA_BACKUP_CODES_TITLE', 'Salva i tuoi codici di backup'),
       ('it', 'TWOFA_BACKUP_CODES_DESC', 'Ogni codice può essere usato una sola volta per accedere se perdi l''accesso alla tua app di autenticazione. Conservali in un luogo sicuro - non verranno mostrati di nuovo.'),
       ('it', 'TWOFA_SAVED_CODES_CONFIRM', 'Ho salvato questi codici'),
       ('it', 'TWOFA_DISABLE_TITLE', 'Disattiva l''autenticazione a due fattori'),
       ('it', 'TWOFA_DISABLE_DESC', 'Inserisci la tua password per disattivare l''autenticazione a due fattori. I tuoi codici di backup smetteranno di funzionare.'),
       ('it', 'TWOFA_DISABLE_PASSWORD', 'Password'),
       ('it', 'TWOFA_ENABLED_SNACKBAR', 'Autenticazione a due fattori attivata'),
       ('it', 'TWOFA_DISABLED_SNACKBAR', 'Autenticazione a due fattori disattivata'),
       ('it', 'USERCONF_IMAGE_FORMAT_ALERT', 'Carica un’immagine PNG o JPEG.'),
       ('it', 'EDIT_CATEGORY', 'Modifica categoria'),
       ('it', 'ADD_CATEGORY', 'Aggiungi categoria'),
       ('it', 'USERCONF_IMAGE_SIZE_ALERT', 'La dimensione del file deve essere inferiore a 2 MB'),
       ('it', 'ADD_FILTER', 'Aggiungi filtro'),
       ('it', 'NO_STOCK_FILTER', 'Senza stock'),
       ('it', 'HAS_STOCK_FILTER', 'Con stock'),
       ('it', 'ON_LOAN_FILTER', 'In prestito'),
       ('it', 'RECENT_FILTER', 'Recente'),
       ('it', 'UPLOAD_DATE_FILTER', 'Data di caricamento'),
       ('it', 'CATEGORY_FILTER', 'Categoria'),
       ('it', 'ALL_CATEGORIES', 'Tutte le categorie'),
       ('it', 'GROUP_BY_CATEGORY', 'Raggruppa per categoria'),
       ('it', 'UNCATEGORIZED', 'Non categorizzato'),
       ('it', 'WANT_TO_READ', 'Da leggere'),
       ('it', 'CURRENTLY_READING', 'In lettura'),
       ('it', 'READ', 'Letto'),
       ('it', 'READING_STATUS', 'Stato di lettura'),
       ('it', 'DASHBOARD_TOTAL_READ', 'Libri letti'),
       ('it', 'DASHBOARD_NO_WANT_TO_READ', 'La tua lista di lettura è vuota'),
       ('it', 'DASHBOARD_NO_CURRENTLY_READING', 'Al momento non stai leggendo nulla'),
       ('it', 'SORT_BY', 'Ordina per'),
       ('it', 'SORT_NAME_ASC', 'Nome (A-Z)'),
       ('it', 'SORT_NAME_DESC', 'Nome (Z-A)'),
       ('it', 'SORT_DATE_NEWEST', 'Più recenti prima'),
       ('it', 'SORT_DATE_OLDEST', 'Meno recenti prima'),
       ('it', 'APPLY', 'Applica'),
       ('it', 'CLEAR', 'Cancella'),
       ('it', 'GROUPS', 'Gruppi'),
       ('it', 'GROUP', 'Gruppo'),
       ('it', 'NO_GROUP', 'Nessun gruppo'),
       ('it', 'NO_MEMBERS', 'Nessun membro'),
       ('it', 'MANAGE_GROUPS', 'Gestisci gruppi'),
       ('it', 'ADD_GROUP', 'Aggiungi gruppo'),
       ('it', 'EDIT_GROUP', 'Modifica gruppo'),
       ('it', 'DELETE_GROUP', 'Elimina gruppo'),
       ('it', 'DELETE_GROUP_DESC', 'Sei sicuro di voler rimuovere questo gruppo? I clienti di questo gruppo non verranno eliminati.'),
       ('it', 'GROUP_MEMBERS', 'Membri del gruppo'),
       ('it', 'ADD_MEMBERS_TO_GROUP', 'Aggiungi membri'),
       ('it', 'TOTAL_CUSTOMERS', 'Clienti'),
       ('it', 'SNACKBAR_NEW_GROUP_ADDED', 'Gruppo aggiunto'),
       ('it', 'SNACKBAR_GROUP_UPDATED', 'Gruppo aggiornato'),
       ('it', 'SNACKBAR_DELETED_GROUP', 'Gruppo eliminato'),
       ('it', 'MOVE_TO_GROUP', 'Sposta nel gruppo'),
       ('it', 'MOVE', 'Sposta'),
       ('it', 'SELECTED', 'selezionati'),
       ('it', 'GROUPS_DRAG_DROP_HINT', 'Trascina i clienti tra i gruppi, oppure selezionane più di uno per spostarli insieme.'),
       ('it', 'EMPTY_LIBRARY_TITLE', 'Aggiungi il tuo primo libro'),
       ('it', 'EMPTY_LIBRARY_DESC', 'Scansiona un ISBN o aggiungi un libro manualmente per iniziare a costruire la tua biblioteca.'),
       ('it', 'EMPTY_LOCATIONS_TITLE', 'Aggiungi la tua prima posizione'),
       ('it', 'EMPTY_LOCATIONS_DESC', 'Crea scaffali, stanze o filiali per organizzare dove si trovano i tuoi libri.'),
       ('it', 'EMPTY_CUSTOMERS_TITLE', 'Aggiungi il tuo primo cliente'),
       ('it', 'EMPTY_CUSTOMERS_DESC', 'Aggiungi clienti per iniziare a prestare e tenere traccia dei tuoi libri.'),
       ('it', 'EMPTY_CATEGORIES_TITLE', 'Aggiungi la tua prima categoria'),
       ('it', 'EMPTY_CATEGORIES_DESC', 'Crea categorie per organizzare e classificare i tuoi libri.'),
       ('it', 'EMPTY_AUTHORS_TITLE', 'Aggiungi il tuo primo autore'),
       ('it', 'EMPTY_AUTHORS_DESC', 'Aggiungi autori per collegarli ai libri della tua biblioteca.'),
       ('it', 'EMPTY_LAST_BOOKS_TITLE', 'Nessun libro ancora'),
       ('it', 'EMPTY_LAST_BOOKS_DESC', 'I libri che aggiungi appariranno qui.'),
       ('it', 'PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING', 'Questo account è registrato come istituzione pubblica. Evita di inserire qui informazioni personali sensibili: usa codici o identificativi degli studenti che solo tu possa riconoscere, invece dei nomi completi.'),
       ('it', 'IMPORT', 'Importa'),
       ('it', 'IMPORT_LIBRARY_DESC', 'Aggiungi libri alla tua biblioteca in blocco da un file CSV. Scegli da dove proviene il file e caricalo: ogni riga diventa un nuovo libro, e qualsiasi libro che hai già (per ISBN, o per titolo se manca l''ISBN) viene saltato automaticamente.'),
       ('it', 'IMPORT_SELECT_ORIGIN', 'Importa da'),
       ('it', 'IMPORT_ORIGIN_VAULTISSE', 'Vaultisse'),
       ('it', 'IMPORT_ORIGIN_VAULTISSE_DESC', 'Un CSV con il modello proprio di Vaultisse'),
       ('it', 'IMPORT_ORIGIN_GOODREADS', 'Goodreads'),
       ('it', 'IMPORT_ORIGIN_GOODREADS_DESC', 'La tua biblioteca esportata da Goodreads'),
       ('it', 'IMPORT_DROPZONE_TITLE', 'Fai clic o trascina e rilascia un file CSV'),
       ('it', 'IMPORT_MAX_SIZE', 'Dimensione massima del file: {maxSizeMb} MB'),
       ('it', 'IMPORT_FILE_TOO_LARGE', 'Questo file è troppo grande — la dimensione massima consentita è {maxSizeMb} MB'),
       ('it', 'IMPORT_ONLY_CSV_ALLOWED', 'Sono ammessi solo file CSV'),
       ('it', 'IMPORT_DOWNLOAD_TEMPLATE', 'Scarica il modello'),
       ('it', 'SNACKBAR_IMPORT_SUCCESS', 'Totale libri importati: {count}');


-- Settings > Vaults card (issue #7): manage the vaults the caller belongs
-- to and their members - see client/src/views/settings/VaultsCard.vue,
-- VaultMembersDialog.vue and VaultJoinView.vue (the invite-link landing page).
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'REMOVE', 'Remove'),
       ('en', 'VAULTS', 'Vaults'),
       ('en', 'VAULTS_DESC', 'A vault is a shared library. Switch between the vaults you belong to, invite others to yours, and manage members'' roles.'),
       ('en', 'VAULTS_EMPTY', 'You don''t belong to any vault yet'),
       ('en', 'VAULT_ACTIVE', 'Active'),
       ('en', 'VAULT_SWITCH', 'Switch'),
       ('en', 'VAULT_MANAGE', 'Manage'),
       ('en', 'ADD_VAULT', 'New vault'),
       ('en', 'VAULT_SETTINGS', 'Settings'),
       ('en', 'VAULT_INVITE', 'Invite link'),
       ('en', 'VAULT_INVITE_DESC', 'Anyone with this link can request to join this vault. You''ll need to approve them before they can see or add anything.'),
       ('en', 'VAULT_MEMBERS', 'Members'),
       ('en', 'VAULT_YOU', 'You'),
       ('en', 'VAULT_STATUS_PENDING', 'Pending'),
       ('en', 'VAULT_STATUS_REJECTED', 'Rejected'),
       ('en', 'VAULT_ROLE_FROM_SSO', 'Based on SSO groups'),
       ('en', 'VAULT_SSO_GROUPS', 'Add by SSO group'),
       ('en', 'VAULT_SSO_GROUPS_DESC', 'Members of the SSO groups listed here join this vault automatically at login with the mapped role (the highest one if they match several), and are removed when they leave those groups. A member who still has books on loan becomes Restricted instead. Members added by hand are never removed. With no groups listed, access stays manual.'),
       ('en', 'VAULT_SSO_GROUP_NAME', 'SSO group'),
       ('en', 'VAULT_SSO_GROUP_ADD', 'Add group'),
       ('en', 'VAULT_MANAGED_BY_SSO', 'Managed by SSO'),
       ('en', 'VAULT_LEAVE', 'Leave'),
       ('en', 'VAULT_LEAVE_DESC', 'Are you sure you want to leave this vault? You''ll lose access to its books and data unless you''re invited back.'),
       ('en', 'VAULT_REMOVE_MEMBER', 'Remove member'),
       ('en', 'VAULT_REMOVE_MEMBER_DESC', 'Are you sure you want to remove {name} from this vault?'),
       ('en', 'DELETE_VAULT', 'Delete vault'),
       ('en', 'DELETE_VAULT_DESC', 'Are you sure you want to delete this vault? This can''t be undone. If it still has books, customers, or other content, you''ll be asked to move it into another vault first.'),
       ('en', 'VAULT_JOIN_REQUEST', 'Request to join'),
       ('en', 'VAULT_JOIN_REQUESTED', 'Request sent. A member with permission to manage members needs to approve it before you can access this vault.'),
       ('en', 'VAULT_JOIN_INVALID', 'This invite link is invalid or has expired.'),
       ('en', 'SNACKBAR_VAULT_CREATED', 'Vault created successfully'),
       ('en', 'SNACKBAR_VAULT_UPDATED', 'Vault updated successfully'),
       ('en', 'SNACKBAR_VAULT_DELETED', 'Vault deleted successfully'),
       ('en', 'SNACKBAR_VAULT_SWITCHED', 'Active vault switched'),
       ('en', 'SNACKBAR_VAULT_LEFT', 'You''ve left the vault'),
       ('en', 'SNACKBAR_MEMBER_UPDATED', 'Member updated successfully'),
       ('en', 'SNACKBAR_MEMBER_REMOVED', 'Member removed successfully'),
       ('en', 'SNACKBAR_INVITE_LINK_COPIED', 'Invite link copied to clipboard'),

       ('ca', 'REMOVE', 'Elimina'),
       ('ca', 'VAULTS', 'Biblioteques'),
       ('ca', 'VAULTS_DESC', 'Una biblioteca es pot compartir amb altres persones. Canvia entre les biblioteques a què pertanys, convida-hi altres persones i gestiona els rols dels membres.'),
       ('ca', 'VAULTS_EMPTY', 'Encara no pertanys a cap biblioteca'),
       ('ca', 'VAULT_ACTIVE', 'Activa'),
       ('ca', 'VAULT_SWITCH', 'Canvia-hi'),
       ('ca', 'VAULT_MANAGE', 'Gestiona'),
       ('ca', 'ADD_VAULT', 'Biblioteca nova'),
       ('ca', 'VAULT_SETTINGS', 'Configuració'),
       ('ca', 'VAULT_INVITE', 'Enllaç d''invitació'),
       ('ca', 'VAULT_INVITE_DESC', 'Qualsevol persona amb aquest enllaç pot sol·licitar unir-se a aquesta biblioteca. Hauràs d''aprovar-la abans que pugui veure-hi o afegir-hi res.'),
       ('ca', 'VAULT_MEMBERS', 'Membres'),
       ('ca', 'VAULT_YOU', 'Tu'),
       ('ca', 'VAULT_STATUS_PENDING', 'Pendent'),
       ('ca', 'VAULT_STATUS_REJECTED', 'Rebutjat'),
       ('ca', 'VAULT_ROLE_FROM_SSO', 'Segons els grups SSO'),
       ('ca', 'VAULT_SSO_GROUPS', 'Afegeix per grup SSO'),
       ('ca', 'VAULT_SSO_GROUPS_DESC', 'Els membres dels grups SSO d''aquesta llista s''uneixen automàticament a la biblioteca en iniciar sessió amb el rol assignat (el més alt si coincideixen amb diversos) i s''eliminen quan deixen aquests grups. Un membre que encara té llibres en préstec passa a ser Restringit. Els membres afegits manualment mai s''eliminen. Sense grups, l''accés continua sent manual.'),
       ('ca', 'VAULT_SSO_GROUP_NAME', 'Grup SSO'),
       ('ca', 'VAULT_SSO_GROUP_ADD', 'Afegeix grup'),
       ('ca', 'VAULT_MANAGED_BY_SSO', 'Gestionat per SSO'),
       ('ca', 'VAULT_LEAVE', 'Abandona'),
       ('ca', 'VAULT_LEAVE_DESC', 'Segur que vols abandonar aquesta biblioteca? Perdràs l''accés als seus llibres i dades tret que et tornin a convidar.'),
       ('ca', 'VAULT_REMOVE_MEMBER', 'Elimina el membre'),
       ('ca', 'VAULT_REMOVE_MEMBER_DESC', 'Segur que vols eliminar {name} d''aquesta biblioteca?'),
       ('ca', 'DELETE_VAULT', 'Elimina la biblioteca'),
       ('ca', 'DELETE_VAULT_DESC', 'Segur que vols eliminar aquesta biblioteca? Aquesta acció no es pot desfer. Si encara té llibres, clients o altre contingut, se''t demanarà que el moguis a una altra biblioteca abans.'),
       ('ca', 'VAULT_JOIN_REQUEST', 'Sol·licita unir-t''hi'),
       ('ca', 'VAULT_JOIN_REQUESTED', 'Sol·licitud enviada. Un membre amb permís per gestionar membres l''ha d''aprovar abans que puguis accedir a aquesta biblioteca.'),
       ('ca', 'VAULT_JOIN_INVALID', 'Aquest enllaç d''invitació no és vàlid o ha caducat.'),
       ('ca', 'SNACKBAR_VAULT_CREATED', 'Biblioteca creada correctament'),
       ('ca', 'SNACKBAR_VAULT_UPDATED', 'Biblioteca actualitzada correctament'),
       ('ca', 'SNACKBAR_VAULT_DELETED', 'Biblioteca eliminada correctament'),
       ('ca', 'SNACKBAR_VAULT_SWITCHED', 'Biblioteca activa canviada'),
       ('ca', 'SNACKBAR_VAULT_LEFT', 'Has abandonat la biblioteca'),
       ('ca', 'SNACKBAR_MEMBER_UPDATED', 'Membre actualitzat correctament'),
       ('ca', 'SNACKBAR_MEMBER_REMOVED', 'Membre eliminat correctament'),
       ('ca', 'SNACKBAR_INVITE_LINK_COPIED', 'Enllaç d''invitació copiat al porta-retalls'),

       ('es', 'REMOVE', 'Quitar'),
       ('es', 'VAULTS', 'Bibliotecas'),
       ('es', 'VAULTS_DESC', 'Una biblioteca se puede compartir con otras personas. Cambia entre las bibliotecas a las que perteneces, invita a otras personas y gestiona los roles de los miembros.'),
       ('es', 'VAULTS_EMPTY', 'Todavía no perteneces a ninguna biblioteca'),
       ('es', 'VAULT_ACTIVE', 'Activa'),
       ('es', 'VAULT_SWITCH', 'Cambiar'),
       ('es', 'VAULT_MANAGE', 'Gestionar'),
       ('es', 'ADD_VAULT', 'Nueva biblioteca'),
       ('es', 'VAULT_SETTINGS', 'Configuración'),
       ('es', 'VAULT_INVITE', 'Enlace de invitación'),
       ('es', 'VAULT_INVITE_DESC', 'Cualquiera con este enlace puede solicitar unirse a esta biblioteca. Tendrás que aprobarlo antes de que pueda ver o añadir nada.'),
       ('es', 'VAULT_MEMBERS', 'Miembros'),
       ('es', 'VAULT_YOU', 'Tú'),
       ('es', 'VAULT_STATUS_PENDING', 'Pendiente'),
       ('es', 'VAULT_STATUS_REJECTED', 'Rechazado'),
       ('es', 'VAULT_ROLE_FROM_SSO', 'Según los grupos SSO'),
       ('es', 'VAULT_SSO_GROUPS', 'Añadir por grupo SSO'),
       ('es', 'VAULT_SSO_GROUPS_DESC', 'Los miembros de los grupos SSO de esta lista se unen automáticamente a la biblioteca al iniciar sesión con el rol asignado (el más alto si coinciden con varios) y se eliminan al dejar esos grupos. Un miembro que aún tiene libros prestados pasa a ser Restringido. Los miembros añadidos a mano nunca se eliminan. Sin grupos, el acceso sigue siendo manual.'),
       ('es', 'VAULT_SSO_GROUP_NAME', 'Grupo SSO'),
       ('es', 'VAULT_SSO_GROUP_ADD', 'Añadir grupo'),
       ('es', 'VAULT_MANAGED_BY_SSO', 'Gestionado por SSO'),
       ('es', 'VAULT_LEAVE', 'Abandonar'),
       ('es', 'VAULT_LEAVE_DESC', '¿Seguro que quieres abandonar esta biblioteca? Perderás el acceso a sus libros y datos a menos que vuelvan a invitarte.'),
       ('es', 'VAULT_REMOVE_MEMBER', 'Quitar miembro'),
       ('es', 'VAULT_REMOVE_MEMBER_DESC', '¿Seguro que quieres quitar a {name} de esta biblioteca?'),
       ('es', 'DELETE_VAULT', 'Eliminar biblioteca'),
       ('es', 'DELETE_VAULT_DESC', '¿Seguro que quieres eliminar esta biblioteca? Esta acción no se puede deshacer. Si todavía tiene libros, clientes u otro contenido, se te pedirá que lo muevas a otra biblioteca antes.'),
       ('es', 'VAULT_JOIN_REQUEST', 'Solicitar unirme'),
       ('es', 'VAULT_JOIN_REQUESTED', 'Solicitud enviada. Un miembro con permiso para gestionar miembros debe aprobarla antes de que puedas acceder a esta biblioteca.'),
       ('es', 'VAULT_JOIN_INVALID', 'Este enlace de invitación no es válido o ha caducado.'),
       ('es', 'SNACKBAR_VAULT_CREATED', 'Biblioteca creada correctamente'),
       ('es', 'SNACKBAR_VAULT_UPDATED', 'Biblioteca actualizada correctamente'),
       ('es', 'SNACKBAR_VAULT_DELETED', 'Biblioteca eliminada correctamente'),
       ('es', 'SNACKBAR_VAULT_SWITCHED', 'Biblioteca activa cambiada'),
       ('es', 'SNACKBAR_VAULT_LEFT', 'Has abandonado la biblioteca'),
       ('es', 'SNACKBAR_MEMBER_UPDATED', 'Miembro actualizado correctamente'),
       ('es', 'SNACKBAR_MEMBER_REMOVED', 'Miembro eliminado correctamente'),
       ('es', 'SNACKBAR_INVITE_LINK_COPIED', 'Enlace de invitación copiado al portapapeles'),

       ('it', 'REMOVE', 'Rimuovi'),
       ('it', 'VAULTS', 'Biblioteche'),
       ('it', 'VAULTS_DESC', 'Una biblioteca può essere condivisa con altre persone. Passa da una biblioteca all''altra tra quelle a cui appartieni, invita altre persone nella tua e gestisci i ruoli dei membri.'),
       ('it', 'VAULTS_EMPTY', 'Non appartieni ancora a nessuna biblioteca'),
       ('it', 'VAULT_ACTIVE', 'Attiva'),
       ('it', 'VAULT_SWITCH', 'Passa a questa'),
       ('it', 'VAULT_MANAGE', 'Gestisci'),
       ('it', 'ADD_VAULT', 'Nuova biblioteca'),
       ('it', 'VAULT_SETTINGS', 'Impostazioni'),
       ('it', 'VAULT_INVITE', 'Link di invito'),
       ('it', 'VAULT_INVITE_DESC', 'Chiunque abbia questo link può richiedere di unirsi a questa biblioteca. Dovrai approvarlo prima che possa vedere o aggiungere qualcosa.'),
       ('it', 'VAULT_MEMBERS', 'Membri'),
       ('it', 'VAULT_YOU', 'Tu'),
       ('it', 'VAULT_STATUS_PENDING', 'In attesa'),
       ('it', 'VAULT_STATUS_REJECTED', 'Rifiutato'),
       ('it', 'VAULT_ROLE_FROM_SSO', 'In base ai gruppi SSO'),
       ('it', 'VAULT_SSO_GROUPS', 'Aggiungi per gruppo SSO'),
       ('it', 'VAULT_SSO_GROUPS_DESC', 'I membri dei gruppi SSO elencati entrano automaticamente in questa biblioteca all''accesso con il ruolo associato (il più alto se corrispondono a più gruppi) e vengono rimossi quando lasciano quei gruppi. Un membro con libri ancora in prestito diventa Limitato. I membri aggiunti a mano non vengono mai rimossi. Senza gruppi, l''accesso resta manuale.'),
       ('it', 'VAULT_SSO_GROUP_NAME', 'Gruppo SSO'),
       ('it', 'VAULT_SSO_GROUP_ADD', 'Aggiungi gruppo'),
       ('it', 'VAULT_MANAGED_BY_SSO', 'Gestito da SSO'),
       ('it', 'VAULT_LEAVE', 'Abbandona'),
       ('it', 'VAULT_LEAVE_DESC', 'Sei sicuro di voler abbandonare questa biblioteca? Perderai l''accesso ai suoi libri e dati a meno che tu non venga invitato di nuovo.'),
       ('it', 'VAULT_REMOVE_MEMBER', 'Rimuovi membro'),
       ('it', 'VAULT_REMOVE_MEMBER_DESC', 'Sei sicuro di voler rimuovere {name} da questa biblioteca?'),
       ('it', 'DELETE_VAULT', 'Elimina biblioteca'),
       ('it', 'DELETE_VAULT_DESC', 'Sei sicuro di voler eliminare questa biblioteca? Questa azione non può essere annullata. Se contiene ancora libri, clienti o altri contenuti, ti verrà chiesto di spostarli prima in un''altra biblioteca.'),
       ('it', 'VAULT_JOIN_REQUEST', 'Richiedi di unirti'),
       ('it', 'VAULT_JOIN_REQUESTED', 'Richiesta inviata. Un membro con il permesso di gestire i membri deve approvarla prima che tu possa accedere a questa biblioteca.'),
       ('it', 'VAULT_JOIN_INVALID', 'Questo link di invito non è valido o è scaduto.'),
       ('it', 'SNACKBAR_VAULT_CREATED', 'Biblioteca creata correttamente'),
       ('it', 'SNACKBAR_VAULT_UPDATED', 'Biblioteca aggiornata correttamente'),
       ('it', 'SNACKBAR_VAULT_DELETED', 'Biblioteca eliminata correttamente'),
       ('it', 'SNACKBAR_VAULT_SWITCHED', 'Biblioteca attiva cambiata'),
       ('it', 'SNACKBAR_VAULT_LEFT', 'Hai abbandonato la biblioteca'),
       ('it', 'SNACKBAR_MEMBER_UPDATED', 'Membro aggiornato correttamente'),
       ('it', 'SNACKBAR_MEMBER_REMOVED', 'Membro rimosso correttamente'),
       ('it', 'SNACKBAR_INVITE_LINK_COPIED', 'Link di invito copiato negli appunti');

-- Book attribution (issue #7 follow-up): who added a book to the vault - see BookView.vue.
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'BOOK_ADDED_BY', 'Added by'),
       ('ca', 'BOOK_ADDED_BY', 'Afegit per'),
       ('es', 'BOOK_ADDED_BY', 'Añadido por'),
       ('it', 'BOOK_ADDED_BY', 'Aggiunto da');

-- ============================================================
-- 7. UI LABELS: vault deletion with content transfer - see VaultMembersDialog.vue
-- ============================================================

INSERT INTO app_labels (language, code, text)
VALUES ('en', 'VAULT_DELETE_ONLY_VAULT', 'This is the only vault you belong to - you can''t delete it'),
       ('en', 'VAULT_TRANSFER_TITLE', 'Move its content first'),
       ('en', 'VAULT_TRANSFER_DESC', 'This vault still has books, customers or other content. Choose another vault to move everything into before deleting it.'),
       ('en', 'VAULT_TRANSFER_TARGET', 'Move into'),
       ('en', 'VAULT_TRANSFER_CONFIRM', 'Move & delete'),
       ('ca', 'VAULT_DELETE_ONLY_VAULT', 'Aquesta és l''única biblioteca a la qual pertanys - no la pots eliminar'),
       ('ca', 'VAULT_TRANSFER_TITLE', 'Mou el contingut primer'),
       ('ca', 'VAULT_TRANSFER_DESC', 'Aquesta biblioteca encara té llibres, clients o altre contingut. Tria una altra biblioteca on moure-ho tot abans d''eliminar-la.'),
       ('ca', 'VAULT_TRANSFER_TARGET', 'Moure a'),
       ('ca', 'VAULT_TRANSFER_CONFIRM', 'Moure i eliminar'),
       ('es', 'VAULT_DELETE_ONLY_VAULT', 'Esta es la única biblioteca a la que perteneces - no puedes eliminarla'),
       ('es', 'VAULT_TRANSFER_TITLE', 'Mueve el contenido primero'),
       ('es', 'VAULT_TRANSFER_DESC', 'Esta biblioteca todavía tiene libros, clientes u otro contenido. Elige otra biblioteca donde moverlo todo antes de eliminarla.'),
       ('es', 'VAULT_TRANSFER_TARGET', 'Mover a'),
       ('es', 'VAULT_TRANSFER_CONFIRM', 'Mover y eliminar'),
       ('it', 'VAULT_DELETE_ONLY_VAULT', 'Questa è l''unica biblioteca a cui appartieni - non puoi eliminarla'),
       ('it', 'VAULT_TRANSFER_TITLE', 'Sposta prima il contenuto'),
       ('it', 'VAULT_TRANSFER_DESC', 'Questa biblioteca contiene ancora libri, clienti o altri contenuti. Scegli un''altra biblioteca in cui spostare tutto prima di eliminarla.'),
       ('it', 'VAULT_TRANSFER_TARGET', 'Sposta in'),
       ('it', 'VAULT_TRANSFER_CONFIRM', 'Sposta ed elimina');

-- vault: a shared collection of books multiple users can belong to (issue #7).
CREATE TABLE vault
(
    id               SERIAL PRIMARY KEY,
    name             VARCHAR(65) NOT NULL,
    description      VARCHAR(255),
    invitation_uuid  UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    -- Whether the vault uses loans: the Loans and Customers pages, the
    -- "booked" stock status and the borrower role. Off by default.
    loans_enabled    BOOLEAN NOT NULL DEFAULT FALSE,
    date_created     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Role lookup table for vault membership. `rank` (not `code`) is what
-- "most permissive wins" logic should compare on, since code values don't
-- sort in permission order.
CREATE TABLE vault_roles
(
    code                SMALLINT PRIMARY KEY,
    name                VARCHAR(30) NOT NULL UNIQUE,
    rank                SMALLINT NOT NULL UNIQUE,
    can_borrow          BOOLEAN NOT NULL DEFAULT FALSE,
    can_edit_catalog    BOOLEAN NOT NULL DEFAULT FALSE,
    can_manage_members  BOOLEAN NOT NULL DEFAULT FALSE,
    can_manage_settings BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO vault_roles (code, name, rank, can_borrow, can_edit_catalog, can_manage_members, can_manage_settings)
VALUES
    (3, 'readonly', 0, FALSE, FALSE, FALSE, FALSE),
    (2, 'borrower', 1, TRUE,  FALSE, FALSE, FALSE),
    (4, 'restricted', -1, FALSE, FALSE, FALSE, FALSE),
    (0, 'normal',   2, TRUE,  TRUE,  FALSE, FALSE),
    (1, 'admin',    3, TRUE,  TRUE,  TRUE,  TRUE);

-- Users table
CREATE TABLE users
(
    id              SERIAL PRIMARY KEY,
    code            VARCHAR(50) UNIQUE  NOT NULL,
    name            VARCHAR(100)        NOT NULL,
    -- TEXT, not a fixed VARCHAR: bcrypt hashes are exactly 60 chars today,
    -- but a future hashing algorithm (e.g. argon2id) may need more room.
    password        TEXT                NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    last_login_date TIMESTAMP,
    created_date    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    image           BYTEA,
    language        CHAR(2)   DEFAULT 'en',
    region          CHAR(2)   DEFAULT 'US',
    disabled        BOOLEAN  DEFAULT TRUE,
    is_public_institution BOOLEAN NOT NULL DEFAULT FALSE,
    -- Bumped on password change (and available for a future "log out other
    -- sessions" action). requireAuth rejects any JWT whose token_version
    -- claim doesn't match this, which is what lets a stateless JWT session
    -- be revoked before it naturally expires.
    token_version   INT NOT NULL DEFAULT 0,
    -- TOTP (RFC 6238) two-factor auth. totp_secret is written by
    -- POST /user/2fa/setup before the user has confirmed a code, so its
    -- presence alone doesn't mean 2FA is active - only totp_enabled does
    -- (see UserRoute.ts). Login only asks for a code when totp_enabled is
    -- TRUE (see AuthRoute.ts).
    totp_secret     TEXT,
    totp_enabled    BOOLEAN NOT NULL DEFAULT FALSE,
    -- UI theme preference ("beige": warm/light "Reading Room", "library":
    -- dark/blue "Open Shelf"). Set from the Settings page, applied on login
    -- (see PATCH /user/theme in UserRoute.ts and plugins/theme.ts client-side).
    theme           VARCHAR(10) NOT NULL DEFAULT 'beige' CHECK (theme IN ('beige', 'library')),
    -- Whether the left nav collapses to icon-only "rail" mode (expanding on
    -- hover) instead of staying fully expanded. Off by default. Set from
    -- the Settings page (see PATCH /user/sidebar-rail in UserRoute.ts and
    -- AppMenu.vue client-side).
    sidebar_rail    BOOLEAN NOT NULL DEFAULT FALSE,
    -- Optional OIDC link (issuer URL + subject from the IdP). Password-only
    -- accounts leave these NULL. UNIQUE allows several NULLs, so existing
    -- local accounts are unaffected. See server/src/utils/OidcUsers.ts.
    oidc_issuer     TEXT,
    oidc_sub        TEXT,
    -- Which vault to load on login (issue #7); NULL until the user belongs
    -- to at least one vault.
    last_used_vault_id INT REFERENCES vault (id),
    UNIQUE (oidc_issuer, oidc_sub),
    -- Per-account brute-force protection (security audit #5) - see
    -- AuthService.ts. failed_login_count/lockout_until track wrong
    -- passwords on POST /login; totp_failed_count/totp_lockout_until track
    -- wrong codes on POST /login/2fa during one pending login, separately,
    -- so a correct password doesn't reset an in-progress 2FA lockout.
    failed_login_count SMALLINT NOT NULL DEFAULT 0,
    lockout_until TIMESTAMP,
    totp_failed_count SMALLINT NOT NULL DEFAULT 0,
    totp_lockout_until TIMESTAMP,
    -- Absolute TOTP time-step of the last code accepted at login, so the
    -- exact same 6-digit code can't be replayed a second time inside its
    -- ~30s validity window. See TwoFactorAuth.ts.
    totp_last_used_step BIGINT,
    -- SHA-256 hex of the user's OPDS feed token (see OpdsRoute.ts). The raw
    -- token is shown once on creation and never stored; NULL = no feed.
    opds_token_hash CHAR(64) UNIQUE,
    FOREIGN KEY (language) REFERENCES app_languages (code) ON DELETE SET NULL
);

-- vault_users: membership + role for each vault, with an invite/accept flow
-- (status). A vault's creator is inserted as an accepted admin (see
-- assets/db/upgrade/1.3.0.sql's backfill) and the trigger below keeps every
-- vault at >= 1 admin from then on.
CREATE TABLE vault_users
(
    vault_id     INT NOT NULL REFERENCES vault (id) ON DELETE CASCADE,
    user_id      INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role         SMALLINT NOT NULL DEFAULT 0 REFERENCES vault_roles (code),
    status       SMALLINT NOT NULL DEFAULT 0, -- 0 pending, 1 accepted, 2 rejected
    role_source  SMALLINT NOT NULL DEFAULT 0, -- 0 manual, 1 sso (added by the vault's SSO group mapping; removed or restricted at login when the groups no longer match)
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (vault_id, user_id)
);

-- Per-vault SSO group -> role mapping (issue #29). At SSO login a user joins
-- every vault where one of their IdP groups is listed here, with the highest
-- matching role. A vault with no rows here stays fully manual.
CREATE TABLE vault_sso_groups
(
    vault_id   INT          NOT NULL REFERENCES vault (id) ON DELETE CASCADE,
    group_name VARCHAR(200) NOT NULL,
    role       SMALLINT     NOT NULL REFERENCES vault_roles (code),
    PRIMARY KEY (vault_id, group_name)
);

-- Enforces "a vault must keep at least one admin" at the DB level;
-- app-level UI should also block the action before it ever hits the DB, for
-- a better error message.
CREATE OR REPLACE FUNCTION enforce_vault_has_admin()
RETURNS TRIGGER AS $$
DECLARE
  remaining_admins INT;
  affected_vault INT := COALESCE(OLD.vault_id, NEW.vault_id);
BEGIN
  IF (TG_OP = 'DELETE' AND OLD.role = 1) OR
     (TG_OP = 'UPDATE' AND OLD.role = 1 AND NEW.role != 1) THEN
    SELECT count(*) INTO remaining_admins
    FROM vault_users
    WHERE vault_id = affected_vault AND role = 1 AND user_id != OLD.user_id;
    IF remaining_admins = 0 THEN
      RAISE EXCEPTION 'Vault % must keep at least one admin', affected_vault;
    END IF;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_vault_min_one_admin
    BEFORE UPDATE OR DELETE ON vault_users
    FOR EACH ROW
EXECUTE FUNCTION enforce_vault_has_admin();

-- Tracks the public-institution security-measures notice shown after login
-- (see SecurityNoticeDialog.vue / GET /app/policy / POST /user/security-notice/accept).
-- One row per user: sent_date is set the first time the notice is served to
-- them, accepted_date once they acknowledge it. Only meaningful for accounts
-- with users.is_public_institution = TRUE, but not restricted to them at the
-- schema level in case that flag is set after the fact.
CREATE TABLE user_security_notice_acknowledgements
(
    id            SERIAL PRIMARY KEY,
    user_id       INT       NOT NULL UNIQUE,
    sent_date     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    accepted_date TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Tracks acceptance of the Terms of Service, required from every account
-- (see TermsOfServiceDialog.vue / GET /app/policy / POST
-- /user/terms-of-service/accept) - unlike user_security_notice_acknowledgements
-- above, this isn't gated by users.is_public_institution. One row per user:
-- sent_date is set the first time the dialog is served to them, accepted_date
-- once they accept. Doesn't version the document text - re-accepting after a
-- material Terms change, if ever needed, would need a versioned redesign.
CREATE TABLE user_terms_of_service_acknowledgements
(
    id            SERIAL PRIMARY KEY,
    user_id       INT       NOT NULL UNIQUE,
    sent_date     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    accepted_date TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- One-time recovery codes for accounts with two-factor auth enabled (see
-- users.totp_enabled). Each code is hashed the same way as a password
-- (see UserRoute.ts / AuthRoute.ts) and can be redeemed once - used_date is
-- set the moment it's consumed as a login fallback, and a redeemed row is
-- kept (not deleted) so it can never be reused.
CREATE TABLE user_backup_codes
(
    id           SERIAL PRIMARY KEY,
    user_id      INT       NOT NULL,
    code_hash    TEXT      NOT NULL,
    created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    used_date    TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- One row per issued login session, so Settings > Security can list a
-- user's actual active sessions (device/IP/last-seen) and let them revoke
-- one individually. session_key is an opaque random value embedded in the
-- session JWT's `sid` claim (see AppService.createSessionToken) - never the
-- JWT itself - and looked up on every authenticated request (AuthMiddleware.ts).
-- Timestamps here are TIMESTAMPTZ (not the bare TIMESTAMP used elsewhere in
-- this schema) deliberately: these two are the first tables whose dates get
-- compared server-side (e.g. GET /user/sessions' "seen within SESSION_TIME"
-- filter) and shown to the client as absolute instants, and node-postgres
-- reads a bare TIMESTAMP by assuming it's in the Node process's local
-- timezone rather than the DB session's - silently shifting it whenever the
-- two differ. TIMESTAMPTZ is unambiguous.
CREATE TABLE user_sessions
(
    id             SERIAL PRIMARY KEY,
    user_id        INT  NOT NULL,
    session_key    TEXT NOT NULL UNIQUE,
    user_agent     TEXT,
    ip_address     VARCHAR(45),
    created_date   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_seen_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- Set on explicit logout, "log out this device" in Settings, or a
    -- password change revoking every other session. NULL = still active
    -- (also subject to the owning user's token_version and the JWT's own
    -- expiry - see requireAuth).
    revoked_date   TIMESTAMPTZ,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX idx_user_sessions_user ON user_sessions (user_id);

-- Persistent security/audit log. Powers both a per-user "recent logins"
-- list (Settings > Security) and, later, an admin/audit view - kept
-- generic (entity_type/entity_id/metadata) so future data-change logging
-- (books, loans, ...) can reuse this same table instead of growing a new
-- one per feature. Only auth events (login/login_failed/logout/
-- password_changed) are written today - see utils/ActivityLog.ts.
CREATE TABLE activity_log
(
    id           BIGSERIAL PRIMARY KEY,
    -- Nullable: a failed login with an unrecognized username has no user to
    -- attribute it to (the attempted username is kept in metadata instead).
    actor_id     INT,
    action       VARCHAR(50) NOT NULL,
    entity_type  VARCHAR(50),
    entity_id    INT,
    metadata     JSONB,
    created_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE SET NULL
);
CREATE INDEX idx_activity_log_actor_created ON activity_log (actor_id, created_date DESC);


-- groups
CREATE TABLE customer_groups
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT NOT NULL REFERENCES vault (id),
    name         VARCHAR(100) NOT NULL,
    description  TEXT,
    user_created INT,

    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,

    CONSTRAINT unique_vault_customer_group UNIQUE (vault_id, name)
);

-- customers table
CREATE TABLE customers
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT NOT NULL REFERENCES vault (id),
    name         VARCHAR(100) NOT NULL,
    group_id     INT,
    user_created INT,
    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,
    FOREIGN KEY (group_id) REFERENCES customer_groups (id) ON DELETE SET NULL
);

-- Locations table
CREATE TABLE locations
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT NOT NULL REFERENCES vault (id),
    name         VARCHAR(100) NOT NULL,
    description  TEXT,
    "default"    BOOLEAN      NOT NULL DEFAULT FALSE,
    user_created INT,
    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL
);

-- Only one location can be the default per vault.
CREATE UNIQUE INDEX locations_one_default_per_vault ON locations (vault_id) WHERE "default";

-- Categories table
CREATE TABLE categories
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT NOT NULL REFERENCES vault (id),
    name         VARCHAR(100) NOT NULL,
    user_created INT,
    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT unique_vault_category UNIQUE (vault_id, name)
);

-- Languages table
CREATE TABLE languages
(
    code CHAR(2) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO languages (code, name)
VALUES ('ar', 'Arabic'),
       ('bn', 'Bengali'),
       ('ca', 'Catalan'),
       ('de', 'German'),
       ('en', 'English'),
       ('es', 'Spanish'),
       ('fr', 'French'),
       ('hi', 'Hindi'),
       ('id', 'Indonesian'),
       ('it', 'Italian'),
       ('ja', 'Japanese'),
       ('ko', 'Korean'),
       ('mr', 'Marathi'),
       ('pt', 'Portuguese'),
       ('ru', 'Russian'),
       ('sw', 'Swahili'),
       ('ta', 'Tamil'),
       ('te', 'Telugu'),
       ('tr', 'Turkish'),
       ('ur', 'Urdu'),
       ('vi', 'Vietnamese'),
       ('zh', 'Chinese');

CREATE TABLE formats
(
    id   SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO formats (name)
VALUES ('Hardcover'),
       ('Paperback'),
       ('Mass Market Paperback'),
       ('Leatherbound'),
       ('Graphic Novel'),
       ('Large Print'),
       ('Library Binding'),
       ('Board Book'),
       ('Electronic');

-- Books table
CREATE TABLE books
(
    id             SERIAL PRIMARY KEY,
    vault_id       INT NOT NULL REFERENCES vault (id),
    name           VARCHAR(255) NOT NULL,
    description    TEXT,
    image_url      TEXT,
    isbn           VARCHAR(20),
    format_id      INT,
    publisher      VARCHAR(100),
    published_date DATE,
    language_code  CHAR(2),
    pages          INT,
    date_updated   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_created   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_created   INT,
    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,
    FOREIGN KEY (language_code) REFERENCES languages (code) ON DELETE SET NULL,
    FOREIGN KEY (format_id) REFERENCES formats (id) ON DELETE SET NULL,
    CONSTRAINT books_isbn_vault_unique UNIQUE (isbn, vault_id)
);

-- Categories assigned to a book (a book can have any number of them).
CREATE TABLE book_categories
(
    book_id     INT NOT NULL REFERENCES books (id) ON DELETE CASCADE,
    category_id INT NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, category_id)
);

CREATE INDEX book_categories_category_id_idx ON book_categories (category_id);

-- Each vault member's personal reading progress for a book, independent of
-- any physical stock's status: 0 = want to read, 1 = currently reading,
-- 2 = read. No row = untracked. Per user, so members of a shared vault each
-- keep their own shelves.
CREATE TABLE book_reading_status
(
    book_id INT      NOT NULL REFERENCES books (id) ON DELETE CASCADE,
    user_id INT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    status  SMALLINT NOT NULL CHECK (status IN (0, 1, 2)),
    PRIMARY KEY (book_id, user_id)
);

CREATE TABLE book_stocks
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT                                     NOT NULL REFERENCES vault (id),
    book_id      INT                                     NOT NULL,
    user_created INT,
    -- code (printed barcode) stays globally UNIQUE, not vault-scoped: it's a
    -- physical label, so two vaults printing the same code is a real clash.
    code         CHAR(10) UNIQUE                         NOT NULL,
    -- 0: available, 1: not available, 2: booked, 3: damaged
    status       SMALLINT CHECK (status IN (0, 1, 2, 3)) NOT NULL DEFAULT 0,
    location_id  INT,

    -- when the book is status 2: booked, exactly one of customer_id (a
    -- customer) or member_user_id (a vault member with borrow permission)
    -- must be informed
    customer_id  INT,
    member_user_id INT,

    -- When this copy was last loaned out (status set to 2); cleared on
    -- return. Powers the Loans view's date filter - best-effort only, not
    -- enforced in lockstep with status/customer_id by a CHECK constraint.
    loaned_at    TIMESTAMP,

    -- Constraint: if status is 2, exactly one of customer_id/member_user_id
    -- must be NOT NULL; otherwise both must be NULL
    CHECK (
        (status = 2 AND (customer_id IS NOT NULL) <> (member_user_id IS NOT NULL)) OR
        (status != 2 AND customer_id IS NULL AND member_user_id IS NULL)
        ),

    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,
    FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations (id),
    FOREIGN KEY (customer_id) REFERENCES customers (id),
    FOREIGN KEY (member_user_id) REFERENCES users (id)
);

-- Persistent log of every loan and its return, independent of book_stocks
-- (which only tracks the *current* loan - customer_id/member_user_id/loaned_at
-- are wiped on return). Powers the Loans view's Excel report. The borrower
-- is referenced, not snapshotted: names are read through customer_id /
-- member_user_id / group_id, so a rename shows everywhere. Deleting the
-- customer or user deletes their loan history (ON DELETE CASCADE).
-- A loan is to exactly one of a customer or a vault member; a member has no
-- group, so group_id must be NULL for member loans.
CREATE TABLE loan_history
(
    id             SERIAL PRIMARY KEY,
    vault_id       INT          NOT NULL REFERENCES vault (id),
    user_created   INT,
    book_id        INT,
    book_name      VARCHAR(255) NOT NULL,
    stock_id       INT,
    stock_code     CHAR(10)     NOT NULL,
    customer_id    INT,
    member_user_id INT,
    group_id       INT,
    loaned_at      TIMESTAMP    NOT NULL,
    returned_at    TIMESTAMP,

    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,
    FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE SET NULL,
    FOREIGN KEY (stock_id) REFERENCES book_stocks (id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
    FOREIGN KEY (member_user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES customer_groups (id) ON DELETE SET NULL,
    CHECK (
        (customer_id IS NOT NULL AND member_user_id IS NULL) OR
        (customer_id IS NULL AND member_user_id IS NOT NULL AND group_id IS NULL)
        )
);

-- Reports/queries scope by vault, not by the individual who created the loan.
CREATE INDEX idx_loan_history_vault_loaned_at ON loan_history (vault_id, loaned_at DESC);

-- Optional backup of a book's actual ebook file(s), in case the user only
-- keeps the file itself on an e-reader. A book can have up to one file per
-- type (UNIQUE book_id+file_type) - epub, pdf and mobi (also used for the
-- .azw3 Kindle format, which shares the same MOBI/KF8 container) - so
-- uploading a new file of a given type replaces the previous one of that
-- same type without touching the others.
CREATE TABLE book_files
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT                                                    NOT NULL REFERENCES vault (id),
    book_id      INT                                                    NOT NULL,
    user_created INT,
    file_type    VARCHAR(4) CHECK (file_type IN ('epub', 'pdf', 'mobi')) NOT NULL,
    file_name    VARCHAR(255)                                           NOT NULL,
    file_size    INT                                                    NOT NULL,
    file_data    BYTEA                                                  NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (book_id, file_type),
    FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE authors
(
    id           SERIAL PRIMARY KEY,
    vault_id     INT NOT NULL REFERENCES vault (id),
    name         VARCHAR(100) NOT NULL,
    user_created INT,
    FOREIGN KEY (user_created) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT unique_vault_author UNIQUE (vault_id, name)
);

-- Pure join table: no user_created, since authorship isn't "created by"
-- anyone in particular - it's derived from the book it's attached to.
CREATE TABLE book_authors
(
    book_id   INT NOT NULL,
    author_id INT NOT NULL,
    vault_id  INT NOT NULL REFERENCES vault (id),
    PRIMARY KEY (book_id, author_id),
    FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE CASCADE
);

-- triggers
CREATE
OR REPLACE FUNCTION enforce_customer_id_null()
RETURNS TRIGGER AS $$
BEGIN
  -- Si el nuevo status NO es 2, seteamos customer_id a NULL
  IF
NEW.status != 2 THEN
    NEW.customer_id := NULL;
END IF;

RETURN NEW;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trg_customer_id_null
    BEFORE UPDATE
    ON book_stocks
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION enforce_customer_id_null();

-- ============================================================
-- French and German UI support (v1.3.2, see assets/db/upgrade/1.3.2.sql)
-- ============================================================

INSERT INTO app_labels (language, code, text)
VALUES ('fr', 'ADD_BOOK', 'Ajouter un livre'),
       ('fr', 'ADD_BOOK_MANUALLY', 'Ajouter un livre manuellement'),
       ('fr', 'STOCK_CODE', 'Code de stock'),
       ('fr', 'CODE', 'Code'),
       ('fr', 'STOCKS', 'Stocks'),
       ('fr', 'CLOSE', 'Fermer'),
       ('fr', 'DELETE', 'Supprimer'),
       ('fr', 'CANCEL', 'Annuler'),
       ('fr', 'SAVE', 'Enregistrer'),
       ('fr', 'EDIT', 'Modifier'),
       ('fr', 'GENERATE_REPORT', 'Générer un rapport'),
       ('fr', 'LOAN_REPORT_TITLE', 'Rapport de prêts'),
       ('fr', 'CUSTOMER', 'Client'),
       ('fr', 'ALL_CUSTOMERS', 'Tous les clients'),
       ('fr', 'RETURNED_ON', 'Rendu le'),
       ('fr', 'STILL_ON_LOAN', 'Encore emprunté'),
       ('fr', 'NO_LOANS_FOUND', 'Aucun prêt trouvé pour les filtres sélectionnés'),
       ('fr', 'ADD', 'Ajouter'),
       ('fr', 'UPDATE', 'Mettre à jour'),
       ('fr', 'ACTIONS', 'Actions'),
       ('fr', 'ADD_AND_PRINT', 'Ajouter et imprimer'),
       ('fr', 'PRINT_QUEUE', 'File d''impression'),
       ('fr', 'TOTAL_LABELS_TO_PRINT', 'Total d''étiquettes à imprimer :'),
       ('fr', 'CLEAR_QUEUE', 'Vider la file'),
       ('fr', 'PRINT', 'Imprimer'),
       ('fr', 'SNACKBAR_PRINT_LABEL_ALREADY_ADDED', 'Étiquette déjà ajoutée à la file'),
       ('fr', 'SNACKBAR_PRINT_LABEL_ADDED', 'Étiquette ajoutée à la file'),
       ('fr', 'SEARCH_BOOKS', 'Rechercher des livres'),
       ('fr', 'DASHBOARD', 'Tableau de bord'),
       ('fr', 'LIBRARY', 'Bibliothèque'),
       ('fr', 'IMAGE', 'Image'),
       ('fr', 'LOCATIONS', 'Emplacements'),
       ('fr', 'LOCATION', 'Emplacement'),
       ('fr', 'NO_LOCATION', '[Aucun emplacement]'),
       ('fr', 'CATEGORIES', 'Catégories'),
       ('fr', 'CATEGORY', 'Catégorie'),
       ('fr', 'CUSTOMERS', 'Clients'),
       ('fr', 'AUTHORS', 'Auteurs'),
       ('fr', 'SETTINGS', 'Paramètres'),
       ('fr', 'LOG_OUT', 'Se déconnecter'),
       ('fr', 'HELP', 'Aide'),
       ('fr', 'SCAN_BARCODE', 'Scanner un code-barres'),
       ('fr', 'BARCODE_SCANNER_INSECURE_CONNECTION', 'L''accès à la caméra nécessite une connexion sécurisée (HTTPS). Demande à ton administrateur d''activer le HTTPS pour ce site.'),
       ('fr', 'BARCODE_SCANNER_CAMERA_ERROR', 'Impossible d''accéder à la caméra. Vérifie que l''autorisation d''accès à la caméra est activée pour ce site et réessaie.'),
       ('fr', 'ERROR_OCCURRED', 'Une erreur s''est produite'),
       ('fr', 'SNACKBAR_NEW_AUTHOR_ADDED', 'Nouvel auteur ajouté :'),
       ('fr', 'SNACKBAR_AUTHOR_DELETED', 'L''auteur a bien été supprimé'),
       ('fr', 'BOOK', 'Livre'),
       ('fr', 'SNACKBAR_NEW_CATEGORY_ADDED', 'La catégorie a bien été ajoutée'),
       ('fr', 'SNACKBAR_DELETED_CATEGORY', 'La catégorie a bien été supprimée'),
       ('fr', 'SNACKBAR_NEW_CUSTOMER_ADDED', 'Le client a bien été ajouté'),
       ('fr', 'SNACKBAR_DELETED_CUSTOMER', 'Le client a bien été supprimé'),
       ('fr', 'SNACKBAR_NEW_LOCATION_ADDED', 'L''emplacement a bien été ajouté'),
       ('fr', 'SNACKBAR_LOCATION_UPDATED', 'L''emplacement a bien été mis à jour'),
       ('fr', 'SNACKBAR_DELETED_LOCATION', 'L''emplacement a bien été supprimé'),
       ('fr', 'SNACKBAR_LOCATION_SET_DEFAULT', 'Emplacement défini par défaut'),
       ('fr', 'SNACKBAR_AUTHOR_UPDATED', 'Auteur mis à jour avec succès'),
       ('fr', 'SNACKBAR_BOOK_STOCK_ADDED', 'Le stock de livre a été ajouté'),
       ('fr', 'SNACKBAR_BOOK_STOCK_DELETED', 'Stock de livre supprimé avec succès'),
       ('fr', 'SNACKBAR_BOOK_STOCK_UPDATED', 'Stock de livre mis à jour avec succès'),
       ('fr', 'SNACKBAR_BOOK_UPDATED', 'Livre mis à jour avec succès'),
       ('fr', 'SNACKBAR_BOOK_IMAGE_UPDATED', 'L''image du livre a été modifiée'),
       ('fr', 'SNACKBAR_BOOK_DELETED', 'Le livre a été supprimé'),
       ('fr', 'SNACKBAR_BOOK_COVER_NOT_FOUND', 'Aucune couverture trouvée pour ce livre'),
       ('fr', 'BOOKED', 'En prêt'),
       ('fr', 'AVAILABLE', 'Disponible'),
       ('fr', 'NOT_AVAILABLE', 'Non disponible'),
       ('fr', 'DAMAGE', 'Endommagé'),
       ('fr', 'SNACKBAR_CATEGORY_UPDATED', 'La catégorie a été mise à jour avec succès'),
       ('fr', 'SNACKBAR_PROFILE_UPDATED', 'Les informations du profil ont été mises à jour'),
       ('fr', 'SNACKBAR_PROFILE_IMAGE_DELETED', 'La photo de profil a été supprimée'),
       ('fr', 'SNACKBAR_PROFILE_IMAGE_UPDATED', 'La photo de profil a été mise à jour'),
       ('fr', 'EDIT_AUTHOR', 'Modifier l''auteur'),
       ('fr', 'ADD_AUTHOR', 'Ajouter un auteur'),
       ('fr', 'NAME', 'Nom'),
       ('fr', 'DELETE_AUTHOR_TITLE', 'Supprimer l''auteur '),
       ('fr', 'DELETE_AUTHOR_DESC', 'Es-tu sûr de vouloir supprimer cet auteur ?'),
       ('fr', 'IMAGE_DRAG_AND_DROP', 'Glisse-dépose une image'),
       ('fr', 'BOOK_HOVER_INFO', '(Survole pour changer l''image du livre)'),
       ('fr', 'FIND_COVER', 'Trouver une couverture'),
       ('fr', 'EDIT_BOOK_STOCK', 'Modifier le stock de livre'),
       ('fr', 'OVERVIEW', 'Aperçu'),
       ('fr', 'BOOKED_BOOKS', 'Livres en prêt'),
       ('fr', 'ADD_BOOK_STOCK', 'Ajouter un stock de livre'),
       ('fr', 'BOOK_HAS_BEEN_ADDED', 'Le livre « {{name}} » a été ajouté'),
       ('fr', 'ONLY_IMAGES_ALLOWED', 'Seules les images sont autorisées'),
       ('fr', 'BOOK_STOCK_INFO', 'Le stock de livre représente les exemplaires individuels d''un livre, ce qui te permet de suivre la quantité et le statut. Chaque stock de livre possède un code-barres unique pour l''identifier. Assure-toi d''ajouter ce code-barres de stock au livre.'),
       ('fr', 'BOOK_STOCK_STATUS', 'Statut'),
       ('fr', 'BOOKED_BY', 'Prêté à'),
       ('fr', 'DELETE_STOCK', 'Supprimer le stock'),
       ('fr', 'DELETE_STOCK_DESC', 'Es-tu sûr de vouloir supprimer ce stock de livre ?'),
       ('fr', 'LANGUAGE', 'Langue'),
       ('fr', 'FORMAT', 'Format'),
       ('fr', 'PAGES', 'Pages'),
       ('fr', 'PUBLISHER', 'Éditeur'),
       ('fr', 'PUBLISHED_DATE', 'Date de publication'),
       ('fr', 'DESCRIPTION', 'Description'),
       ('fr', 'DELETE_BOOK', 'Supprimer le livre '),
       ('fr', 'DELETE_BOOK_DESC', 'Es-tu sûr de vouloir supprimer ce livre ?'),
       ('fr', 'EBOOK_FILE', 'Fichiers ebook'),
       ('fr', 'EBOOK_FILE_DRAG_AND_DROP', 'Glisse-dépose un fichier epub, pdf ou Kindle'),
       ('fr', 'EBOOK_FILE_HOVER_INFO', '(Copie de secours en cas de perte de ta liseuse)'),
       ('fr', 'ONLY_EBOOK_FILES_ALLOWED', 'Seuls les fichiers EPUB, PDF ou Kindle sont autorisés'),
       ('fr', 'PREVIEW_UNAVAILABLE', 'Aperçu indisponible'),
       ('fr', 'FILE_TOO_LARGE', 'Le fichier est trop volumineux (100 Mo max)'),
       ('fr', 'DOWNLOAD', 'Télécharger'),
       ('fr', 'FULLSCREEN', 'Plein écran'),
       ('fr', 'EXIT_FULLSCREEN', 'Quitter le plein écran'),
       ('fr', 'SNACKBAR_BOOK_FILE_UPLOADED', 'Fichier ebook envoyé'),
       ('fr', 'SNACKBAR_BOOK_FILE_DELETED', 'Fichier ebook supprimé'),
       ('fr', 'DELETE_FILE', 'Supprimer le fichier '),
       ('fr', 'DELETE_FILE_DESC', 'Es-tu sûr de vouloir supprimer ce fichier ebook ?'),
       ('fr', 'DELETE_CATEGORY', 'Supprimer la catégorie '),
       ('fr', 'DELETE_CATEGORY_DESC', 'Es-tu sûr de vouloir supprimer cette catégorie ?'),
       ('fr', 'ADD_A_BOOK', 'Ajouter un livre'),
       ('fr', 'REMOVE_BOOK', 'Retirer le livre'),
       ('fr', 'REMOVE_BOOK_DESC', 'Es-tu sûr de vouloir retirer ce livre de ce client ?'),
       ('fr', 'EDIT_CUSTOMER', 'Modifier le client'),
       ('fr', 'ADD_CUSTOMER', 'Ajouter un client'),
       ('fr', 'TOTAL_BOOKS', 'Total de livres'),
       ('fr', 'DELETE_CUSTOMER', 'Supprimer le client '),
       ('fr', 'DELETE_CUSTOMER_DESC', 'Es-tu sûr de vouloir supprimer ce client ?'),
       ('fr', 'DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME', 'Livres ajoutés dans le temps'),
       ('fr', 'DASHBOARD_TOTAL', 'Total'),
       ('fr', 'RETURN_BOOKS', 'Rendre des livres'),
       ('fr', 'SNACKBAR_RETURN_BOOKS', 'Les livres ont bien été rendus'),
       ('fr', 'RETURN', 'Rendre'),
       ('fr', 'DASHBOARD_CHART', 'Graphique'),
       ('fr', 'DASHBOARD_LAST_BOOKS', 'Derniers livres'),
       ('fr', 'DASHBOARD_HERO_PREFIX', 'Tu as'),
       ('fr', 'DASHBOARD_HERO_SUFFIX', 'nouveaux livres ce mois-ci'),
       ('fr', 'DASHBOARD_ALL_CATEGORIES', 'Toutes'),
       ('fr', 'DASHBOARD_BROWSE_CATEGORIES', 'Parcourir par catégorie'),
       ('fr', 'DASHBOARD_ON_LOAN', 'Actuellement emprunté'),
       ('fr', 'DASHBOARD_LOANED_TO', 'Emprunté par'),
       ('fr', 'DASHBOARD_NO_LOANS', 'Rien d''emprunté pour le moment'),
       ('fr', 'LOANS', 'Prêts'),
       ('fr', 'MY_LOANS', 'Mes emprunts'),
       ('fr', 'LOAN_HISTORY', 'Historique des prêts'),
       ('fr', 'MY_LOANS_EMPTY_DESC', 'Les livres que vous empruntez à cette bibliothèque apparaîtront ici.'),
       ('fr', 'MY_LOAN_HISTORY_EMPTY', 'Vous n''avez encore emprunté aucun livre'),
       ('fr', 'LOANED_ON', 'Emprunté le'),
       ('fr', 'DATE_FROM', 'Du'),
       ('fr', 'DATE_TO', 'Au'),
       ('fr', 'ALL_GROUPS', 'Tous les groupes'),
       ('fr', 'EMPTY_LOANS_TITLE', 'Aucun livre emprunté'),
       ('fr', 'EMPTY_LOANS_DESC', 'Les livres actuellement empruntés par un client apparaîtront ici.'),
       ('fr', 'VIEW_ALL', 'Tout voir'),
       ('fr', 'DASHBOARD_LOANS_NOTE', 'Affichage des 5 prêts les plus récents'),
       ('fr', 'EDIT_LOCATION', 'Modifier l''emplacement'),
       ('fr', 'ADD_LOCATION', 'Ajouter un emplacement'),
       ('fr', 'DELETE_LOCATION', 'Supprimer l''emplacement '),
       ('fr', 'DELETE_LOCATION_DESC', 'Es-tu sûr de vouloir supprimer cet emplacement ?'),
       ('fr', 'DEFAULT', 'Par défaut'),
       ('fr', 'SET_AS_DEFAULT_LOCATION', 'Définir comme emplacement par défaut'),
       ('fr', 'NOT_FOUND_DESC', 'La page est introuvable.'),
       ('fr', 'NOT_FOUND_GO_HOME', 'Retourner à l''accueil'),
       ('fr', 'ADD_BOOK_ISBN', 'Ajouter un livre (ISBN)'),
       ('fr', 'ADD_BOOK_ISBN_DESC', 'Ajoute facilement un livre à ta bibliothèque en saisissant son code ISBN. L''application récupère automatiquement les détails du livre — titre, auteur, description et plus encore — et l''ajoute directement à ta collection.'),
       ('fr', 'ISBN_CODE', 'Code ISBN'),
       ('fr', 'INVALID_ISBN_CODE', 'Format ISBN invalide. Merci de saisir un ISBN-10 ou ISBN-13 valide.'),
       ('fr', 'ISBN_BOOK_NOT_FOUND', 'Livre introuvable'),
       ('fr', 'ISBN_ADD_ERROR', 'Erreur lors de l''ajout du livre'),
       ('fr', 'DRAG_AND_DROP_BOOK_COVER', 'Glisse-dépose la couverture du livre'),
       ('fr', 'USERCONF_CHANGE_PASSWORD', 'Changer le mot de passe'),
       ('fr', 'USERCONF_CURRENT_PASSWORD', 'Mot de passe actuel'),
       ('fr', 'USERCONF_NEW_PASSWORD', 'Nouveau mot de passe'),
       ('fr', 'USERCONF_MY_PROFILE', 'Mon profil'),
       ('fr', 'USERCONF_PASSWORD_SECURITY', 'Ajoute tous les caractères nécessaires pour créer un mot de passe sécurisé.'),
       ('fr', 'USERCONF_PASSWORD_MINIMUM_CHAR', 'Au moins 8 caractères'),
       ('fr', 'USERCONF_PASSWORD_UPPERCASE', 'Au moins une majuscule'),
       ('fr', 'USERCONF_PASSWORD_ONE_NUMBER', 'Au moins un chiffre'),
       ('fr', 'USERCONF_PASSWORD_SPECIAL_CHAR', 'Au moins un caractère spécial'),
       ('fr', 'USEERCONF_PASSWORD_REPEAT', 'Répète le nouveau mot de passe'),
       ('fr', 'USERCONF_PASSWORD_NOT_MATCH', 'Les mots de passe ne correspondent pas !'),
       ('fr', 'USERCONF_PASSWORD_CHANGED', 'Mot de passe modifié avec succès'),
       ('fr', 'USERCONF_CHANGE_IMAGE', 'Changer l''image'),
       ('fr', 'USERCONF_REMOVE_IMAGE', 'Supprimer l''image'),
       ('fr', 'USERCONF_IMAGE_SUPPORT', 'Seuls les PNG et JPG de moins de 2 Mo sont pris en charge'),
       ('fr', 'USERCONF_NAME', 'Nom'),
       ('fr', 'USERCONF_LANGUAGE_REGION', 'Langue et région'),
       ('fr', 'USERCONF_LANGUAGE', 'Langue'),
       ('fr', 'USERCONF_REGION', 'Région'),
       ('fr', 'USERCONF_ACCOUNT_SECURITY', 'Sécurité du compte'),
       ('fr', 'USERCONF_EMAIL', 'E-mail'),
       ('fr', 'USERCONF_EMAIL_DESC', 'Utilisé pour te connecter et pour les notifications de compte.'),
       ('fr', 'USERCONF_CHANGE_PASSWORD_DESC', 'Mets à jour le mot de passe de ton compte pour le garder sécurisé. Tu devras saisir ton mot de passe actuel et en choisir un nouveau qui respecte les critères de sécurité.'),
       ('fr', 'USERCONF_DELETE_DESC', 'Supprime définitivement le compte ainsi que l''espace de travail et les livres.'),
       ('fr', 'USERCONF_DELETE', 'Supprimer le compte'),
       ('fr', 'USERCONF_DELETE_USER_TITLE', 'Supprimer l''utilisateur'),
       ('fr', 'USERCONF_DELETE_USER_DESC', 'Es-tu sûr de vouloir supprimer ton compte Vaultisse ? Cela supprimera définitivement ton compte et tout le contenu associé.'),
       ('fr', 'USERCONF_APPEARANCE', 'Apparence'),
       ('fr', 'USERCONF_THEME_BEIGE', 'Salle de lecture'),
       ('fr', 'USERCONF_THEME_BEIGE_DESC', 'Chaleureux, clair, aux tons papier.'),
       ('fr', 'USERCONF_THEME_LIBRARY', 'Rayonnage ouvert'),
       ('fr', 'USERCONF_THEME_LIBRARY_DESC', 'Sombre, aux tons froids, agréable pour les yeux le soir.'),
       ('fr', 'USERCONF_COMPACT_MENU', 'Menu compact'),
       ('fr', 'USERCONF_COMPACT_MENU_DESC', 'Réduit la barre latérale à de simples icônes, qui se déplie quand tu la survoles.'),
       ('fr', 'SNACKBAR_APPEARANCE_UPDATED', 'Apparence mise à jour'),
       ('fr', 'USERCONF_FEATURES', 'Fonctionnalités'),
       ('fr', 'VAULT_LOANS', 'Prêts'),
       ('fr', 'VAULT_LOANS_DESC', 'Suis qui emprunte quoi. Active les pages Prêts et Clients dans la barre latérale.'),
       ('fr', 'USERCONF_SESSIONS', 'Sessions actives'),
       ('fr', 'USERCONF_SESSIONS_DESC', 'Appareils actuellement connectés à ton compte.'),
       ('fr', 'USERCONF_OPDS', 'Flux OPDS'),
       ('fr', 'USERCONF_OPDS_DESC', 'Parcours et télécharge tes livres numériques depuis des applications de lecture comme KOReader. Toute personne ayant le lien peut lire ta bibliothèque, garde-le privé. Il n''affiche que les livres de ta bibliothèque active, et changer de bibliothèque change ce que montre le flux.'),
       ('fr', 'USERCONF_OPDS_ENABLE', 'Créer le lien du flux'),
       ('fr', 'USERCONF_OPDS_REGENERATE', 'Nouveau lien'),
       ('fr', 'USERCONF_OPDS_REGENERATE_DESC', 'Le lien actuel cessera de fonctionner. Les applications qui l''utilisent auront besoin du nouveau.'),
       ('fr', 'USERCONF_OPDS_DISABLE', 'Désactiver'),
       ('fr', 'USERCONF_OPDS_ACTIVE', 'Le flux est actif. Par sécurité, le lien n''est affiché qu''à sa création ; crée-en un nouveau si tu l''as perdu.'),
       ('fr', 'USERCONF_OPDS_COPY', 'Copier'),
       ('fr', 'SNACKBAR_OPDS_COPIED', 'Lien copié'),
       ('fr', 'SNACKBAR_OPDS_DISABLED', 'Flux OPDS désactivé'),
       ('fr', 'USERCONF_SESSIONS_EMPTY', 'Aucune session active'),
       ('fr', 'USERCONF_SESSION_CURRENT', 'Cet appareil'),
       ('fr', 'USERCONF_SESSION_LOG_OUT', 'Se déconnecter'),
       ('fr', 'USERCONF_SESSION_LAST_ACTIVE', 'Dernière activité'),
       ('fr', 'USERCONF_SESSION_LOGOUT_TITLE', 'Déconnecter cet appareil ?'),
       ('fr', 'USERCONF_SESSION_LOGOUT_DESC', 'Cet appareil sera déconnecté immédiatement.'),
       ('fr', 'SNACKBAR_SESSION_REVOKED', 'Appareil déconnecté'),
       ('fr', 'USERCONF_LOGIN_ACTIVITY', 'Connexions récentes'),
       ('fr', 'USERCONF_LOGIN_ACTIVITY_DESC', 'Les dernières connexions à ton compte.'),
       ('fr', 'USERCONF_LOGIN_ACTIVITY_EMPTY', 'Aucune activité de connexion pour le moment'),
       ('fr', 'ACTIVITY_LOGIN', 'Connecté'),
       ('fr', 'ACTIVITY_LOGIN_FAILED', 'Tentative de connexion échouée'),
       ('fr', 'ACTIVITY_LOGOUT', 'Déconnecté'),
       ('fr', 'ACTIVITY_PASSWORD_CHANGED', 'Mot de passe modifié'),
       ('fr', 'DEVICE_UNKNOWN', 'Appareil inconnu'),
       ('fr', 'TWOFA_TITLE', 'Authentification à deux facteurs'),
       ('fr', 'TWOFA_DESC', 'Exige un code provenant d''une application d''authentification lors de la connexion.'),
       ('fr', 'TWOFA_STATUS_ENABLED', 'Activée'),
       ('fr', 'TWOFA_STATUS_DISABLED', 'Désactivée'),
       ('fr', 'TWOFA_ENABLE', 'Activer'),
       ('fr', 'TWOFA_DISABLE', 'Désactiver'),
       ('fr', 'TWOFA_SETUP_TITLE', 'Configurer l''authentification à deux facteurs'),
       ('fr', 'TWOFA_SETUP_SCAN_DESC', 'Scanne ce QR code avec une application d''authentification (Google Authenticator, Authy, 1Password, ...), puis saisis le code à 6 chiffres qui s''affiche.'),
       ('fr', 'TWOFA_SETUP_MANUAL_KEY', 'Ou saisis cette clé manuellement :'),
       ('fr', 'TWOFA_CODE', 'Code de vérification'),
       ('fr', 'TWOFA_INVALID_CODE', 'Code invalide. Merci de réessayer.'),
       ('fr', 'TWOFA_BACKUP_CODES_TITLE', 'Enregistre tes codes de secours'),
       ('fr', 'TWOFA_BACKUP_CODES_DESC', 'Chaque code peut être utilisé une fois pour te connecter si tu perds l''accès à ton application d''authentification. Conserve-les en lieu sûr - ils ne seront plus jamais affichés.'),
       ('fr', 'TWOFA_SAVED_CODES_CONFIRM', 'J''ai enregistré ces codes'),
       ('fr', 'TWOFA_DISABLE_TITLE', 'Désactiver l''authentification à deux facteurs'),
       ('fr', 'TWOFA_DISABLE_DESC', 'Saisis ton mot de passe pour désactiver l''authentification à deux facteurs. Tes codes de secours ne fonctionneront plus.'),
       ('fr', 'TWOFA_DISABLE_PASSWORD', 'Mot de passe'),
       ('fr', 'TWOFA_ENABLED_SNACKBAR', 'Authentification à deux facteurs activée'),
       ('fr', 'TWOFA_DISABLED_SNACKBAR', 'Authentification à deux facteurs désactivée'),
       ('fr', 'USERCONF_IMAGE_FORMAT_ALERT', 'Merci d''envoyer une image au format PNG ou JPEG.'),
       ('fr', 'EDIT_CATEGORY', 'Modifier la catégorie'),
       ('fr', 'ADD_CATEGORY', 'Ajouter une catégorie'),
       ('fr', 'USERCONF_IMAGE_SIZE_ALERT', 'La taille du fichier doit être inférieure à 2 Mo'),
       ('fr', 'ADD_FILTER', 'Ajouter un filtre'),
       ('fr', 'NO_STOCK_FILTER', 'Aucun stock'),
       ('fr', 'HAS_STOCK_FILTER', 'Avec stock'),
       ('fr', 'ON_LOAN_FILTER', 'Emprunté'),
       ('fr', 'RECENT_FILTER', 'Récent'),
       ('fr', 'UPLOAD_DATE_FILTER', 'Date d''ajout'),
       ('fr', 'CATEGORY_FILTER', 'Catégorie'),
       ('fr', 'ALL_CATEGORIES', 'Toutes les catégories'),
       ('fr', 'GROUP_BY_CATEGORY', 'Grouper par catégorie'),
       ('fr', 'UNCATEGORIZED', 'Sans catégorie'),
       ('fr', 'WANT_TO_READ', 'À lire'),
       ('fr', 'CURRENTLY_READING', 'En cours de lecture'),
       ('fr', 'READ', 'Lu'),
       ('fr', 'READING_STATUS', 'Statut de lecture'),
       ('fr', 'DASHBOARD_TOTAL_READ', 'Livres lus'),
       ('fr', 'DASHBOARD_NO_WANT_TO_READ', 'Ta liste « à lire » est vide'),
       ('fr', 'DASHBOARD_NO_CURRENTLY_READING', 'Tu ne lis rien en ce moment'),
       ('fr', 'SORT_BY', 'Trier par'),
       ('fr', 'SORT_NAME_ASC', 'Nom (A-Z)'),
       ('fr', 'SORT_NAME_DESC', 'Nom (Z-A)'),
       ('fr', 'SORT_DATE_NEWEST', 'Plus récent d''abord'),
       ('fr', 'SORT_DATE_OLDEST', 'Plus ancien d''abord'),
       ('fr', 'APPLY', 'Appliquer'),
       ('fr', 'CLEAR', 'Effacer'),
       ('fr', 'GROUPS', 'Groupes'),
       ('fr', 'GROUP', 'Groupe'),
       ('fr', 'NO_GROUP', 'Aucun groupe'),
       ('fr', 'NO_MEMBERS', 'Aucun membre'),
       ('fr', 'MANAGE_GROUPS', 'Gérer les groupes'),
       ('fr', 'ADD_GROUP', 'Ajouter un groupe'),
       ('fr', 'EDIT_GROUP', 'Modifier le groupe'),
       ('fr', 'DELETE_GROUP', 'Supprimer le groupe'),
       ('fr', 'DELETE_GROUP_DESC', 'Es-tu sûr de vouloir supprimer ce groupe ? Les clients de ce groupe ne seront pas supprimés.'),
       ('fr', 'GROUP_MEMBERS', 'Membres du groupe'),
       ('fr', 'ADD_MEMBERS_TO_GROUP', 'Ajouter des membres'),
       ('fr', 'TOTAL_CUSTOMERS', 'Clients'),
       ('fr', 'SNACKBAR_NEW_GROUP_ADDED', 'Groupe ajouté'),
       ('fr', 'SNACKBAR_GROUP_UPDATED', 'Groupe mis à jour'),
       ('fr', 'SNACKBAR_DELETED_GROUP', 'Groupe supprimé'),
       ('fr', 'MOVE_TO_GROUP', 'Déplacer vers un groupe'),
       ('fr', 'MOVE', 'Déplacer'),
       ('fr', 'SELECTED', 'sélectionné(s)'),
       ('fr', 'GROUPS_DRAG_DROP_HINT', 'Glisse-dépose les clients entre les groupes, ou sélectionnes-en plusieurs pour les déplacer en une fois.'),
       ('fr', 'EMPTY_LIBRARY_TITLE', 'Ajoute ton premier livre'),
       ('fr', 'EMPTY_LIBRARY_DESC', 'Scanne un ISBN ou ajoute un livre manuellement pour commencer à construire ta bibliothèque.'),
       ('fr', 'EMPTY_LOCATIONS_TITLE', 'Ajoute ton premier emplacement'),
       ('fr', 'EMPTY_LOCATIONS_DESC', 'Crée des étagères, des pièces ou des annexes pour organiser où vivent tes livres.'),
       ('fr', 'EMPTY_CUSTOMERS_TITLE', 'Ajoute ton premier client'),
       ('fr', 'EMPTY_CUSTOMERS_DESC', 'Ajoute des clients pour commencer à prêter et suivre tes livres.'),
       ('fr', 'EMPTY_CATEGORIES_TITLE', 'Ajoute ta première catégorie'),
       ('fr', 'EMPTY_CATEGORIES_DESC', 'Crée des catégories pour organiser et classer tes livres.'),
       ('fr', 'EMPTY_AUTHORS_TITLE', 'Ajoute ton premier auteur'),
       ('fr', 'EMPTY_AUTHORS_DESC', 'Ajoute des auteurs pour les relier aux livres de ta bibliothèque.'),
       ('fr', 'EMPTY_LAST_BOOKS_TITLE', 'Pas encore de livre'),
       ('fr', 'EMPTY_LAST_BOOKS_DESC', 'Les livres que tu ajoutes apparaîtront ici.'),
       ('fr', 'PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING', 'Ce compte est enregistré en tant qu''institution publique. Évite de saisir des informations personnelles sensibles ici — utilise plutôt des codes ou identifiants étudiants que toi seul peux identifier, à la place des noms complets.'),
       ('fr', 'IMPORT', 'Importer'),
       ('fr', 'IMPORT_LIBRARY_DESC', 'Ajoute en masse des livres à ta bibliothèque à partir d''un fichier CSV. Choisis la provenance du fichier, puis envoie-le — chaque ligne devient un nouveau livre, et tout livre que tu possèdes déjà (identifié par l''ISBN, ou par le titre en l''absence d''ISBN) est automatiquement ignoré.'),
       ('fr', 'IMPORT_SELECT_ORIGIN', 'Importer depuis'),
       ('fr', 'IMPORT_ORIGIN_VAULTISSE', 'Vaultisse'),
       ('fr', 'IMPORT_ORIGIN_VAULTISSE_DESC', 'Un CSV suivant le modèle propre à Vaultisse'),
       ('fr', 'IMPORT_ORIGIN_GOODREADS', 'Goodreads'),
       ('fr', 'IMPORT_ORIGIN_GOODREADS_DESC', 'Ta bibliothèque exportée depuis Goodreads'),
       ('fr', 'IMPORT_DROPZONE_TITLE', 'Clique ou glisse-dépose un fichier CSV'),
       ('fr', 'IMPORT_MAX_SIZE', 'Taille maximale du fichier : {maxSizeMb} Mo'),
       ('fr', 'IMPORT_FILE_TOO_LARGE', 'Ce fichier est trop volumineux — la taille maximale autorisée est de {maxSizeMb} Mo'),
       ('fr', 'IMPORT_ONLY_CSV_ALLOWED', 'Seuls les fichiers CSV sont autorisés'),
       ('fr', 'IMPORT_DOWNLOAD_TEMPLATE', 'Télécharger le modèle'),
       ('fr', 'SNACKBAR_IMPORT_SUCCESS', 'Total de livres importés : {count}'),
       ('fr', 'REMOVE', 'Retirer'),
       ('fr', 'VAULTS', 'Bibliothèques'),
       ('fr', 'VAULTS_DESC', 'Une bibliothèque peut être partagée avec d''autres personnes. Passe d''une bibliothèque à l''autre parmi celles auxquelles tu appartiens, invite d''autres personnes dans la tienne et gère les rôles des membres.'),
       ('fr', 'VAULTS_EMPTY', 'Tu n''appartiens encore à aucune bibliothèque'),
       ('fr', 'VAULT_ACTIVE', 'Active'),
       ('fr', 'VAULT_SWITCH', 'Changer'),
       ('fr', 'VAULT_MANAGE', 'Gérer'),
       ('fr', 'ADD_VAULT', 'Nouvelle bibliothèque'),
       ('fr', 'VAULT_SETTINGS', 'Paramètres'),
       ('fr', 'VAULT_INVITE', 'Lien d''invitation'),
       ('fr', 'VAULT_INVITE_DESC', 'Toute personne disposant de ce lien peut demander à rejoindre cette bibliothèque. Tu devras l''approuver avant qu''elle puisse voir ou ajouter quoi que ce soit.'),
       ('fr', 'VAULT_MEMBERS', 'Membres'),
       ('fr', 'VAULT_YOU', 'Toi'),
       ('fr', 'VAULT_STATUS_PENDING', 'En attente'),
       ('fr', 'VAULT_STATUS_REJECTED', 'Rejeté'),
       ('fr', 'VAULT_ROLE_FROM_SSO', 'Selon les groupes SSO'),
       ('fr', 'VAULT_SSO_GROUPS', 'Ajout par groupe SSO'),
       ('fr', 'VAULT_SSO_GROUPS_DESC', 'Les membres des groupes SSO listés rejoignent automatiquement cette bibliothèque à la connexion avec le rôle associé (le plus élevé s''ils correspondent à plusieurs) et sont retirés quand ils quittent ces groupes. Un membre qui a encore des livres en prêt devient Restreint. Les membres ajoutés manuellement ne sont jamais retirés. Sans groupe, l''accès reste manuel.'),
       ('fr', 'VAULT_SSO_GROUP_NAME', 'Groupe SSO'),
       ('fr', 'VAULT_SSO_GROUP_ADD', 'Ajouter un groupe'),
       ('fr', 'VAULT_MANAGED_BY_SSO', 'Géré par SSO'),
       ('fr', 'VAULT_LEAVE', 'Quitter'),
       ('fr', 'VAULT_LEAVE_DESC', 'Es-tu sûr de vouloir quitter cette bibliothèque ? Tu perdras l''accès à ses livres et à ses données à moins d''être réinvité.'),
       ('fr', 'VAULT_REMOVE_MEMBER', 'Retirer le membre'),
       ('fr', 'VAULT_REMOVE_MEMBER_DESC', 'Es-tu sûr de vouloir retirer {name} de cette bibliothèque ?'),
       ('fr', 'DELETE_VAULT', 'Supprimer la bibliothèque'),
       ('fr', 'DELETE_VAULT_DESC', 'Es-tu sûr de vouloir supprimer cette bibliothèque ? Cette action est irréversible. Si elle contient encore des livres, des clients ou d''autre contenu, il te sera demandé de tout déplacer vers une autre bibliothèque au préalable.'),
       ('fr', 'VAULT_JOIN_REQUEST', 'Demander à rejoindre'),
       ('fr', 'VAULT_JOIN_REQUESTED', 'Demande envoyée. Un membre disposant des droits de gestion des membres doit l''approuver avant que tu puisses accéder à cette bibliothèque.'),
       ('fr', 'VAULT_JOIN_INVALID', 'Ce lien d''invitation est invalide ou a expiré.'),
       ('fr', 'SNACKBAR_VAULT_CREATED', 'Bibliothèque créée avec succès'),
       ('fr', 'SNACKBAR_VAULT_UPDATED', 'Bibliothèque mise à jour avec succès'),
       ('fr', 'SNACKBAR_VAULT_DELETED', 'Bibliothèque supprimée avec succès'),
       ('fr', 'SNACKBAR_VAULT_SWITCHED', 'Bibliothèque active changée'),
       ('fr', 'SNACKBAR_VAULT_LEFT', 'Tu as quitté la bibliothèque'),
       ('fr', 'SNACKBAR_MEMBER_UPDATED', 'Membre mis à jour avec succès'),
       ('fr', 'SNACKBAR_MEMBER_REMOVED', 'Membre retiré avec succès'),
       ('fr', 'SNACKBAR_INVITE_LINK_COPIED', 'Lien d''invitation copié dans le presse-papiers'),
       ('fr', 'BOOK_ADDED_BY', 'Ajouté par'),
       ('fr', 'VAULT_DELETE_ONLY_VAULT', 'C''est la seule bibliothèque à laquelle tu appartiens - tu ne peux pas la supprimer'),
       ('fr', 'VAULT_TRANSFER_TITLE', 'Déplace d''abord son contenu'),
       ('fr', 'VAULT_TRANSFER_DESC', 'Cette bibliothèque contient encore des livres, des clients ou d''autre contenu. Choisis une autre bibliothèque où tout déplacer avant de la supprimer.'),
       ('fr', 'VAULT_TRANSFER_TARGET', 'Déplacer vers'),
       ('fr', 'VAULT_TRANSFER_CONFIRM', 'Déplacer et supprimer');

INSERT INTO app_labels (language, code, text)
VALUES ('de', 'ADD_BOOK', 'Buch hinzufügen'),
       ('de', 'ADD_BOOK_MANUALLY', 'Buch manuell hinzufügen'),
       ('de', 'STOCK_CODE', 'Bestandscode'),
       ('de', 'CODE', 'Code'),
       ('de', 'STOCKS', 'Bestände'),
       ('de', 'CLOSE', 'Schließen'),
       ('de', 'DELETE', 'Löschen'),
       ('de', 'CANCEL', 'Abbrechen'),
       ('de', 'SAVE', 'Speichern'),
       ('de', 'EDIT', 'Bearbeiten'),
       ('de', 'GENERATE_REPORT', 'Bericht erstellen'),
       ('de', 'LOAN_REPORT_TITLE', 'Ausleihbericht'),
       ('de', 'CUSTOMER', 'Kunde'),
       ('de', 'ALL_CUSTOMERS', 'Alle Kunden'),
       ('de', 'RETURNED_ON', 'Zurückgegeben am'),
       ('de', 'STILL_ON_LOAN', 'Noch ausgeliehen'),
       ('de', 'NO_LOANS_FOUND', 'Keine Ausleihen für die gewählten Filter gefunden'),
       ('de', 'ADD', 'Hinzufügen'),
       ('de', 'UPDATE', 'Aktualisieren'),
       ('de', 'ACTIONS', 'Aktionen'),
       ('de', 'ADD_AND_PRINT', 'Hinzufügen und drucken'),
       ('de', 'PRINT_QUEUE', 'Druckwarteschlange'),
       ('de', 'TOTAL_LABELS_TO_PRINT', 'Anzahl zu druckender Etiketten:'),
       ('de', 'CLEAR_QUEUE', 'Warteschlange leeren'),
       ('de', 'PRINT', 'Drucken'),
       ('de', 'SNACKBAR_PRINT_LABEL_ALREADY_ADDED', 'Etikett wurde bereits zur Warteschlange hinzugefügt'),
       ('de', 'SNACKBAR_PRINT_LABEL_ADDED', 'Etikett zur Warteschlange hinzugefügt'),
       ('de', 'SEARCH_BOOKS', 'Bücher suchen'),
       ('de', 'DASHBOARD', 'Übersicht'),
       ('de', 'LIBRARY', 'Bibliothek'),
       ('de', 'IMAGE', 'Bild'),
       ('de', 'LOCATIONS', 'Standorte'),
       ('de', 'LOCATION', 'Standort'),
       ('de', 'NO_LOCATION', '[Kein Standort]'),
       ('de', 'CATEGORIES', 'Kategorien'),
       ('de', 'CATEGORY', 'Kategorie'),
       ('de', 'CUSTOMERS', 'Kunden'),
       ('de', 'AUTHORS', 'Autoren'),
       ('de', 'SETTINGS', 'Einstellungen'),
       ('de', 'LOG_OUT', 'Abmelden'),
       ('de', 'HELP', 'Hilfe'),
       ('de', 'SCAN_BARCODE', 'Barcode scannen'),
       ('de', 'BARCODE_SCANNER_INSECURE_CONNECTION', 'Für den Kamerazugriff ist eine sichere Verbindung (HTTPS) erforderlich. Bitte deinen Administrator, HTTPS für diese Seite zu aktivieren.'),
       ('de', 'BARCODE_SCANNER_CAMERA_ERROR', 'Zugriff auf die Kamera nicht möglich. Überprüfe, ob die Kameraberechtigung für diese Seite erlaubt ist, und versuche es erneut.'),
       ('de', 'ERROR_OCCURRED', 'Ein Fehler ist aufgetreten'),
       ('de', 'SNACKBAR_NEW_AUTHOR_ADDED', 'Neuer Autor hinzugefügt:'),
       ('de', 'SNACKBAR_AUTHOR_DELETED', 'Der Autor wurde erfolgreich gelöscht'),
       ('de', 'BOOK', 'Buch'),
       ('de', 'SNACKBAR_NEW_CATEGORY_ADDED', 'Die Kategorie wurde erfolgreich hinzugefügt'),
       ('de', 'SNACKBAR_DELETED_CATEGORY', 'Die Kategorie wurde erfolgreich gelöscht'),
       ('de', 'SNACKBAR_NEW_CUSTOMER_ADDED', 'Der Kunde wurde erfolgreich hinzugefügt'),
       ('de', 'SNACKBAR_DELETED_CUSTOMER', 'Der Kunde wurde erfolgreich gelöscht'),
       ('de', 'SNACKBAR_NEW_LOCATION_ADDED', 'Der Standort wurde erfolgreich hinzugefügt'),
       ('de', 'SNACKBAR_LOCATION_UPDATED', 'Der Standort wurde erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_DELETED_LOCATION', 'Der Standort wurde erfolgreich gelöscht'),
       ('de', 'SNACKBAR_LOCATION_SET_DEFAULT', 'Standort als Standard festgelegt'),
       ('de', 'SNACKBAR_AUTHOR_UPDATED', 'Autor erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_BOOK_STOCK_ADDED', 'Der Buchbestand wurde hinzugefügt'),
       ('de', 'SNACKBAR_BOOK_STOCK_DELETED', 'Buchbestand erfolgreich gelöscht'),
       ('de', 'SNACKBAR_BOOK_STOCK_UPDATED', 'Buchbestand erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_BOOK_UPDATED', 'Buch erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_BOOK_IMAGE_UPDATED', 'Das Buchbild wurde geändert'),
       ('de', 'SNACKBAR_BOOK_DELETED', 'Das Buch wurde gelöscht'),
       ('de', 'SNACKBAR_BOOK_COVER_NOT_FOUND', 'Kein Cover für dieses Buch gefunden'),
       ('de', 'BOOKED', 'Ausgeliehen'),
       ('de', 'AVAILABLE', 'Verfügbar'),
       ('de', 'NOT_AVAILABLE', 'Nicht verfügbar'),
       ('de', 'DAMAGE', 'Beschädigt'),
       ('de', 'SNACKBAR_CATEGORY_UPDATED', 'Die Kategorie wurde erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_PROFILE_UPDATED', 'Profilinformationen erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_PROFILE_IMAGE_DELETED', 'Das Profilbild wurde erfolgreich entfernt'),
       ('de', 'SNACKBAR_PROFILE_IMAGE_UPDATED', 'Das Profilbild wurde erfolgreich aktualisiert'),
       ('de', 'EDIT_AUTHOR', 'Autor bearbeiten'),
       ('de', 'ADD_AUTHOR', 'Autor hinzufügen'),
       ('de', 'NAME', 'Name'),
       ('de', 'DELETE_AUTHOR_TITLE', 'Autor löschen '),
       ('de', 'DELETE_AUTHOR_DESC', 'Möchtest du diesen Autor wirklich entfernen?'),
       ('de', 'IMAGE_DRAG_AND_DROP', 'Bild per Drag & Drop ablegen'),
       ('de', 'BOOK_HOVER_INFO', '(Zum Ändern des Buchbilds darüberfahren)'),
       ('de', 'FIND_COVER', 'Cover suchen'),
       ('de', 'EDIT_BOOK_STOCK', 'Buchbestand bearbeiten'),
       ('de', 'OVERVIEW', 'Übersicht'),
       ('de', 'BOOKED_BOOKS', 'Ausgeliehene Bücher'),
       ('de', 'ADD_BOOK_STOCK', 'Buchbestand hinzufügen'),
       ('de', 'BOOK_HAS_BEEN_ADDED', 'Das Buch „{{name}}“ wurde hinzugefügt'),
       ('de', 'ONLY_IMAGES_ALLOWED', 'Nur Bilder sind erlaubt'),
       ('de', 'BOOK_STOCK_INFO', 'Der Buchbestand steht für die einzelnen Exemplare eines Buchs und ermöglicht es dir, Menge und Status zu verfolgen. Jeder Buchbestand hat einen eindeutigen Barcode zur Identifizierung. Achte darauf, den Bestands-Barcode dem Buch hinzuzufügen.'),
       ('de', 'BOOK_STOCK_STATUS', 'Status'),
       ('de', 'BOOKED_BY', 'Ausgeliehen an'),
       ('de', 'DELETE_STOCK', 'Bestand löschen'),
       ('de', 'DELETE_STOCK_DESC', 'Möchtest du diesen Buchbestand wirklich entfernen?'),
       ('de', 'LANGUAGE', 'Sprache'),
       ('de', 'FORMAT', 'Format'),
       ('de', 'PAGES', 'Seiten'),
       ('de', 'PUBLISHER', 'Verlag'),
       ('de', 'PUBLISHED_DATE', 'Erscheinungsdatum'),
       ('de', 'DESCRIPTION', 'Beschreibung'),
       ('de', 'DELETE_BOOK', 'Buch löschen '),
       ('de', 'DELETE_BOOK_DESC', 'Möchtest du dieses Buch wirklich löschen?'),
       ('de', 'EBOOK_FILE', 'E-Book-Dateien'),
       ('de', 'EBOOK_FILE_DRAG_AND_DROP', 'EPUB-, PDF- oder Kindle-Datei per Drag & Drop ablegen'),
       ('de', 'EBOOK_FILE_HOVER_INFO', '(Sicherungskopie, falls du deinen E-Reader verlierst)'),
       ('de', 'ONLY_EBOOK_FILES_ALLOWED', 'Nur EPUB-, PDF- oder Kindle-Dateien sind erlaubt'),
       ('de', 'PREVIEW_UNAVAILABLE', 'Vorschau nicht verfügbar'),
       ('de', 'FILE_TOO_LARGE', 'Die Datei ist zu groß (max. 100 MB)'),
       ('de', 'DOWNLOAD', 'Herunterladen'),
       ('de', 'FULLSCREEN', 'Vollbild'),
       ('de', 'EXIT_FULLSCREEN', 'Vollbild beenden'),
       ('de', 'SNACKBAR_BOOK_FILE_UPLOADED', 'E-Book-Datei hochgeladen'),
       ('de', 'SNACKBAR_BOOK_FILE_DELETED', 'E-Book-Datei gelöscht'),
       ('de', 'DELETE_FILE', 'Datei löschen '),
       ('de', 'DELETE_FILE_DESC', 'Möchtest du diese E-Book-Datei wirklich löschen?'),
       ('de', 'DELETE_CATEGORY', 'Kategorie löschen '),
       ('de', 'DELETE_CATEGORY_DESC', 'Möchtest du diese Kategorie wirklich entfernen?'),
       ('de', 'ADD_A_BOOK', 'Ein Buch hinzufügen'),
       ('de', 'REMOVE_BOOK', 'Buch entfernen'),
       ('de', 'REMOVE_BOOK_DESC', 'Möchtest du dieses Buch wirklich von diesem Kunden entfernen?'),
       ('de', 'EDIT_CUSTOMER', 'Kunde bearbeiten'),
       ('de', 'ADD_CUSTOMER', 'Kunde hinzufügen'),
       ('de', 'TOTAL_BOOKS', 'Bücher insgesamt'),
       ('de', 'DELETE_CUSTOMER', 'Kunde löschen '),
       ('de', 'DELETE_CUSTOMER_DESC', 'Möchtest du diesen Kunden wirklich entfernen?'),
       ('de', 'DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME', 'Hinzugefügte Bücher im Zeitverlauf'),
       ('de', 'DASHBOARD_TOTAL', 'Gesamt'),
       ('de', 'RETURN_BOOKS', 'Bücher zurückgeben'),
       ('de', 'SNACKBAR_RETURN_BOOKS', 'Die Bücher wurden erfolgreich zurückgegeben'),
       ('de', 'RETURN', 'Zurückgeben'),
       ('de', 'DASHBOARD_CHART', 'Diagramm'),
       ('de', 'DASHBOARD_LAST_BOOKS', 'Letzte Bücher'),
       ('de', 'DASHBOARD_HERO_PREFIX', 'Du hast'),
       ('de', 'DASHBOARD_HERO_SUFFIX', 'neue Bücher diesen Monat'),
       ('de', 'DASHBOARD_ALL_CATEGORIES', 'Alle'),
       ('de', 'DASHBOARD_BROWSE_CATEGORIES', 'Nach Kategorie durchsuchen'),
       ('de', 'DASHBOARD_ON_LOAN', 'Derzeit ausgeliehen'),
       ('de', 'DASHBOARD_LOANED_TO', 'Ausgeliehen an'),
       ('de', 'DASHBOARD_NO_LOANS', 'Derzeit nichts ausgeliehen'),
       ('de', 'LOANS', 'Ausleihen'),
       ('de', 'MY_LOANS', 'Meine Ausleihen'),
       ('de', 'LOAN_HISTORY', 'Ausleihverlauf'),
       ('de', 'MY_LOANS_EMPTY_DESC', 'Bücher, die du aus dieser Bibliothek ausleihst, erscheinen hier.'),
       ('de', 'MY_LOAN_HISTORY_EMPTY', 'Du hast noch keine Bücher ausgeliehen'),
       ('de', 'LOANED_ON', 'Ausgeliehen am'),
       ('de', 'DATE_FROM', 'Von'),
       ('de', 'DATE_TO', 'Bis'),
       ('de', 'ALL_GROUPS', 'Alle Gruppen'),
       ('de', 'EMPTY_LOANS_TITLE', 'Keine Bücher ausgeliehen'),
       ('de', 'EMPTY_LOANS_DESC', 'Bücher, die derzeit an einen Kunden ausgeliehen sind, werden hier angezeigt.'),
       ('de', 'VIEW_ALL', 'Alle anzeigen'),
       ('de', 'DASHBOARD_LOANS_NOTE', 'Die 5 letzten Ausleihen werden angezeigt'),
       ('de', 'EDIT_LOCATION', 'Standort bearbeiten'),
       ('de', 'ADD_LOCATION', 'Standort hinzufügen'),
       ('de', 'DELETE_LOCATION', 'Standort löschen '),
       ('de', 'DELETE_LOCATION_DESC', 'Möchtest du diesen Standort wirklich entfernen?'),
       ('de', 'DEFAULT', 'Standard'),
       ('de', 'SET_AS_DEFAULT_LOCATION', 'Als Standardstandort festlegen'),
       ('de', 'NOT_FOUND_DESC', 'Die Seite wurde nicht gefunden.'),
       ('de', 'NOT_FOUND_GO_HOME', 'Zur Startseite'),
       ('de', 'ADD_BOOK_ISBN', 'Buch hinzufügen (ISBN)'),
       ('de', 'ADD_BOOK_ISBN_DESC', 'Füge deiner Bibliothek ganz einfach ein Buch hinzu, indem du seine ISBN eingibst. Die App ruft automatisch die Details des Buchs ab — Titel, Autor, Beschreibung und mehr — und fügt es nahtlos deiner Sammlung hinzu.'),
       ('de', 'ISBN_CODE', 'ISBN-Code'),
       ('de', 'INVALID_ISBN_CODE', 'Ungültiges ISBN-Format. Bitte gib eine gültige ISBN-10 oder ISBN-13 ein.'),
       ('de', 'ISBN_BOOK_NOT_FOUND', 'Buch nicht gefunden'),
       ('de', 'ISBN_ADD_ERROR', 'Fehler beim Hinzufügen des Buchs'),
       ('de', 'DRAG_AND_DROP_BOOK_COVER', 'Buchcover per Drag & Drop ablegen'),
       ('de', 'USERCONF_CHANGE_PASSWORD', 'Passwort ändern'),
       ('de', 'USERCONF_CURRENT_PASSWORD', 'Aktuelles Passwort'),
       ('de', 'USERCONF_NEW_PASSWORD', 'Neues Passwort'),
       ('de', 'USERCONF_MY_PROFILE', 'Mein Profil'),
       ('de', 'USERCONF_PASSWORD_SECURITY', 'Bitte füge alle erforderlichen Zeichen hinzu, um ein sicheres Passwort zu erstellen.'),
       ('de', 'USERCONF_PASSWORD_MINIMUM_CHAR', 'Mindestens 8 Zeichen'),
       ('de', 'USERCONF_PASSWORD_UPPERCASE', 'Mindestens ein Großbuchstabe'),
       ('de', 'USERCONF_PASSWORD_ONE_NUMBER', 'Mindestens eine Zahl'),
       ('de', 'USERCONF_PASSWORD_SPECIAL_CHAR', 'Mindestens ein Sonderzeichen'),
       ('de', 'USEERCONF_PASSWORD_REPEAT', 'Neues Passwort wiederholen'),
       ('de', 'USERCONF_PASSWORD_NOT_MATCH', 'Die Passwörter stimmen nicht überein!'),
       ('de', 'USERCONF_PASSWORD_CHANGED', 'Passwort erfolgreich geändert'),
       ('de', 'USERCONF_CHANGE_IMAGE', 'Bild ändern'),
       ('de', 'USERCONF_REMOVE_IMAGE', 'Bild entfernen'),
       ('de', 'USERCONF_IMAGE_SUPPORT', 'Es werden nur PNG- und JPG-Dateien unter 2 MB unterstützt'),
       ('de', 'USERCONF_NAME', 'Name'),
       ('de', 'USERCONF_LANGUAGE_REGION', 'Sprache und Region'),
       ('de', 'USERCONF_LANGUAGE', 'Sprache'),
       ('de', 'USERCONF_REGION', 'Region'),
       ('de', 'USERCONF_ACCOUNT_SECURITY', 'Kontosicherheit'),
       ('de', 'USERCONF_EMAIL', 'E-Mail'),
       ('de', 'USERCONF_EMAIL_DESC', 'Wird zum Anmelden und für Kontobenachrichtigungen verwendet.'),
       ('de', 'USERCONF_CHANGE_PASSWORD_DESC', 'Aktualisiere das Passwort deines Kontos, um es sicher zu halten. Du musst dein aktuelles Passwort eingeben und ein neues wählen, das die Sicherheitsanforderungen erfüllt.'),
       ('de', 'USERCONF_DELETE_DESC', 'Löscht das Konto endgültig und entfernt den Arbeitsbereich sowie die Bücher.'),
       ('de', 'USERCONF_DELETE', 'Konto löschen'),
       ('de', 'USERCONF_DELETE_USER_TITLE', 'Benutzer löschen'),
       ('de', 'USERCONF_DELETE_USER_DESC', 'Möchtest du dein Vaultisse-Konto wirklich löschen? Dadurch werden dein Konto und alle zugehörigen Inhalte endgültig entfernt.'),
       ('de', 'USERCONF_APPEARANCE', 'Erscheinungsbild'),
       ('de', 'USERCONF_THEME_BEIGE', 'Lesesaal'),
       ('de', 'USERCONF_THEME_BEIGE_DESC', 'Warm, hell und in Papiertönen.'),
       ('de', 'USERCONF_THEME_LIBRARY', 'Offenes Regal'),
       ('de', 'USERCONF_THEME_LIBRARY_DESC', 'Dunkel, in kühlen Tönen, angenehm für die Augen am Abend.'),
       ('de', 'USERCONF_COMPACT_MENU', 'Kompaktes Menü'),
       ('de', 'USERCONF_COMPACT_MENU_DESC', 'Reduziert die Seitenleiste auf reine Symbole und klappt sie beim Darüberfahren wieder aus.'),
       ('de', 'SNACKBAR_APPEARANCE_UPDATED', 'Erscheinungsbild aktualisiert'),
       ('de', 'USERCONF_FEATURES', 'Funktionen'),
       ('de', 'VAULT_LOANS', 'Verleih'),
       ('de', 'VAULT_LOANS_DESC', 'Behalte im Blick, wer was ausleiht. Aktiviert die Seiten Ausleihen und Kunden in der Seitenleiste.'),
       ('de', 'USERCONF_SESSIONS', 'Aktive Sitzungen'),
       ('de', 'USERCONF_SESSIONS_DESC', 'Geräte, die derzeit bei deinem Konto angemeldet sind.'),
       ('de', 'USERCONF_OPDS', 'OPDS-Feed'),
       ('de', 'USERCONF_OPDS_DESC', 'Durchsuche und lade deine digitalen Bücher aus Reader-Apps wie KOReader. Jeder mit dem Link kann deine Bibliothek lesen, halte ihn also privat. Er zeigt nur Bücher deiner aktiven Bibliothek, und ein Bibliothekswechsel ändert, was der Feed zeigt.'),
       ('de', 'USERCONF_OPDS_ENABLE', 'Feed-Link erstellen'),
       ('de', 'USERCONF_OPDS_REGENERATE', 'Neuer Link'),
       ('de', 'USERCONF_OPDS_REGENERATE_DESC', 'Der aktuelle Link funktioniert nicht mehr. Apps, die ihn nutzen, brauchen den neuen.'),
       ('de', 'USERCONF_OPDS_DISABLE', 'Deaktivieren'),
       ('de', 'USERCONF_OPDS_ACTIVE', 'Der Feed ist aktiv. Aus Sicherheitsgründen wird der Link nur bei der Erstellung angezeigt; erstelle einen neuen, falls du ihn verloren hast.'),
       ('de', 'USERCONF_OPDS_COPY', 'Kopieren'),
       ('de', 'SNACKBAR_OPDS_COPIED', 'Link kopiert'),
       ('de', 'SNACKBAR_OPDS_DISABLED', 'OPDS-Feed deaktiviert'),
       ('de', 'USERCONF_SESSIONS_EMPTY', 'Keine aktiven Sitzungen'),
       ('de', 'USERCONF_SESSION_CURRENT', 'Dieses Gerät'),
       ('de', 'USERCONF_SESSION_LOG_OUT', 'Abmelden'),
       ('de', 'USERCONF_SESSION_LAST_ACTIVE', 'Zuletzt aktiv'),
       ('de', 'USERCONF_SESSION_LOGOUT_TITLE', 'Dieses Gerät abmelden?'),
       ('de', 'USERCONF_SESSION_LOGOUT_DESC', 'Dieses Gerät wird sofort abgemeldet.'),
       ('de', 'SNACKBAR_SESSION_REVOKED', 'Gerät abgemeldet'),
       ('de', 'USERCONF_LOGIN_ACTIVITY', 'Letzte Anmeldungen'),
       ('de', 'USERCONF_LOGIN_ACTIVITY_DESC', 'Die letzten Anmeldungen bei deinem Konto.'),
       ('de', 'USERCONF_LOGIN_ACTIVITY_EMPTY', 'Noch keine Anmeldeaktivität'),
       ('de', 'ACTIVITY_LOGIN', 'Angemeldet'),
       ('de', 'ACTIVITY_LOGIN_FAILED', 'Fehlgeschlagener Anmeldeversuch'),
       ('de', 'ACTIVITY_LOGOUT', 'Abgemeldet'),
       ('de', 'ACTIVITY_PASSWORD_CHANGED', 'Passwort geändert'),
       ('de', 'DEVICE_UNKNOWN', 'Unbekanntes Gerät'),
       ('de', 'TWOFA_TITLE', 'Zwei-Faktor-Authentifizierung'),
       ('de', 'TWOFA_DESC', 'Erfordert beim Anmelden einen Code aus einer Authentifizierungs-App.'),
       ('de', 'TWOFA_STATUS_ENABLED', 'Aktiviert'),
       ('de', 'TWOFA_STATUS_DISABLED', 'Deaktiviert'),
       ('de', 'TWOFA_ENABLE', 'Aktivieren'),
       ('de', 'TWOFA_DISABLE', 'Deaktivieren'),
       ('de', 'TWOFA_SETUP_TITLE', 'Zwei-Faktor-Authentifizierung einrichten'),
       ('de', 'TWOFA_SETUP_SCAN_DESC', 'Scanne diesen QR-Code mit einer Authentifizierungs-App (Google Authenticator, Authy, 1Password, ...) und gib anschließend den angezeigten 6-stelligen Code ein.'),
       ('de', 'TWOFA_SETUP_MANUAL_KEY', 'Oder gib diesen Schlüssel manuell ein:'),
       ('de', 'TWOFA_CODE', 'Bestätigungscode'),
       ('de', 'TWOFA_INVALID_CODE', 'Ungültiger Code. Bitte versuche es erneut.'),
       ('de', 'TWOFA_BACKUP_CODES_TITLE', 'Speichere deine Backup-Codes'),
       ('de', 'TWOFA_BACKUP_CODES_DESC', 'Jeder Code kann einmal verwendet werden, um dich anzumelden, falls du den Zugriff auf deine Authentifizierungs-App verlierst. Bewahre sie an einem sicheren Ort auf - sie werden nicht erneut angezeigt.'),
       ('de', 'TWOFA_SAVED_CODES_CONFIRM', 'Ich habe diese Codes gespeichert'),
       ('de', 'TWOFA_DISABLE_TITLE', 'Zwei-Faktor-Authentifizierung deaktivieren'),
       ('de', 'TWOFA_DISABLE_DESC', 'Gib dein Passwort ein, um die Zwei-Faktor-Authentifizierung zu deaktivieren. Deine Backup-Codes funktionieren danach nicht mehr.'),
       ('de', 'TWOFA_DISABLE_PASSWORD', 'Passwort'),
       ('de', 'TWOFA_ENABLED_SNACKBAR', 'Zwei-Faktor-Authentifizierung aktiviert'),
       ('de', 'TWOFA_DISABLED_SNACKBAR', 'Zwei-Faktor-Authentifizierung deaktiviert'),
       ('de', 'USERCONF_IMAGE_FORMAT_ALERT', 'Bitte lade ein Bild im PNG- oder JPEG-Format hoch.'),
       ('de', 'EDIT_CATEGORY', 'Kategorie bearbeiten'),
       ('de', 'ADD_CATEGORY', 'Kategorie hinzufügen'),
       ('de', 'USERCONF_IMAGE_SIZE_ALERT', 'Die Dateigröße muss unter 2 MB liegen'),
       ('de', 'ADD_FILTER', 'Filter hinzufügen'),
       ('de', 'NO_STOCK_FILTER', 'Kein Bestand'),
       ('de', 'HAS_STOCK_FILTER', 'Mit Bestand'),
       ('de', 'ON_LOAN_FILTER', 'Ausgeliehen'),
       ('de', 'RECENT_FILTER', 'Neu'),
       ('de', 'UPLOAD_DATE_FILTER', 'Hinzufügedatum'),
       ('de', 'CATEGORY_FILTER', 'Kategorie'),
       ('de', 'ALL_CATEGORIES', 'Alle Kategorien'),
       ('de', 'GROUP_BY_CATEGORY', 'Nach Kategorie gruppieren'),
       ('de', 'UNCATEGORIZED', 'Ohne Kategorie'),
       ('de', 'WANT_TO_READ', 'Zu lesen'),
       ('de', 'CURRENTLY_READING', 'Wird gelesen'),
       ('de', 'READ', 'Gelesen'),
       ('de', 'READING_STATUS', 'Lesestatus'),
       ('de', 'DASHBOARD_TOTAL_READ', 'Gelesene Bücher'),
       ('de', 'DASHBOARD_NO_WANT_TO_READ', 'Deine Leseliste ist leer'),
       ('de', 'DASHBOARD_NO_CURRENTLY_READING', 'Du liest gerade nichts'),
       ('de', 'SORT_BY', 'Sortieren nach'),
       ('de', 'SORT_NAME_ASC', 'Name (A-Z)'),
       ('de', 'SORT_NAME_DESC', 'Name (Z-A)'),
       ('de', 'SORT_DATE_NEWEST', 'Neueste zuerst'),
       ('de', 'SORT_DATE_OLDEST', 'Älteste zuerst'),
       ('de', 'APPLY', 'Anwenden'),
       ('de', 'CLEAR', 'Zurücksetzen'),
       ('de', 'GROUPS', 'Gruppen'),
       ('de', 'GROUP', 'Gruppe'),
       ('de', 'NO_GROUP', 'Keine Gruppe'),
       ('de', 'NO_MEMBERS', 'Keine Mitglieder'),
       ('de', 'MANAGE_GROUPS', 'Gruppen verwalten'),
       ('de', 'ADD_GROUP', 'Gruppe hinzufügen'),
       ('de', 'EDIT_GROUP', 'Gruppe bearbeiten'),
       ('de', 'DELETE_GROUP', 'Gruppe löschen'),
       ('de', 'DELETE_GROUP_DESC', 'Möchtest du diese Gruppe wirklich entfernen? Die Kunden in dieser Gruppe werden dabei nicht gelöscht.'),
       ('de', 'GROUP_MEMBERS', 'Gruppenmitglieder'),
       ('de', 'ADD_MEMBERS_TO_GROUP', 'Mitglieder hinzufügen'),
       ('de', 'TOTAL_CUSTOMERS', 'Kunden'),
       ('de', 'SNACKBAR_NEW_GROUP_ADDED', 'Gruppe hinzugefügt'),
       ('de', 'SNACKBAR_GROUP_UPDATED', 'Gruppe aktualisiert'),
       ('de', 'SNACKBAR_DELETED_GROUP', 'Gruppe gelöscht'),
       ('de', 'MOVE_TO_GROUP', 'In Gruppe verschieben'),
       ('de', 'MOVE', 'Verschieben'),
       ('de', 'SELECTED', 'ausgewählt'),
       ('de', 'GROUPS_DRAG_DROP_HINT', 'Ziehe Kunden per Drag & Drop zwischen Gruppen, oder wähle mehrere aus, um sie auf einmal zu verschieben.'),
       ('de', 'EMPTY_LIBRARY_TITLE', 'Füge dein erstes Buch hinzu'),
       ('de', 'EMPTY_LIBRARY_DESC', 'Scanne eine ISBN oder füge ein Buch manuell hinzu, um deine Bibliothek aufzubauen.'),
       ('de', 'EMPTY_LOCATIONS_TITLE', 'Füge deinen ersten Standort hinzu'),
       ('de', 'EMPTY_LOCATIONS_DESC', 'Erstelle Regale, Räume oder Filialen, um zu organisieren, wo deine Bücher stehen.'),
       ('de', 'EMPTY_CUSTOMERS_TITLE', 'Füge deinen ersten Kunden hinzu'),
       ('de', 'EMPTY_CUSTOMERS_DESC', 'Füge Kunden hinzu, um mit dem Verleihen und Nachverfolgen deiner Bücher zu beginnen.'),
       ('de', 'EMPTY_CATEGORIES_TITLE', 'Füge deine erste Kategorie hinzu'),
       ('de', 'EMPTY_CATEGORIES_DESC', 'Erstelle Kategorien, um deine Bücher zu organisieren und einzuordnen.'),
       ('de', 'EMPTY_AUTHORS_TITLE', 'Füge deinen ersten Autor hinzu'),
       ('de', 'EMPTY_AUTHORS_DESC', 'Füge Autoren hinzu, um sie mit den Büchern in deiner Bibliothek zu verknüpfen.'),
       ('de', 'EMPTY_LAST_BOOKS_TITLE', 'Noch keine Bücher'),
       ('de', 'EMPTY_LAST_BOOKS_DESC', 'Bücher, die du hinzufügst, werden hier angezeigt.'),
       ('de', 'PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING', 'Dieses Konto ist als öffentliche Einrichtung registriert. Vermeide es, hier sensible persönliche Informationen einzugeben — verwende anstelle vollständiger Namen Schüler- oder Studentencodes bzw. IDs, die nur du zuordnen kannst.'),
       ('de', 'IMPORT', 'Importieren'),
       ('de', 'IMPORT_LIBRARY_DESC', 'Füge deiner Bibliothek über eine CSV-Datei in großer Zahl Bücher hinzu. Wähle die Herkunft der Datei aus und lade sie dann hoch — jede Zeile wird zu einem neuen Buch, und jedes Buch, das du bereits besitzt (erkannt anhand der ISBN oder, falls keine vorhanden ist, anhand des Titels), wird automatisch übersprungen.'),
       ('de', 'IMPORT_SELECT_ORIGIN', 'Importieren von'),
       ('de', 'IMPORT_ORIGIN_VAULTISSE', 'Vaultisse'),
       ('de', 'IMPORT_ORIGIN_VAULTISSE_DESC', 'Eine CSV-Datei nach Vaultisses eigener Vorlage'),
       ('de', 'IMPORT_ORIGIN_GOODREADS', 'Goodreads'),
       ('de', 'IMPORT_ORIGIN_GOODREADS_DESC', 'Deine aus Goodreads exportierte Bibliothek'),
       ('de', 'IMPORT_DROPZONE_TITLE', 'Klicke oder ziehe eine CSV-Datei per Drag & Drop hierher'),
       ('de', 'IMPORT_MAX_SIZE', 'Maximale Dateigröße: {maxSizeMb} MB'),
       ('de', 'IMPORT_FILE_TOO_LARGE', 'Diese Datei ist zu groß — die maximal zulässige Größe beträgt {maxSizeMb} MB'),
       ('de', 'IMPORT_ONLY_CSV_ALLOWED', 'Nur CSV-Dateien sind erlaubt'),
       ('de', 'IMPORT_DOWNLOAD_TEMPLATE', 'Vorlage herunterladen'),
       ('de', 'SNACKBAR_IMPORT_SUCCESS', 'Insgesamt importierte Bücher: {count}'),
       ('de', 'REMOVE', 'Entfernen'),
       ('de', 'VAULTS', 'Bibliotheken'),
       ('de', 'VAULTS_DESC', 'Eine Bibliothek kann mit anderen Personen geteilt werden. Wechsle zwischen den Bibliotheken, denen du angehörst, lade andere in deine ein und verwalte die Rollen der Mitglieder.'),
       ('de', 'VAULTS_EMPTY', 'Du gehörst noch keiner Bibliothek an'),
       ('de', 'VAULT_ACTIVE', 'Aktiv'),
       ('de', 'VAULT_SWITCH', 'Wechseln'),
       ('de', 'VAULT_MANAGE', 'Verwalten'),
       ('de', 'ADD_VAULT', 'Neue Bibliothek'),
       ('de', 'VAULT_SETTINGS', 'Einstellungen'),
       ('de', 'VAULT_INVITE', 'Einladungslink'),
       ('de', 'VAULT_INVITE_DESC', 'Jeder mit diesem Link kann darum bitten, dieser Bibliothek beizutreten. Du musst die Person freigeben, bevor sie etwas sehen oder hinzufügen kann.'),
       ('de', 'VAULT_MEMBERS', 'Mitglieder'),
       ('de', 'VAULT_YOU', 'Du'),
       ('de', 'VAULT_STATUS_PENDING', 'Ausstehend'),
       ('de', 'VAULT_STATUS_REJECTED', 'Abgelehnt'),
       ('de', 'VAULT_ROLE_FROM_SSO', 'Nach SSO-Gruppen'),
       ('de', 'VAULT_SSO_GROUPS', 'Hinzufügen per SSO-Gruppe'),
       ('de', 'VAULT_SSO_GROUPS_DESC', 'Mitglieder der hier aufgeführten SSO-Gruppen treten dieser Bibliothek bei der Anmeldung mit der zugeordneten Rolle bei (der höchsten, wenn mehrere passen) und werden entfernt, wenn sie die Gruppen verlassen. Wer noch Bücher ausgeliehen hat, wird stattdessen Eingeschränkt. Manuell hinzugefügte Mitglieder werden nie entfernt. Ohne Gruppen bleibt der Zugriff manuell.'),
       ('de', 'VAULT_SSO_GROUP_NAME', 'SSO-Gruppe'),
       ('de', 'VAULT_SSO_GROUP_ADD', 'Gruppe hinzufügen'),
       ('de', 'VAULT_MANAGED_BY_SSO', 'Von SSO verwaltet'),
       ('de', 'VAULT_LEAVE', 'Verlassen'),
       ('de', 'VAULT_LEAVE_DESC', 'Möchtest du diese Bibliothek wirklich verlassen? Du verlierst den Zugriff auf ihre Bücher und Daten, es sei denn, du wirst erneut eingeladen.'),
       ('de', 'VAULT_REMOVE_MEMBER', 'Mitglied entfernen'),
       ('de', 'VAULT_REMOVE_MEMBER_DESC', 'Möchtest du {name} wirklich aus dieser Bibliothek entfernen?'),
       ('de', 'DELETE_VAULT', 'Bibliothek löschen'),
       ('de', 'DELETE_VAULT_DESC', 'Möchtest du diese Bibliothek wirklich löschen? Dies kann nicht rückgängig gemacht werden. Falls sie noch Bücher, Kunden oder andere Inhalte enthält, wirst du gebeten, diese zuerst in eine andere Bibliothek zu verschieben.'),
       ('de', 'VAULT_JOIN_REQUEST', 'Beitritt anfragen'),
       ('de', 'VAULT_JOIN_REQUESTED', 'Anfrage gesendet. Ein Mitglied mit der Berechtigung zur Mitgliederverwaltung muss sie genehmigen, bevor du auf diese Bibliothek zugreifen kannst.'),
       ('de', 'VAULT_JOIN_INVALID', 'Dieser Einladungslink ist ungültig oder abgelaufen.'),
       ('de', 'SNACKBAR_VAULT_CREATED', 'Bibliothek erfolgreich erstellt'),
       ('de', 'SNACKBAR_VAULT_UPDATED', 'Bibliothek erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_VAULT_DELETED', 'Bibliothek erfolgreich gelöscht'),
       ('de', 'SNACKBAR_VAULT_SWITCHED', 'Aktive Bibliothek gewechselt'),
       ('de', 'SNACKBAR_VAULT_LEFT', 'Du hast die Bibliothek verlassen'),
       ('de', 'SNACKBAR_MEMBER_UPDATED', 'Mitglied erfolgreich aktualisiert'),
       ('de', 'SNACKBAR_MEMBER_REMOVED', 'Mitglied erfolgreich entfernt'),
       ('de', 'SNACKBAR_INVITE_LINK_COPIED', 'Einladungslink in die Zwischenablage kopiert'),
       ('de', 'BOOK_ADDED_BY', 'Hinzugefügt von'),
       ('de', 'VAULT_DELETE_ONLY_VAULT', 'Dies ist die einzige Bibliothek, der du angehörst - du kannst sie nicht löschen'),
       ('de', 'VAULT_TRANSFER_TITLE', 'Verschiebe zuerst den Inhalt'),
       ('de', 'VAULT_TRANSFER_DESC', 'Diese Bibliothek enthält noch Bücher, Kunden oder andere Inhalte. Wähle eine andere Bibliothek aus, in die alles verschoben werden soll, bevor du sie löschst.'),
       ('de', 'VAULT_TRANSFER_TARGET', 'Verschieben nach'),
       ('de', 'VAULT_TRANSFER_CONFIRM', 'Verschieben und löschen');

-- Optional SMTP: email verification (see EmailVerificationService.ts).
-- FALSE only while a new registration still has to confirm its address
-- (only when SMTP is configured). Existing accounts count as verified.
ALTER TABLE users ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE;

-- One pending verification link per user: a new registration (new_email NULL)
-- or an email change awaiting confirmation. Only the token's SHA-256 is stored.
CREATE TABLE user_email_verifications
(
    user_id    INT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    token_hash CHAR(64)     NOT NULL UNIQUE,
    new_email  VARCHAR(100),
    sent_at    TIMESTAMPTZ  NOT NULL,
    expires_at TIMESTAMPTZ  NOT NULL
);

INSERT INTO app_labels (language, code, text)
VALUES ('en', 'SNACKBAR_EMAIL_VERIFICATION_SENT', 'Check your new email address and follow the link to confirm the change'),
       ('ca', 'SNACKBAR_EMAIL_VERIFICATION_SENT', 'Revisa la nova adreça de correu i segueix l''enllaç per confirmar el canvi'),
       ('es', 'SNACKBAR_EMAIL_VERIFICATION_SENT', 'Revisa tu nueva dirección de correo y sigue el enlace para confirmar el cambio'),
       ('it', 'SNACKBAR_EMAIL_VERIFICATION_SENT', 'Controlla il nuovo indirizzo email e segui il link per confermare la modifica'),
       ('fr', 'SNACKBAR_EMAIL_VERIFICATION_SENT', 'Consulte ta nouvelle adresse e-mail et suis le lien pour confirmer le changement'),
       ('de', 'SNACKBAR_EMAIL_VERIFICATION_SENT', 'Prüfe deine neue E-Mail-Adresse und folge dem Link, um die Änderung zu bestätigen');

-- Inactive-account deletion (see InactivityService.ts): last use that doesn't
-- go through a session (OPDS), and when the deletion warning was sent.
ALTER TABLE users ADD COLUMN last_activity_date TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN deletion_warned_at TIMESTAMPTZ;

-- When this copy's barcode label was last printed (the label PDF generated);
-- NULL = never.
ALTER TABLE book_stocks ADD COLUMN label_printed_at TIMESTAMPTZ;

-- Lend/Return actions on book stock (issue #41).
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'LEND', 'Lend'),
       ('ca', 'LEND', 'Presta'),
       ('es', 'LEND', 'Prestar'),
       ('it', 'LEND', 'Presta'),
       ('fr', 'LEND', 'Prêter'),
       ('de', 'LEND', 'Verleihen'),
       ('en', 'LEND_BOOK', 'Lend this copy'),
       ('ca', 'LEND_BOOK', 'Presta aquest exemplar'),
       ('es', 'LEND_BOOK', 'Prestar este ejemplar'),
       ('it', 'LEND_BOOK', 'Presta questa copia'),
       ('fr', 'LEND_BOOK', 'Prêter cet exemplaire'),
       ('de', 'LEND_BOOK', 'Dieses Exemplar verleihen'),
       ('en', 'LENT_TO_NAME', 'Lent to {name}'),
       ('ca', 'LENT_TO_NAME', 'Prestat a {name}'),
       ('es', 'LENT_TO_NAME', 'Prestado a {name}'),
       ('it', 'LENT_TO_NAME', 'Prestato a {name}'),
       ('fr', 'LENT_TO_NAME', 'Prêté à {name}'),
       ('de', 'LENT_TO_NAME', 'Ausgeliehen an {name}');

-- Library card data. The uuid is what the card's barcode carries.
ALTER TABLE customers ADD COLUMN uuid UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE;
ALTER TABLE customers ADD COLUMN image BYTEA;
ALTER TABLE customers ADD COLUMN member_since DATE NOT NULL DEFAULT CURRENT_DATE;

-- What every card of a vault shows besides the customer's own data.
CREATE TABLE customer_card_settings
(
    vault_id     INT PRIMARY KEY REFERENCES vault (id) ON DELETE CASCADE,
    field1_label VARCHAR(30),
    field1_value VARCHAR(60),
    field2_label VARCHAR(30),
    field2_value VARCHAR(60),
    background   BYTEA
);

INSERT INTO app_labels (language, code, text)
VALUES ('en', 'CUSTOMER_CARD', 'Library card'),
       ('ca', 'CUSTOMER_CARD', 'Carnet de biblioteca'),
       ('es', 'CUSTOMER_CARD', 'Carné de biblioteca'),
       ('it', 'CUSTOMER_CARD', 'Tessera della biblioteca'),
       ('fr', 'CUSTOMER_CARD', 'Carte de bibliothèque'),
       ('de', 'CUSTOMER_CARD', 'Bibliotheksausweis'),
       ('en', 'CARD_SETUP', 'Card setup'),
       ('ca', 'CARD_SETUP', 'Configura el carnet'),
       ('es', 'CARD_SETUP', 'Configurar carné'),
       ('it', 'CARD_SETUP', 'Imposta tessera'),
       ('fr', 'CARD_SETUP', 'Configurer la carte'),
       ('de', 'CARD_SETUP', 'Ausweis einrichten'),
       ('en', 'CARD_SCAN', 'Scan card'),
       ('ca', 'CARD_SCAN', 'Escaneja carnet'),
       ('es', 'CARD_SCAN', 'Escanear carné'),
       ('it', 'CARD_SCAN', 'Scansiona tessera'),
       ('fr', 'CARD_SCAN', 'Scanner une carte'),
       ('de', 'CARD_SCAN', 'Ausweis scannen'),
       ('en', 'CARD_CODE', 'Card code'),
       ('ca', 'CARD_CODE', 'Codi del carnet'),
       ('es', 'CARD_CODE', 'Código del carné'),
       ('it', 'CARD_CODE', 'Codice tessera'),
       ('fr', 'CARD_CODE', 'Code de la carte'),
       ('de', 'CARD_CODE', 'Ausweiscode'),
       ('en', 'CARD_FIELD_LABEL', 'Field {number}: label'),
       ('ca', 'CARD_FIELD_LABEL', 'Camp {number}: etiqueta'),
       ('es', 'CARD_FIELD_LABEL', 'Campo {number}: etiqueta'),
       ('it', 'CARD_FIELD_LABEL', 'Campo {number}: etichetta'),
       ('fr', 'CARD_FIELD_LABEL', 'Champ {number} : libellé'),
       ('de', 'CARD_FIELD_LABEL', 'Feld {number}: Bezeichnung'),
       ('en', 'CARD_FIELD_VALUE', 'Field {number}: value'),
       ('ca', 'CARD_FIELD_VALUE', 'Camp {number}: valor'),
       ('es', 'CARD_FIELD_VALUE', 'Campo {number}: valor'),
       ('it', 'CARD_FIELD_VALUE', 'Campo {number}: valore'),
       ('fr', 'CARD_FIELD_VALUE', 'Champ {number} : valeur'),
       ('de', 'CARD_FIELD_VALUE', 'Feld {number}: Wert'),
       ('en', 'CARD_BACKGROUND', 'Background image'),
       ('ca', 'CARD_BACKGROUND', 'Imatge de fons'),
       ('es', 'CARD_BACKGROUND', 'Imagen de fondo'),
       ('it', 'CARD_BACKGROUND', 'Immagine di sfondo'),
       ('fr', 'CARD_BACKGROUND', 'Image de fond'),
       ('de', 'CARD_BACKGROUND', 'Hintergrundbild'),
       ('en', 'CARD_PHOTO', 'Photo'),
       ('ca', 'CARD_PHOTO', 'Fotografia'),
       ('es', 'CARD_PHOTO', 'Fotografía'),
       ('it', 'CARD_PHOTO', 'Fotografia'),
       ('fr', 'CARD_PHOTO', 'Photo'),
       ('de', 'CARD_PHOTO', 'Foto'),
       ('en', 'CARD_MEMBER_SINCE', 'Member since'),
       ('ca', 'CARD_MEMBER_SINCE', 'Soci des de'),
       ('es', 'CARD_MEMBER_SINCE', 'Socio desde'),
       ('it', 'CARD_MEMBER_SINCE', 'Iscritto dal'),
       ('fr', 'CARD_MEMBER_SINCE', 'Membre depuis'),
       ('de', 'CARD_MEMBER_SINCE', 'Mitglied seit'),
       ('en', 'CARD_DOWNLOAD', 'Download card (PDF)'),
       ('ca', 'CARD_DOWNLOAD', 'Descarrega el carnet (PDF)'),
       ('es', 'CARD_DOWNLOAD', 'Descargar carné (PDF)'),
       ('it', 'CARD_DOWNLOAD', 'Scarica tessera (PDF)'),
       ('fr', 'CARD_DOWNLOAD', 'Télécharger la carte (PDF)'),
       ('de', 'CARD_DOWNLOAD', 'Ausweis herunterladen (PDF)'),
       ('en', 'CARD_LEND_SCAN', 'Scan a book to lend it'),
       ('ca', 'CARD_LEND_SCAN', 'Escaneja un llibre per prestar-lo'),
       ('es', 'CARD_LEND_SCAN', 'Escanea un libro para prestarlo'),
       ('it', 'CARD_LEND_SCAN', 'Scansiona un libro per prestarlo'),
       ('fr', 'CARD_LEND_SCAN', 'Scanne un livre pour le prêter'),
       ('de', 'CARD_LEND_SCAN', 'Buch zum Verleihen scannen'),
       ('en', 'SNACKBAR_CARD_SAVED', 'Card saved'),
       ('ca', 'SNACKBAR_CARD_SAVED', 'Carnet desat'),
       ('es', 'SNACKBAR_CARD_SAVED', 'Carné guardado'),
       ('it', 'SNACKBAR_CARD_SAVED', 'Tessera salvata'),
       ('fr', 'SNACKBAR_CARD_SAVED', 'Carte enregistrée'),
       ('de', 'SNACKBAR_CARD_SAVED', 'Ausweis gespeichert'),
       ('en', 'SNACKBAR_BOOK_LENT', 'Book lent'),
       ('ca', 'SNACKBAR_BOOK_LENT', 'Llibre prestat'),
       ('es', 'SNACKBAR_BOOK_LENT', 'Libro prestado'),
       ('it', 'SNACKBAR_BOOK_LENT', 'Libro prestato'),
       ('fr', 'SNACKBAR_BOOK_LENT', 'Livre prêté'),
       ('de', 'SNACKBAR_BOOK_LENT', 'Buch verliehen');

-- "Loan a book" dialog of the loans page.
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'LOAN_A_BOOK', 'Loan a book'),
       ('ca', 'LOAN_A_BOOK', 'Presta un llibre'),
       ('es', 'LOAN_A_BOOK', 'Prestar un libro'),
       ('it', 'LOAN_A_BOOK', 'Presta un libro'),
       ('fr', 'LOAN_A_BOOK', 'Prêter un livre'),
       ('de', 'LOAN_A_BOOK', 'Buch verleihen'),
       ('en', 'LOAN_CUSTOMER_FIELD', 'Select a customer or scan their card'),
       ('ca', 'LOAN_CUSTOMER_FIELD', 'Selecciona un client o escaneja el seu carnet'),
       ('es', 'LOAN_CUSTOMER_FIELD', 'Selecciona un cliente o escanea su carnet'),
       ('it', 'LOAN_CUSTOMER_FIELD', 'Seleziona un cliente o scansiona la sua tessera'),
       ('fr', 'LOAN_CUSTOMER_FIELD', 'Choisis un client ou scanne sa carte'),
       ('de', 'LOAN_CUSTOMER_FIELD', 'Kunden wählen oder Ausweis scannen'),
       ('en', 'LOAN_BOOK_FIELD', 'Search a book or scan its label'),
       ('ca', 'LOAN_BOOK_FIELD', 'Cerca un llibre o escaneja la seva etiqueta'),
       ('es', 'LOAN_BOOK_FIELD', 'Busca un libro o escanea su etiqueta'),
       ('it', 'LOAN_BOOK_FIELD', 'Cerca un libro o scansiona la sua etichetta'),
       ('fr', 'LOAN_BOOK_FIELD', 'Cherche un livre ou scanne son étiquette'),
       ('de', 'LOAN_BOOK_FIELD', 'Buch suchen oder Etikett scannen'),
       ('en', 'LOAN_NO_AVAILABLE_COPY', 'No available copy found'),
       ('ca', 'LOAN_NO_AVAILABLE_COPY', 'No s’ha trobat cap exemplar disponible'),
       ('es', 'LOAN_NO_AVAILABLE_COPY', 'No se ha encontrado ningún ejemplar disponible'),
       ('it', 'LOAN_NO_AVAILABLE_COPY', 'Nessuna copia disponibile trovata'),
       ('fr', 'LOAN_NO_AVAILABLE_COPY', 'Aucun exemplaire disponible trouvé'),
       ('de', 'LOAN_NO_AVAILABLE_COPY', 'Kein verfügbares Exemplar gefunden');

-- Add all unprinted stock labels to the print queue.
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'PRINT_ADD_PENDING', 'Add unprinted labels'),
       ('ca', 'PRINT_ADD_PENDING', 'Afegeix les etiquetes no impreses'),
       ('es', 'PRINT_ADD_PENDING', 'Añadir etiquetas sin imprimir'),
       ('it', 'PRINT_ADD_PENDING', 'Aggiungi etichette non stampate'),
       ('fr', 'PRINT_ADD_PENDING', 'Ajouter les étiquettes non imprimées'),
       ('de', 'PRINT_ADD_PENDING', 'Ungedruckte Etiketten hinzufügen'),
       ('en', 'SNACKBAR_NO_PENDING_LABELS', 'No labels pending to print'),
       ('ca', 'SNACKBAR_NO_PENDING_LABELS', 'No hi ha etiquetes pendents d’imprimir'),
       ('es', 'SNACKBAR_NO_PENDING_LABELS', 'No hay etiquetas pendientes de imprimir'),
       ('it', 'SNACKBAR_NO_PENDING_LABELS', 'Nessuna etichetta da stampare'),
       ('fr', 'SNACKBAR_NO_PENDING_LABELS', 'Aucune étiquette à imprimer'),
       ('de', 'SNACKBAR_NO_PENDING_LABELS', 'Keine Etiketten ausstehend'),
       ('en', 'SNACKBAR_PENDING_LABELS_ADDED', 'Labels added to the queue: {count}'),
       ('ca', 'SNACKBAR_PENDING_LABELS_ADDED', 'Etiquetes afegides a la cua: {count}'),
       ('es', 'SNACKBAR_PENDING_LABELS_ADDED', 'Etiquetas añadidas a la cola: {count}'),
       ('it', 'SNACKBAR_PENDING_LABELS_ADDED', 'Etichette aggiunte alla coda: {count}'),
       ('fr', 'SNACKBAR_PENDING_LABELS_ADDED', 'Étiquettes ajoutées à la file : {count}'),
       ('de', 'SNACKBAR_PENDING_LABELS_ADDED', 'Etiketten zur Warteschlange hinzugefügt: {count}'),
       ('en', 'SNACKBAR_PENDING_LABELS_MORE', 'Labels added: {count}. Print them, then add again: {remaining} more pending'),
       ('ca', 'SNACKBAR_PENDING_LABELS_MORE', 'Etiquetes afegides: {count}. Imprimeix-les i torna a afegir: en queden {remaining}'),
       ('es', 'SNACKBAR_PENDING_LABELS_MORE', 'Etiquetas añadidas: {count}. Imprímelas y vuelve a añadir: quedan {remaining}'),
       ('it', 'SNACKBAR_PENDING_LABELS_MORE', 'Etichette aggiunte: {count}. Stampale e aggiungi di nuovo: ne restano {remaining}'),
       ('fr', 'SNACKBAR_PENDING_LABELS_MORE', 'Étiquettes ajoutées : {count}. Imprime-les puis ajoute à nouveau : il en reste {remaining}'),
       ('de', 'SNACKBAR_PENDING_LABELS_MORE', 'Hinzugefügt: {count}. Drucken und erneut hinzufügen: noch {remaining} ausstehend');

-- ============================================================
-- v1.3.9: optional admin portal (see assets/db/upgrade/1.3.9.sql)
-- ============================================================

-- ============================================================
-- Settings edited from the admin portal instead of env vars
-- ============================================================

-- One row per overridden setting. `key` is the env var name it overrides (SMTP_HOST,
-- REGISTRATION_ENABLED, ...). Secrets are stored encrypted ("enc:v1:...", see
-- server/src/admin/services/SettingsCrypto.ts), never in clear text.
CREATE TABLE app_settings
(
    key        VARCHAR(80) PRIMARY KEY,
    value      TEXT        NOT NULL,
    is_secret  BOOLEAN     NOT NULL DEFAULT FALSE,
    updated_by INT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Admin accounts - deliberately NOT rows of `users`
-- ============================================================

-- Operators of the installation. A separate table, cookie and JWT audience from the
-- regular users, so a bug in the user API can never grant admin rights.
-- role: 'superadmin' can change things, 'readonly' can only look.
CREATE TABLE admin_users
(
    id                 SERIAL PRIMARY KEY,
    email              VARCHAR(100) UNIQUE NOT NULL,
    name               VARCHAR(100)        NOT NULL,
    password           TEXT                NOT NULL,
    role               VARCHAR(12)         NOT NULL DEFAULT 'superadmin' CHECK (role IN ('superadmin', 'readonly')),
    disabled           BOOLEAN             NOT NULL DEFAULT FALSE,
    -- TRUE for the generated first admin and for admins created by another admin: the console makes
    -- them choose their own password before anything else.
    must_change_password BOOLEAN           NOT NULL DEFAULT FALSE,
    -- Whether this admin gets the portal's notification emails (new accounts to approve, problems, ...).
    notify_email       BOOLEAN             NOT NULL DEFAULT TRUE,
    token_version      INT                 NOT NULL DEFAULT 0,
    -- Two-factor auth is mandatory: an admin without totp_enabled must enrol at first login.
    totp_secret        TEXT,
    totp_enabled       BOOLEAN             NOT NULL DEFAULT FALSE,
    totp_last_used_step BIGINT,
    -- SHA-256 hex of each unused one-time backup code.
    backup_code_hashes TEXT[]              NOT NULL DEFAULT '{}',
    failed_login_count SMALLINT            NOT NULL DEFAULT 0,
    lockout_until      TIMESTAMPTZ,
    last_login_date    TIMESTAMPTZ,
    -- Periodic review of who has admin access (ISO/IEC 27001 A.5.18): when an admin last confirmed this account
    -- still needs its access, and who did.
    access_reviewed_at TIMESTAMPTZ,
    access_reviewed_by INT,
    -- Password lifetime: when it was last set, the hashes of the last five (so they can't be reused) and the day an
    -- expiry reminder was last emailed (at most one a day).
    password_changed_at TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    password_history   TEXT[]          NOT NULL DEFAULT '{}',
    password_warned_on DATE,
    created_date       TIMESTAMPTZ         NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_sessions
(
    id             SERIAL PRIMARY KEY,
    admin_id       INT         NOT NULL REFERENCES admin_users (id) ON DELETE CASCADE,
    session_key    TEXT        NOT NULL UNIQUE,
    user_agent     TEXT,
    ip_address     VARCHAR(45),
    created_date   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_seen_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_date   TIMESTAMPTZ,
    -- Dangerous actions need a fresh password + TOTP check (POST /auth/reauth); this is
    -- until when this session counts as freshly verified.
    reauth_until   TIMESTAMPTZ
);
CREATE INDEX idx_admin_sessions_admin ON admin_sessions (admin_id);

ALTER TABLE app_settings
    ADD CONSTRAINT app_settings_updated_by_fk FOREIGN KEY (updated_by) REFERENCES admin_users (id) ON DELETE SET NULL;

-- ============================================================
-- Admin audit log - append only
-- ============================================================

-- What every admin did. admin_email is a snapshot so the trail survives deleting the admin.
-- A trigger rejects UPDATE/DELETE/TRUNCATE: not even an admin can rewrite history from the portal.
CREATE TABLE admin_audit_log
(
    id           BIGSERIAL PRIMARY KEY,
    admin_id     INT,
    admin_email  VARCHAR(100),
    action       VARCHAR(60) NOT NULL,
    entity_type  VARCHAR(30),
    entity_id    INT,
    entity_label VARCHAR(150),
    metadata     JSONB       NOT NULL DEFAULT '{}',
    ip_address   VARCHAR(45),
    created_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_admin_audit_log_created ON admin_audit_log (created_date DESC);

CREATE FUNCTION admin_audit_log_append_only() RETURNS trigger AS
$$
BEGIN
    -- Entries are never changed. The only way one leaves is the retention job (Data retention page), which says so
    -- for its own transaction, and only for an entry older than 90 days: nobody can quietly erase recent history.
    IF TG_OP = 'DELETE' THEN
        IF current_setting('vaultisse.audit_retention', true) = 'on' AND OLD.created_date < CURRENT_TIMESTAMP - INTERVAL '90 days' THEN
            RETURN OLD;
        END IF;
    END IF;
    RAISE EXCEPTION 'admin_audit_log is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admin_audit_log_no_change
    BEFORE UPDATE OR DELETE ON admin_audit_log
    FOR EACH ROW EXECUTE FUNCTION admin_audit_log_append_only();
CREATE TRIGGER trg_admin_audit_log_no_truncate
    BEFORE TRUNCATE ON admin_audit_log
    FOR EACH STATEMENT EXECUTE FUNCTION admin_audit_log_append_only();

-- ============================================================
-- Security events and IP blocking
-- ============================================================

-- Aggregated per (type, ip, minute) so a flood of requests is one row, not a million.
-- Types: rate_limited, login_failed, login_locked, admin_login_failed, blocked_ip_hit.
CREATE TABLE security_events
(
    type       VARCHAR(30)  NOT NULL,
    ip_address VARCHAR(45)  NOT NULL,
    bucket     TIMESTAMPTZ  NOT NULL,
    count      INT          NOT NULL DEFAULT 1,
    user_agent TEXT,
    last_path  VARCHAR(200),
    detail     VARCHAR(200),
    PRIMARY KEY (type, ip_address, bucket)
);
CREATE INDEX idx_security_events_bucket ON security_events (bucket DESC);

CREATE TABLE blocked_ips
(
    ip_address   VARCHAR(45) PRIMARY KEY,
    reason       VARCHAR(200),
    blocked_by   INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- NULL = until unblocked by hand.
    expires_at   TIMESTAMPTZ,
    -- TRUE when the portal blocked it by itself after too many failed logins.
    automatic    BOOLEAN     NOT NULL DEFAULT FALSE
);

-- ============================================================
-- Deleting accounts and vaults with a grace period
-- ============================================================

-- A delete from the portal first locks the account/vault out and only really deletes
-- it once execute_after has passed, so a mistake can be cancelled.
CREATE TABLE scheduled_deletions
(
    id            SERIAL PRIMARY KEY,
    entity_type   VARCHAR(10)  NOT NULL CHECK (entity_type IN ('user', 'vault')),
    entity_id     INT          NOT NULL,
    entity_label  VARCHAR(150) NOT NULL,
    requested_by  INT REFERENCES admin_users (id) ON DELETE SET NULL,
    requested_at  TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    execute_after TIMESTAMPTZ  NOT NULL,
    cancelled_at  TIMESTAMPTZ,
    executed_at   TIMESTAMPTZ,
    last_error    TEXT
);
-- At most one open deletion per entity.
CREATE UNIQUE INDEX idx_scheduled_deletions_open
    ON scheduled_deletions (entity_type, entity_id) WHERE cancelled_at IS NULL AND executed_at IS NULL;

-- ============================================================
-- Account and vault state set from the portal
-- ============================================================

-- Why an account is disabled: 'pending_approval' (new registration waiting for an admin),
-- 'pending_deletion' (deletion scheduled), 'admin' (suspended by an admin). NULL on
-- accounts disabled before this column existed.
ALTER TABLE users ADD COLUMN disabled_reason VARCHAR(20);
UPDATE users SET disabled_reason = 'pending_approval' WHERE disabled = TRUE AND last_login_date IS NULL;

-- A suspended vault resolves to nothing for its members (see AuthRepository).
ALTER TABLE vault ADD COLUMN suspended_at TIMESTAMPTZ;
ALTER TABLE vault ADD COLUMN suspended_reason VARCHAR(20);

-- ============================================================
-- Plans and quotas (only enforced while the portal is enabled)
-- ============================================================

-- A NULL limit means unlimited. A vault with no plan uses the default plan, if any.
CREATE TABLE plans
(
    id             SERIAL PRIMARY KEY,
    code           VARCHAR(30) UNIQUE NOT NULL,
    name           VARCHAR(60)        NOT NULL,
    max_books      INT CHECK (max_books IS NULL OR max_books >= 0),
    max_members    INT CHECK (max_members IS NULL OR max_members >= 1),
    max_storage_mb INT CHECK (max_storage_mb IS NULL OR max_storage_mb >= 0),
    is_default     BOOLEAN            NOT NULL DEFAULT FALSE,
    created_date   TIMESTAMPTZ        NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_plans_single_default ON plans (is_default) WHERE is_default;

ALTER TABLE vault ADD COLUMN plan_id INT REFERENCES plans (id) ON DELETE SET NULL;

-- ============================================================
-- Log of emails sent to users (shown in the admin portal)
-- ============================================================

-- Who was mailed, what subject, and whether the SMTP server accepted it. The message body is
-- deliberately NOT stored: it carries verification links.
CREATE TABLE mail_log
(
    id           BIGSERIAL PRIMARY KEY,
    to_address   VARCHAR(255) NOT NULL,
    subject      VARCHAR(255) NOT NULL,
    status       VARCHAR(10)  NOT NULL CHECK (status IN ('sent', 'failed')),
    error        TEXT,
    created_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_mail_log_created ON mail_log (created_date DESC);

-- ============================================================
-- Instance identity
-- ============================================================

-- The installation's random id (INSTANCE_UUID) is deliberately NOT created here: the server creates it the
-- first time it starts, and that moment is how it knows this is a new installation (see
-- SettingsRepository.createInstanceUuidIfMissing). Upgrades from 1.3.9 on already have it (upgrade/1.3.9.sql).

-- ============================================================
-- Notifications sent to admins (shown in the admin portal)
-- ============================================================

-- What the portal told its admins by email and how it went. 'skipped' = nothing was sent (email not
-- configured, or no admin subscribed). dedupe_key stops the same alert from being sent over and over.
CREATE TABLE admin_notifications
(
    id           BIGSERIAL PRIMARY KEY,
    type         VARCHAR(30)  NOT NULL,
    subject      VARCHAR(200) NOT NULL,
    recipients   INT          NOT NULL DEFAULT 0,
    status       VARCHAR(10)  NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
    detail       TEXT,
    dedupe_key   VARCHAR(100),
    created_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_admin_notifications_created ON admin_notifications (created_date DESC);
CREATE INDEX idx_admin_notifications_dedupe ON admin_notifications (dedupe_key, created_date DESC);

-- ============================================================
-- Announcements, broadcast emails
-- ============================================================

-- Banners shown to every user of the app (maintenance windows, news). Shown while enabled and between
-- starts_at and ends_at. (Maintenance mode itself is a plain row in app_settings.)
CREATE TABLE announcements
(
    id           SERIAL PRIMARY KEY,
    message      VARCHAR(500) NOT NULL,
    level        VARCHAR(10)  NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'warning', 'critical')),
    starts_at    TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ends_at      TIMESTAMPTZ,
    enabled      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_by   INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Emails an admin sent to the users, and how the sending went. The message text is kept so the history
-- shows exactly what people received.
CREATE TABLE broadcasts
(
    id           SERIAL PRIMARY KEY,
    subject      VARCHAR(200) NOT NULL,
    body         TEXT         NOT NULL,
    audience     VARCHAR(30)  NOT NULL,
    recipients   INT          NOT NULL,
    sent         INT          NOT NULL DEFAULT 0,
    failed       INT          NOT NULL DEFAULT 0,
    status       VARCHAR(12)  NOT NULL DEFAULT 'sending' CHECK (status IN ('sending', 'done', 'cancelled', 'interrupted')),
    created_by   INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    finished_at  TIMESTAMPTZ
);

-- ============================================================
-- Compliance (ISO/IEC 27001, GDPR, ...): evidence kept next to the live checks
-- ============================================================

-- What a person recorded about one control of the compliance catalogue (the catalogue itself lives in code):
-- who owns it, its status when it can't be measured by the portal, the evidence and the next review.
CREATE TABLE compliance_controls
(
    control_id     VARCHAR(40) PRIMARY KEY,
    status         VARCHAR(16) CHECK (status IN ('implemented', 'partial', 'planned', 'not_applicable')),
    owner          VARCHAR(100),
    justification  TEXT,
    evidence_url   VARCHAR(500),
    reviewed_at    TIMESTAMPTZ,
    reviewed_by    INT REFERENCES admin_users (id) ON DELETE SET NULL,
    next_review_at DATE
);

-- Registers an ISMS needs: policies and procedures, suppliers, risks and assets, one row each.
CREATE TABLE compliance_register
(
    id             SERIAL PRIMARY KEY,
    kind           VARCHAR(10)  NOT NULL CHECK (kind IN ('policy', 'supplier', 'risk', 'asset')),
    title          VARCHAR(200) NOT NULL,
    owner          VARCHAR(100),
    status         VARCHAR(12)  NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'retired')),
    -- Risk level for a risk, criticality for a supplier or asset.
    rating         VARCHAR(8) CHECK (rating IN ('low', 'medium', 'high')),
    version        VARCHAR(20),
    details        TEXT,
    reference_url  VARCHAR(500),
    approved_at    DATE,
    next_review_at DATE,
    created_by     INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date   TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_date   TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_compliance_register_kind ON compliance_register (kind);

-- Security incidents (ISO/IEC 27001 A.5.24-A.5.28; GDPR art. 33 asks to notify a personal-data breach within 72 hours).
CREATE TABLE security_incidents
(
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(200) NOT NULL,
    severity         VARCHAR(8)   NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status           VARCHAR(12)  NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'contained', 'resolved', 'closed')),
    detected_at      TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at      TIMESTAMPTZ,
    description      TEXT,
    actions          TEXT,
    lessons          TEXT,
    personal_data    BOOLEAN      NOT NULL DEFAULT FALSE,
    authority_notified_at TIMESTAMPTZ,
    users_notified_at     TIMESTAMPTZ,
    created_by       INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date     TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Support notes, data requests and webhooks of the admin portal
-- ============================================================

-- Private notes and tags admins keep on accounts ("VIP", "abuse warning", ...). Never shown to the user.
CREATE TABLE account_notes
(
    id           SERIAL PRIMARY KEY,
    user_id      INT         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    body         TEXT        NOT NULL,
    created_by   INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_account_notes_user ON account_notes (user_id);

CREATE TABLE account_tags
(
    user_id      INT         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    tag          VARCHAR(30) NOT NULL,
    created_by   INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, tag)
);
CREATE INDEX idx_account_tags_tag ON account_tags (tag);

-- GDPR requests from the people the app holds data about (art. 15 access, art. 17 erasure). The answer is due
-- within one month (art. 12(3)), extendable once by up to two more months for complex requests. The request
-- stays on record after the account is erased: that record is the proof it was answered.
CREATE TABLE data_requests
(
    id               SERIAL PRIMARY KEY,
    kind             VARCHAR(10)  NOT NULL CHECK (kind IN ('access', 'erasure')),
    user_id          INT REFERENCES users (id) ON DELETE SET NULL,
    subject_name     VARCHAR(100),
    subject_email    VARCHAR(100) NOT NULL,
    received_at      TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    due_at           TIMESTAMPTZ  NOT NULL,
    extended_at      TIMESTAMPTZ,
    extension_reason TEXT,
    status           VARCHAR(12)  NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'processing', 'completed', 'rejected')),
    completed_at     TIMESTAMPTZ,
    resolution       TEXT,
    notes            TEXT,
    created_by       INT REFERENCES admin_users (id) ON DELETE SET NULL,
    handled_by       INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date     TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_data_requests_status ON data_requests (status, due_at);

-- Where the portal sends events (Slack, Discord, Telegram or any URL). `target` holds the secret part
-- (webhook URL, bot token, signing secret) encrypted like the other secrets of the portal.
CREATE TABLE webhooks
(
    id           SERIAL PRIMARY KEY,
    name         VARCHAR(60)  NOT NULL,
    kind         VARCHAR(10)  NOT NULL CHECK (kind IN ('slack', 'discord', 'telegram', 'generic')),
    target       TEXT         NOT NULL,
    events       TEXT[]       NOT NULL DEFAULT '{}',
    enabled      BOOLEAN      NOT NULL DEFAULT TRUE,
    last_status  VARCHAR(10),
    last_error   TEXT,
    last_at      TIMESTAMPTZ,
    created_by   INT REFERENCES admin_users (id) ON DELETE SET NULL,
    created_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE webhook_deliveries
(
    id           BIGSERIAL PRIMARY KEY,
    webhook_id   INT          NOT NULL REFERENCES webhooks (id) ON DELETE CASCADE,
    event        VARCHAR(40)  NOT NULL,
    status       VARCHAR(10)  NOT NULL CHECK (status IN ('sent', 'failed')),
    http_status  INT,
    error        TEXT,
    created_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_webhook_deliveries_hook ON webhook_deliveries (webhook_id, created_date DESC);

-- ============================================================
-- Background jobs of the admin portal
-- ============================================================

-- One row per run of a background job (hourly clean-ups, reminders, deletions, ...), scheduled or started by an admin.
CREATE TABLE job_runs
(
    id          BIGSERIAL PRIMARY KEY,
    job_id      VARCHAR(40)  NOT NULL,
    trigger     VARCHAR(10)  NOT NULL CHECK (trigger IN ('schedule', 'manual')),
    status      VARCHAR(10)  NOT NULL CHECK (status IN ('ok', 'failed')),
    message     TEXT,
    started_at  TIMESTAMPTZ  NOT NULL,
    finished_at TIMESTAMPTZ  NOT NULL,
    run_by      INT REFERENCES admin_users (id) ON DELETE SET NULL
);
CREATE INDEX idx_job_runs_job ON job_runs (job_id, started_at DESC);

-- Additional library search sort labels (v1.3.12).
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'SORT_AUTHOR_LAST_NAME_ASC', 'Author last name (A-Z)'),
       ('en', 'SORT_AUTHOR_LAST_NAME_DESC', 'Author last name (Z-A)'),
       ('en', 'SORT_PUBLISHED_NEWEST', 'Publication date (newest first)'),
       ('en', 'SORT_PUBLISHED_OLDEST', 'Publication date (oldest first)'),
       ('en', 'SORT_PUBLISHER_ASC', 'Publisher (A-Z)'),
       ('en', 'SORT_PUBLISHER_DESC', 'Publisher (Z-A)'),
       ('en', 'SORT_PAGES_ASC', 'Page count (fewest first)'),
       ('en', 'SORT_PAGES_DESC', 'Page count (most first)'),
       ('en', 'SORT_CATEGORY_ASC', 'Category (A-Z)'),
       ('en', 'SORT_CATEGORY_DESC', 'Category (Z-A)'),
       ('ca', 'SORT_AUTHOR_LAST_NAME_ASC', 'Cognom de l''autor (A-Z)'),
       ('ca', 'SORT_AUTHOR_LAST_NAME_DESC', 'Cognom de l''autor (Z-A)'),
       ('ca', 'SORT_PUBLISHED_NEWEST', 'Data de publicació (més recents primer)'),
       ('ca', 'SORT_PUBLISHED_OLDEST', 'Data de publicació (més antics primer)'),
       ('ca', 'SORT_PUBLISHER_ASC', 'Editorial (A-Z)'),
       ('ca', 'SORT_PUBLISHER_DESC', 'Editorial (Z-A)'),
       ('ca', 'SORT_PAGES_ASC', 'Nombre de pàgines (menys primer)'),
       ('ca', 'SORT_PAGES_DESC', 'Nombre de pàgines (més primer)'),
       ('ca', 'SORT_CATEGORY_ASC', 'Categoria (A-Z)'),
       ('ca', 'SORT_CATEGORY_DESC', 'Categoria (Z-A)'),
       ('es', 'SORT_AUTHOR_LAST_NAME_ASC', 'Apellido del autor (A-Z)'),
       ('es', 'SORT_AUTHOR_LAST_NAME_DESC', 'Apellido del autor (Z-A)'),
       ('es', 'SORT_PUBLISHED_NEWEST', 'Fecha de publicación (más recientes primero)'),
       ('es', 'SORT_PUBLISHED_OLDEST', 'Fecha de publicación (más antiguos primero)'),
       ('es', 'SORT_PUBLISHER_ASC', 'Editorial (A-Z)'),
       ('es', 'SORT_PUBLISHER_DESC', 'Editorial (Z-A)'),
       ('es', 'SORT_PAGES_ASC', 'Número de páginas (menos primero)'),
       ('es', 'SORT_PAGES_DESC', 'Número de páginas (más primero)'),
       ('es', 'SORT_CATEGORY_ASC', 'Categoría (A-Z)'),
       ('es', 'SORT_CATEGORY_DESC', 'Categoría (Z-A)'),
       ('it', 'SORT_AUTHOR_LAST_NAME_ASC', 'Cognome dell''autore (A-Z)'),
       ('it', 'SORT_AUTHOR_LAST_NAME_DESC', 'Cognome dell''autore (Z-A)'),
       ('it', 'SORT_PUBLISHED_NEWEST', 'Data di pubblicazione (più recenti prima)'),
       ('it', 'SORT_PUBLISHED_OLDEST', 'Data di pubblicazione (più vecchi prima)'),
       ('it', 'SORT_PUBLISHER_ASC', 'Editore (A-Z)'),
       ('it', 'SORT_PUBLISHER_DESC', 'Editore (Z-A)'),
       ('it', 'SORT_PAGES_ASC', 'Numero di pagine (meno prima)'),
       ('it', 'SORT_PAGES_DESC', 'Numero di pagine (più prima)'),
       ('it', 'SORT_CATEGORY_ASC', 'Categoria (A-Z)'),
       ('it', 'SORT_CATEGORY_DESC', 'Categoria (Z-A)'),
       ('fr', 'SORT_AUTHOR_LAST_NAME_ASC', 'Nom de famille de l''auteur (A-Z)'),
       ('fr', 'SORT_AUTHOR_LAST_NAME_DESC', 'Nom de famille de l''auteur (Z-A)'),
       ('fr', 'SORT_PUBLISHED_NEWEST', 'Date de publication (plus récent d''abord)'),
       ('fr', 'SORT_PUBLISHED_OLDEST', 'Date de publication (plus ancien d''abord)'),
       ('fr', 'SORT_PUBLISHER_ASC', 'Éditeur (A-Z)'),
       ('fr', 'SORT_PUBLISHER_DESC', 'Éditeur (Z-A)'),
       ('fr', 'SORT_PAGES_ASC', 'Nombre de pages (moins d''abord)'),
       ('fr', 'SORT_PAGES_DESC', 'Nombre de pages (plus d''abord)'),
       ('fr', 'SORT_CATEGORY_ASC', 'Catégorie (A-Z)'),
       ('fr', 'SORT_CATEGORY_DESC', 'Catégorie (Z-A)'),
       ('de', 'SORT_AUTHOR_LAST_NAME_ASC', 'Nachname des Autors (A-Z)'),
       ('de', 'SORT_AUTHOR_LAST_NAME_DESC', 'Nachname des Autors (Z-A)'),
       ('de', 'SORT_PUBLISHED_NEWEST', 'Veröffentlichungsdatum (neueste zuerst)'),
       ('de', 'SORT_PUBLISHED_OLDEST', 'Veröffentlichungsdatum (älteste zuerst)'),
       ('de', 'SORT_PUBLISHER_ASC', 'Verlag (A-Z)'),
       ('de', 'SORT_PUBLISHER_DESC', 'Verlag (Z-A)'),
       ('de', 'SORT_PAGES_ASC', 'Seitenzahl (wenigste zuerst)'),
       ('de', 'SORT_PAGES_DESC', 'Seitenzahl (meiste zuerst)'),
       ('de', 'SORT_CATEGORY_ASC', 'Kategorie (A-Z)'),
       ('de', 'SORT_CATEGORY_DESC', 'Kategorie (Z-A)');

-- Labels for the new library search filters.
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'HAS_EBOOK_FILTER', 'Has ebook'),
       ('en', 'PUBLICATION_YEAR_FILTER', 'Publication year'),
       ('en', 'YEAR_FROM', 'From year'),
       ('en', 'YEAR_TO', 'To year'),
       ('en', 'AUTHOR_FILTER', 'Author'),
       ('ca', 'HAS_EBOOK_FILTER', 'Amb llibre electrònic'),
       ('ca', 'PUBLICATION_YEAR_FILTER', 'Any de publicació'),
       ('ca', 'YEAR_FROM', 'Des de l''any'),
       ('ca', 'YEAR_TO', 'Fins a l''any'),
       ('ca', 'AUTHOR_FILTER', 'Autor'),
       ('es', 'HAS_EBOOK_FILTER', 'Con libro electrónico'),
       ('es', 'PUBLICATION_YEAR_FILTER', 'Año de publicación'),
       ('es', 'YEAR_FROM', 'Desde el año'),
       ('es', 'YEAR_TO', 'Hasta el año'),
       ('es', 'AUTHOR_FILTER', 'Autor'),
       ('it', 'HAS_EBOOK_FILTER', 'Con ebook'),
       ('it', 'PUBLICATION_YEAR_FILTER', 'Anno di pubblicazione'),
       ('it', 'YEAR_FROM', 'Dall''anno'),
       ('it', 'YEAR_TO', 'All''anno'),
       ('it', 'AUTHOR_FILTER', 'Autore'),
       ('fr', 'HAS_EBOOK_FILTER', 'Avec livre numérique'),
       ('fr', 'PUBLICATION_YEAR_FILTER', 'Année de publication'),
       ('fr', 'YEAR_FROM', 'De l''année'),
       ('fr', 'YEAR_TO', 'À l''année'),
       ('fr', 'AUTHOR_FILTER', 'Auteur'),
       ('de', 'HAS_EBOOK_FILTER', 'Mit E-Book'),
       ('de', 'PUBLICATION_YEAR_FILTER', 'Erscheinungsjahr'),
       ('de', 'YEAR_FROM', 'Ab Jahr'),
       ('de', 'YEAR_TO', 'Bis Jahr'),
       ('de', 'AUTHOR_FILTER', 'Autor');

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

-- Show whether each copy's label was printed (and when) in the book's stock table.
INSERT INTO app_labels (language, code, text)
VALUES ('en', 'STOCK_LABEL', 'Label'),
       ('ca', 'STOCK_LABEL', 'Etiqueta'),
       ('es', 'STOCK_LABEL', 'Etiqueta'),
       ('it', 'STOCK_LABEL', 'Etichetta'),
       ('fr', 'STOCK_LABEL', 'Étiquette'),
       ('de', 'STOCK_LABEL', 'Etikett'),
       ('en', 'STOCK_LABEL_PRINTED_ON', 'Label printed on {date}'),
       ('ca', 'STOCK_LABEL_PRINTED_ON', 'Etiqueta impresa el {date}'),
       ('es', 'STOCK_LABEL_PRINTED_ON', 'Etiqueta impresa el {date}'),
       ('it', 'STOCK_LABEL_PRINTED_ON', 'Etichetta stampata il {date}'),
       ('fr', 'STOCK_LABEL_PRINTED_ON', 'Étiquette imprimée le {date}'),
       ('de', 'STOCK_LABEL_PRINTED_ON', 'Etikett gedruckt am {date}'),
       ('en', 'STOCK_LABEL_NOT_PRINTED', 'Label not printed yet'),
       ('ca', 'STOCK_LABEL_NOT_PRINTED', 'Etiqueta encara no impresa'),
       ('es', 'STOCK_LABEL_NOT_PRINTED', 'Etiqueta aún sin imprimir'),
       ('it', 'STOCK_LABEL_NOT_PRINTED', 'Etichetta non ancora stampata'),
       ('fr', 'STOCK_LABEL_NOT_PRINTED', 'Étiquette pas encore imprimée'),
       ('de', 'STOCK_LABEL_NOT_PRINTED', 'Etikett noch nicht gedruckt');

-- A vault member asking to borrow a book (issue #56). The vault is the book's,
-- so a request follows its book if the book moves to another vault.
CREATE TABLE loan_requests
(
    id         SERIAL PRIMARY KEY,
    book_id    INT       NOT NULL REFERENCES books (id) ON DELETE CASCADE,
    user_id    INT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    note       VARCHAR(500),
    -- 0: pending, 1: approved, 2: declined, 3: cancelled
    status     SMALLINT  NOT NULL DEFAULT 0 CHECK (status IN (0, 1, 2, 3)),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decided_at TIMESTAMP,
    decided_by INT REFERENCES users (id) ON DELETE SET NULL
);

-- One pending request per member and book.
CREATE UNIQUE INDEX loan_requests_one_pending ON loan_requests (book_id, user_id) WHERE status = 0;

INSERT INTO app_labels (language, code, text)
VALUES ('en', 'REQUEST_TO_BORROW', 'Request to borrow'),
       ('ca', 'REQUEST_TO_BORROW', 'Demana’l en préstec'),
       ('es', 'REQUEST_TO_BORROW', 'Pedir prestado'),
       ('it', 'REQUEST_TO_BORROW', 'Chiedi in prestito'),
       ('fr', 'REQUEST_TO_BORROW', 'Demander à emprunter'),
       ('de', 'REQUEST_TO_BORROW', 'Ausleihe anfragen'),
       ('en', 'LOAN_REQUEST_NOTE', 'Note (optional)'),
       ('ca', 'LOAN_REQUEST_NOTE', 'Nota (opcional)'),
       ('es', 'LOAN_REQUEST_NOTE', 'Nota (opcional)'),
       ('it', 'LOAN_REQUEST_NOTE', 'Nota (facoltativa)'),
       ('fr', 'LOAN_REQUEST_NOTE', 'Note (facultative)'),
       ('de', 'LOAN_REQUEST_NOTE', 'Notiz (optional)'),
       ('en', 'SEND_REQUEST', 'Send request'),
       ('ca', 'SEND_REQUEST', 'Envia la petició'),
       ('es', 'SEND_REQUEST', 'Enviar solicitud'),
       ('it', 'SEND_REQUEST', 'Invia richiesta'),
       ('fr', 'SEND_REQUEST', 'Envoyer la demande'),
       ('de', 'SEND_REQUEST', 'Anfrage senden'),
       ('en', 'LOAN_REQUESTED', 'Requested'),
       ('ca', 'LOAN_REQUESTED', 'Demanat'),
       ('es', 'LOAN_REQUESTED', 'Solicitado'),
       ('it', 'LOAN_REQUESTED', 'Richiesto'),
       ('fr', 'LOAN_REQUESTED', 'Demandé'),
       ('de', 'LOAN_REQUESTED', 'Angefragt'),
       ('en', 'CANCEL_REQUEST', 'Cancel request'),
       ('ca', 'CANCEL_REQUEST', 'Cancel·la la petició'),
       ('es', 'CANCEL_REQUEST', 'Cancelar solicitud'),
       ('it', 'CANCEL_REQUEST', 'Annulla richiesta'),
       ('fr', 'CANCEL_REQUEST', 'Annuler la demande'),
       ('de', 'CANCEL_REQUEST', 'Anfrage zurückziehen'),
       ('en', 'PENDING_REQUESTS', 'Pending requests'),
       ('ca', 'PENDING_REQUESTS', 'Peticions pendents'),
       ('es', 'PENDING_REQUESTS', 'Solicitudes pendientes'),
       ('it', 'PENDING_REQUESTS', 'Richieste in sospeso'),
       ('fr', 'PENDING_REQUESTS', 'Demandes en attente'),
       ('de', 'PENDING_REQUESTS', 'Offene Anfragen'),
       ('en', 'LOAN_REQUESTS_EMPTY', 'No pending requests'),
       ('ca', 'LOAN_REQUESTS_EMPTY', 'No hi ha peticions pendents'),
       ('es', 'LOAN_REQUESTS_EMPTY', 'No hay solicitudes pendientes'),
       ('it', 'LOAN_REQUESTS_EMPTY', 'Nessuna richiesta in sospeso'),
       ('fr', 'LOAN_REQUESTS_EMPTY', 'Aucune demande en attente'),
       ('de', 'LOAN_REQUESTS_EMPTY', 'Keine offenen Anfragen'),
       ('en', 'REQUESTED_ON', 'Requested on'),
       ('ca', 'REQUESTED_ON', 'Demanat el'),
       ('es', 'REQUESTED_ON', 'Solicitado el'),
       ('it', 'REQUESTED_ON', 'Richiesto il'),
       ('fr', 'REQUESTED_ON', 'Demandé le'),
       ('de', 'REQUESTED_ON', 'Angefragt am'),
       ('en', 'REQUESTED_BY', 'Requested by'),
       ('ca', 'REQUESTED_BY', 'Demanat per'),
       ('es', 'REQUESTED_BY', 'Solicitado por'),
       ('it', 'REQUESTED_BY', 'Richiesto da'),
       ('fr', 'REQUESTED_BY', 'Demandé par'),
       ('de', 'REQUESTED_BY', 'Angefragt von'),
       ('en', 'REQUEST_NOTE_COLUMN', 'Note'),
       ('ca', 'REQUEST_NOTE_COLUMN', 'Nota'),
       ('es', 'REQUEST_NOTE_COLUMN', 'Nota'),
       ('it', 'REQUEST_NOTE_COLUMN', 'Nota'),
       ('fr', 'REQUEST_NOTE_COLUMN', 'Note'),
       ('de', 'REQUEST_NOTE_COLUMN', 'Notiz'),
       ('en', 'APPROVE_REQUEST', 'Approve'),
       ('ca', 'APPROVE_REQUEST', 'Aprova'),
       ('es', 'APPROVE_REQUEST', 'Aprobar'),
       ('it', 'APPROVE_REQUEST', 'Approva'),
       ('fr', 'APPROVE_REQUEST', 'Approuver'),
       ('de', 'APPROVE_REQUEST', 'Genehmigen'),
       ('en', 'DECLINE_REQUEST', 'Decline'),
       ('ca', 'DECLINE_REQUEST', 'Rebutja'),
       ('es', 'DECLINE_REQUEST', 'Rechazar'),
       ('it', 'DECLINE_REQUEST', 'Rifiuta'),
       ('fr', 'DECLINE_REQUEST', 'Refuser'),
       ('de', 'DECLINE_REQUEST', 'Ablehnen'),
       ('en', 'SNACKBAR_REQUEST_SENT', 'Request sent'),
       ('ca', 'SNACKBAR_REQUEST_SENT', 'Petició enviada'),
       ('es', 'SNACKBAR_REQUEST_SENT', 'Solicitud enviada'),
       ('it', 'SNACKBAR_REQUEST_SENT', 'Richiesta inviata'),
       ('fr', 'SNACKBAR_REQUEST_SENT', 'Demande envoyée'),
       ('de', 'SNACKBAR_REQUEST_SENT', 'Anfrage gesendet'),
       ('en', 'SNACKBAR_REQUEST_CANCELLED', 'Request cancelled'),
       ('ca', 'SNACKBAR_REQUEST_CANCELLED', 'Petició cancel·lada'),
       ('es', 'SNACKBAR_REQUEST_CANCELLED', 'Solicitud cancelada'),
       ('it', 'SNACKBAR_REQUEST_CANCELLED', 'Richiesta annullata'),
       ('fr', 'SNACKBAR_REQUEST_CANCELLED', 'Demande annulée'),
       ('de', 'SNACKBAR_REQUEST_CANCELLED', 'Anfrage zurückgezogen'),
       ('en', 'SNACKBAR_REQUEST_APPROVED', 'Request approved, book lent'),
       ('ca', 'SNACKBAR_REQUEST_APPROVED', 'Petició aprovada, llibre prestat'),
       ('es', 'SNACKBAR_REQUEST_APPROVED', 'Solicitud aprobada, libro prestado'),
       ('it', 'SNACKBAR_REQUEST_APPROVED', 'Richiesta approvata, libro prestato'),
       ('fr', 'SNACKBAR_REQUEST_APPROVED', 'Demande approuvée, livre prêté'),
       ('de', 'SNACKBAR_REQUEST_APPROVED', 'Anfrage genehmigt, Buch verliehen'),
       ('en', 'SNACKBAR_REQUEST_DECLINED', 'Request declined'),
       ('ca', 'SNACKBAR_REQUEST_DECLINED', 'Petició rebutjada'),
       ('es', 'SNACKBAR_REQUEST_DECLINED', 'Solicitud rechazada'),
       ('it', 'SNACKBAR_REQUEST_DECLINED', 'Richiesta rifiutata'),
       ('fr', 'SNACKBAR_REQUEST_DECLINED', 'Demande refusée'),
       ('de', 'SNACKBAR_REQUEST_DECLINED', 'Anfrage abgelehnt');
