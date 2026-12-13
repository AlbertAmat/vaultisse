/**
 * Every translatable UI string key, used as the vue-i18n message key
 * (`$t(AppLabels.ADD_BOOK)`). Actual translated text for each key comes
 * from the `app_labels` DB table, delivered via `GET /app/policy` and
 * registered in `i18n.ts` - this enum only defines which keys exist.
 */
export enum AppLabels {
    /** English text: "Add book". */
    ADD_BOOK = "ADD_BOOK",
    /** English text: "Add book manually". */
    ADD_BOOK_MANUALLY = "ADD_BOOK_MANUALLY",
    /** English text: "Stock code". */
    STOCK_CODE = "STOCK_CODE",
    /** English text: "Code". */
    CODE = "CODE",
    /** English text: "Stocks". */
    STOCKS = "STOCKS",
    /** English text: "Overview". */
    OVERVIEW = "OVERVIEW",
    /** English text: "Books on loan". */
    BOOKED_BOOKS = "BOOKED_BOOKS",
    /** English text: "Book "{{name}" has been added". */
    BOOK_HAS_BEEN_ADDED = "BOOK_HAS_BEEN_ADDED",
    /** English text: "Only images are allowed". */
    ONLY_IMAGES_ALLOWED = "ONLY_IMAGES_ALLOWED",
    /** English text: "Close". */
    CLOSE = "CLOSE",
    /** English text: "Delete". */
    DELETE = "DELETE",
    /** English text: "Cancel". */
    CANCEL = "CANCEL",
    /** English text: "Save". */
    SAVE = "SAVE",
    /** English text: "Edit". */
    EDIT = "EDIT",
    /** English text: "Add". */
    ADD = "ADD",
    /** English text: "Update". */
    UPDATE = "UPDATE",
    /** English text: "Actions". */
    ACTIONS = "ACTIONS",
    /** English text: "Add & print". */
    ADD_AND_PRINT = "ADD_AND_PRINT",
    /** English text: "Printer queue". */
    PRINT_QUEUE = "PRINT_QUEUE",
    /** English text: "Total labels to print:". */
    TOTAL_LABELS_TO_PRINT = "TOTAL_LABELS_TO_PRINT",
    /** English text: "Print". */
    PRINT = "PRINT",
    /** English text: "Label already added into the queue". */
    SNACKBAR_PRINT_LABEL_ALREADY_ADDED = "SNACKBAR_PRINT_LABEL_ALREADY_ADDED",
    /** English text: "Label added into the queue". */
    SNACKBAR_PRINT_LABEL_ADDED = "SNACKBAR_PRINT_LABEL_ADDED",
    /** English text: "Clear queue". */
    CLEAR_QUEUE = "CLEAR_QUEUE",
    /** English text: "Search books". */
    SEARCH_BOOKS = "SEARCH_BOOKS",
    /** English text: "Dashboard". */
    DASHBOARD = "DASHBOARD",
    /** English text: "Library". */
    LIBRARY = "LIBRARY",
    /** English text: "Image". */
    IMAGE = "IMAGE",
    /** English text: "Locations". */
    LOCATIONS = "LOCATIONS",
    /** English text: "Location". */
    LOCATION = "LOCATION",
    /** English text: "[No location]". */
    NO_LOCATION = "NO_LOCATION",
    /** English text: "Categories". */
    CATEGORIES = "CATEGORIES",
    /** English text: "Category". */
    CATEGORY = "CATEGORY",
    /** English text: "Customers". */
    CUSTOMERS = "CUSTOMERS",
    /** English text: "Authors". */
    AUTHORS = "AUTHORS",
    /** English text: "Settings". */
    SETTINGS = "SETTINGS",
    /** English text: "Log out". */
    LOG_OUT = "LOG_OUT",
    /** English text: "Help". */
    HELP = "HELP",
    /** English text: "Scan barcode". */
    SCAN_BARCODE = "SCAN_BARCODE",
    /** English text: "Camera access requires a secure connection (HTTPS). Ask your administrator to enable HTTPS". */
    BARCODE_SCANNER_INSECURE_CONNECTION = "BARCODE_SCANNER_INSECURE_CONNECTION",
    /** English text: "Couldn't access the camera. Check that camera permission is allowed for this site and try ". */
    BARCODE_SCANNER_CAMERA_ERROR = "BARCODE_SCANNER_CAMERA_ERROR",
    /** English text: "An error has occurred". */
    ERROR_OCCURRED = "ERROR_OCCURRED",
    /** English text: "New author added:". */
    SNACKBAR_NEW_AUTHOR_ADDED = "SNACKBAR_NEW_AUTHOR_ADDED",
    /** English text: "Author has been deleted successfully". */
    SNACKBAR_AUTHOR_DELETED = "SNACKBAR_AUTHOR_DELETED",
    /** English text: "Book". */
    BOOK = "BOOK",
    /** English text: "Category was been added successfully". */
    SNACKBAR_NEW_CATEGORY_ADDED = "SNACKBAR_NEW_CATEGORY_ADDED",
    /** English text: "Category was been deleted successfully". */
    SNACKBAR_DELETED_CATEGORY = "SNACKBAR_DELETED_CATEGORY",
    /** English text: "Customer has been added successfully". */
    SNACKBAR_NEW_CUSTOMER_ADDED = "SNACKBAR_NEW_CUSTOMER_ADDED",
    /** English text: "Customer has been deleted successfully". */
    SNACKBAR_DELETED_CUSTOMER = "SNACKBAR_DELETED_CUSTOMER",
    /** English text: "Location has been added successfully". */
    SNACKBAR_NEW_LOCATION_ADDED = "SNACKBAR_NEW_LOCATION_ADDED",
    /** English text: "Location has been updated successfully". */
    SNACKBAR_LOCATION_UPDATED = "SNACKBAR_LOCATION_UPDATED",
    /** English text: "Location has been deleted successfully". */
    SNACKBAR_DELETED_LOCATION = "SNACKBAR_DELETED_LOCATION",
    /** English text: "Location set as default successfully". */
    SNACKBAR_LOCATION_SET_DEFAULT = "SNACKBAR_LOCATION_SET_DEFAULT",
    /** English text: "Author updated successfully". */
    SNACKBAR_AUTHOR_UPDATED = "SNACKBAR_AUTHOR_UPDATED",
    /** English text: "Book stock has been added". */
    SNACKBAR_BOOK_STOCK_ADDED = "SNACKBAR_BOOK_STOCK_ADDED",
    /** English text: "Book stock deleted successfully". */
    SNACKBAR_BOOK_STOCK_DELETED = "SNACKBAR_BOOK_STOCK_DELETED",
    /** English text: "Book stock updated successfully". */
    SNACKBAR_BOOK_STOCK_UPDATED = "SNACKBAR_BOOK_STOCK_UPDATED",
    /** English text: "Book updated successfully". */
    SNACKBAR_BOOK_UPDATED = "SNACKBAR_BOOK_UPDATED",
    /** English text: "Book image has been changed". */
    SNACKBAR_BOOK_IMAGE_UPDATED = "SNACKBAR_BOOK_IMAGE_UPDATED",
    /** English text: "No cover found for this book". */
    SNACKBAR_BOOK_COVER_NOT_FOUND = "SNACKBAR_BOOK_COVER_NOT_FOUND",
    /** English text: "Book has been deleted". */
    SNACKBAR_BOOK_DELETED = "SNACKBAR_BOOK_DELETED",
    /** English text: "On loan". */
    BOOKED = "BOOKED",
    /** English text: "Available". */
    AVAILABLE = "AVAILABLE",
    /** English text: "Not available". */
    NOT_AVAILABLE = "NOT_AVAILABLE",
    /** English text: "Damage". */
    DAMAGE = "DAMAGE",
    /** English text: "Category was updated successfully". */
    SNACKBAR_CATEGORY_UPDATED = "SNACKBAR_CATEGORY_UPDATED",
    /** English text: "Profile information updated successfully". */
    SNACKBAR_PROFILE_UPDATED = "SNACKBAR_PROFILE_UPDATED",
    /** English text: "Profile image has been removed successfully". */
    SNACKBAR_PROFILE_IMAGE_DELETED = "SNACKBAR_PROFILE_IMAGE_DELETED",
    /** English text: "Profile image has been updated successfully". */
    SNACKBAR_PROFILE_IMAGE_UPDATED = "SNACKBAR_PROFILE_IMAGE_UPDATED",
    /** English text: "Edit author". */
    EDIT_AUTHOR = "EDIT_AUTHOR",
    /** English text: "Add author". */
    ADD_AUTHOR = "ADD_AUTHOR",
    /** English text: "Name". */
    NAME = "NAME",
    /** English text: "Edit category". */
    EDIT_CATEGORY = "EDIT_CATEGORY",
    /** English text: "Add category". */
    ADD_CATEGORY = "ADD_CATEGORY",
    /** English text: "Delete author ". */
    DELETE_AUTHOR_TITLE = "DELETE_AUTHOR_TITLE",
    /** English text: "Are you sure that you want to remove this author?". */
    DELETE_AUTHOR_DESC = "DELETE_AUTHOR_DESC",
    /** English text: "Drag and drop an image". */
    IMAGE_DRAG_AND_DROP = "IMAGE_DRAG_AND_DROP",
    /** English text: "(Hover to change book image)". */
    BOOK_HOVER_INFO = "BOOK_HOVER_INFO",
    /** English text: "Find cover". */
    FIND_COVER = "FIND_COVER",
    /** English text: "Edit book stock". */
    EDIT_BOOK_STOCK = "EDIT_BOOK_STOCK",
    /** English text: "Add book stock". */
    ADD_BOOK_STOCK = "ADD_BOOK_STOCK",
    /** English text: "Book stock represents individual copies of a book, allowing you to track quantity and stat". */
    BOOK_STOCK_INFO = "BOOK_STOCK_INFO",
    /** English text: "Status". */
    BOOK_STOCK_STATUS = "BOOK_STOCK_STATUS",
    /** English text: "Lent to". */
    BOOKED_BY = "BOOKED_BY",
    /** English text: "Delete stock". */
    DELETE_STOCK = "DELETE_STOCK",
    /** English text: "Are you sure that you want to remove this book stock?". */
    DELETE_STOCK_DESC = "DELETE_STOCK_DESC",
    /** English text: "Language". */
    LANGUAGE = "LANGUAGE",
    /** English text: "Format". */
    FORMAT = "FORMAT",
    /** English text: "Pages". */
    PAGES = "PAGES",
    /** English text: "Publisher". */
    PUBLISHER = "PUBLISHER",
    /** English text: "Published date". */
    PUBLISHED_DATE = "PUBLISHED_DATE",
    /** English text: "Description". */
    DESCRIPTION = "DESCRIPTION",
    /** English text: "Delete book ". */
    DELETE_BOOK = "DELETE_BOOK",
    /** English text: "Are you sure that you want to delete this book?". */
    DELETE_BOOK_DESC = "DELETE_BOOK_DESC",
    /** English text: "Ebook files". */
    EBOOK_FILE = "EBOOK_FILE",
    /** English text: "Drag and drop an epub, pdf or Kindle file". */
    EBOOK_FILE_DRAG_AND_DROP = "EBOOK_FILE_DRAG_AND_DROP",
    /** English text: "(Backup copy in case you lose your e-reader)". */
    EBOOK_FILE_HOVER_INFO = "EBOOK_FILE_HOVER_INFO",
    /** English text: "Only EPUB, PDF or Kindle files are allowed". */
    ONLY_EBOOK_FILES_ALLOWED = "ONLY_EBOOK_FILES_ALLOWED",
    /** English text: "Preview unavailable". */
    PREVIEW_UNAVAILABLE = "PREVIEW_UNAVAILABLE",
    /** English text: "File is too large (max 100MB)". */
    FILE_TOO_LARGE = "FILE_TOO_LARGE",
    /** English text: "Download". */
    DOWNLOAD = "DOWNLOAD",
    /** English text: "Fullscreen". */
    FULLSCREEN = "FULLSCREEN",
    /** English text: "Exit fullscreen". */
    EXIT_FULLSCREEN = "EXIT_FULLSCREEN",
    /** English text: "Ebook file uploaded". */
    SNACKBAR_BOOK_FILE_UPLOADED = "SNACKBAR_BOOK_FILE_UPLOADED",
    /** English text: "Ebook file deleted". */
    SNACKBAR_BOOK_FILE_DELETED = "SNACKBAR_BOOK_FILE_DELETED",
    /** English text: "Delete file ". */
    DELETE_FILE = "DELETE_FILE",
    /** English text: "Are you sure that you want to delete this ebook file?". */
    DELETE_FILE_DESC = "DELETE_FILE_DESC",
    /** English text: "Delete category ". */
    DELETE_CATEGORY = "DELETE_CATEGORY",
    /** English text: "Are you sure that you want to remove this category ?". */
    DELETE_CATEGORY_DESC = "DELETE_CATEGORY_DESC",
    /** English text: "Add a Book". */
    ADD_A_BOOK = "ADD_A_BOOK",
    /** English text: "Remove book". */
    REMOVE_BOOK = "REMOVE_BOOK",
    /** English text: "Are you sure that you want to remove this book from this customer ?". */
    REMOVE_BOOK_DESC = "REMOVE_BOOK_DESC",
    /** English text: "Edit customer". */
    EDIT_CUSTOMER = "EDIT_CUSTOMER",
    /** English text: "Add customer". */
    ADD_CUSTOMER = "ADD_CUSTOMER",
    /** English text: "Total books". */
    TOTAL_BOOKS = "TOTAL_BOOKS",
    /** English text: "Delete customer ". */
    DELETE_CUSTOMER = "DELETE_CUSTOMER",
    /** English text: "Are you sure that you want to remove this customer?". */
    DELETE_CUSTOMER_DESC = "DELETE_CUSTOMER_DESC",
    /** English text: "Books Added Over Time". */
    DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME = "DASHBOARD_BOOKS_ADDED_TIME_OVER_TIME",
    /** English text: "Total". */
    DASHBOARD_TOTAL = "DASHBOARD_TOTAL",
    /** English text: "Return books". */
    RETURN_BOOKS = "RETURN_BOOKS",
    /** English text: "Return". */
    RETURN = "RETURN",
    /** English text: "Books has been returned successfully". */
    SNACKBAR_RETURN_BOOKS = "SNACKBAR_RETURN_BOOKS",
    /** English text: "Chart". */
    DASHBOARD_CHART = "DASHBOARD_CHART",
    /** English text: "Last books". */
    DASHBOARD_LAST_BOOKS = "DASHBOARD_LAST_BOOKS",
    /** English text: "Edit location". */
    EDIT_LOCATION = "EDIT_LOCATION",
    /** English text: "Add location". */
    ADD_LOCATION = "ADD_LOCATION",
    /** English text: "Delete location ". */
    DELETE_LOCATION = "DELETE_LOCATION",
    /** English text: "Are you sure that you want to remove this location ?". */
    DELETE_LOCATION_DESC = "DELETE_LOCATION_DESC",
    /** English text: "Default". */
    DEFAULT = "DEFAULT",
    /** English text: "Set as default location". */
    SET_AS_DEFAULT_LOCATION = "SET_AS_DEFAULT_LOCATION",
    /** English text: "The page was not found.". */
    NOT_FOUND_DESC = "NOT_FOUND_DESC",
    /** English text: "Go to home". */
    NOT_FOUND_GO_HOME = "NOT_FOUND_GO_HOME",
    /** English text: "Add book (ISBN)". */
    ADD_BOOK_ISBN = "ADD_BOOK_ISBN",
    /** English text: "Easily add a book to your library by entering its ISBN code. The app will automatically fe". */
    ADD_BOOK_ISBN_DESC = "ADD_BOOK_ISBN_DESC",
    /** English text: "ISBN code". */
    ISBN_CODE = "ISBN_CODE",
    /** English text: "Invalid ISBN format. Please enter a valid ISBN-10 or ISBN-13.". */
    INVALID_ISBN_CODE = "INVALID_ISBN_CODE",
    /** English text: "Book not found". */
    ISBN_BOOK_NOT_FOUND = "ISBN_BOOK_NOT_FOUND",
    /** English text: "Error while adding the book". */
    ISBN_ADD_ERROR = "ISBN_ADD_ERROR",
    /** English text: "Drag and drop book cover". */
    DRAG_AND_DROP_BOOK_COVER = "DRAG_AND_DROP_BOOK_COVER",
    /** English text: "Change password". */
    USERCONF_CHANGE_PASSWORD = "USERCONF_CHANGE_PASSWORD",
    /** English text: "Current password". */
    USERCONF_CURRENT_PASSWORD = "USERCONF_CURRENT_PASSWORD",
    /** English text: "New password". */
    USERCONF_NEW_PASSWORD = "USERCONF_NEW_PASSWORD",
    /** English text: "Please add all necessary characters to create safe password.". */
    USERCONF_PASSWORD_SECURITY = "USERCONF_PASSWORD_SECURITY",
    /** English text: "At least 8 characters". */
    USERCONF_PASSWORD_MINIMUM_CHAR = "USERCONF_PASSWORD_MINIMUM_CHAR",
    /** English text: "At least one uppercase letter". */
    USERCONF_PASSWORD_UPPERCASE = "USERCONF_PASSWORD_UPPERCASE",
    /** English text: "At least one number". */
    USERCONF_PASSWORD_ONE_NUMBER = "USERCONF_PASSWORD_ONE_NUMBER",
    /** English text: "At least one special character". */
    USERCONF_PASSWORD_SPECIAL_CHAR = "USERCONF_PASSWORD_SPECIAL_CHAR",
    /** English text: "Repeat new password". */
    USEERCONF_PASSWORD_REPEAT = "USEERCONF_PASSWORD_REPEAT",
    /** English text: "Passwords do not match!". */
    USERCONF_PASSWORD_NOT_MATCH = "USERCONF_PASSWORD_NOT_MATCH",
    /** English text: "Password changed successfully". */
    USERCONF_PASSWORD_CHANGED = "USERCONF_PASSWORD_CHANGED",
    /** English text: "Change image". */
    USERCONF_CHANGE_IMAGE = "USERCONF_CHANGE_IMAGE",
    /** English text: "My profile". */
    USERCONF_MY_PROFILE = "USERCONF_MY_PROFILE",
    /** English text: "Remove image". */
    USERCONF_REMOVE_IMAGE = "USERCONF_REMOVE_IMAGE",
    /** English text: "We only support PNGs, JPGs under 2MB". */
    USERCONF_IMAGE_SUPPORT = "USERCONF_IMAGE_SUPPORT",
    /** English text: "Name". */
    USERCONF_NAME = "USERCONF_NAME",
    /** English text: "Language & Region". */
    USERCONF_LANGUAGE_REGION = "USERCONF_LANGUAGE_REGION",
    /** English text: "Language". */
    USERCONF_LANGUAGE = "USERCONF_LANGUAGE",
    /** English text: "Region". */
    USERCONF_REGION = "USERCONF_REGION",
    /** English text: "Account Security". */
    USERCONF_ACCOUNT_SECURITY = "USERCONF_ACCOUNT_SECURITY",
    /** English text: "Email". */
    USERCONF_EMAIL = "USERCONF_EMAIL",
    /** English text: "Used to sign in and for account notifications.". */
    USERCONF_EMAIL_DESC = "USERCONF_EMAIL_DESC",
    /** English text: "Update your account password to keep your account secure. You’ll need to enter your curren". */
    USERCONF_CHANGE_PASSWORD_DESC = "USERCONF_CHANGE_PASSWORD_DESC",
    /** English text: "Permanently delete the account and remove workspace and books.". */
    USERCONF_DELETE_DESC = "USERCONF_DELETE_DESC",
    /** English text: "Delete account". */
    USERCONF_DELETE = "USERCONF_DELETE",
    /** English text: "Delete user". */
    USERCONF_DELETE_USER_TITLE = "USERCONF_DELETE_USER_TITLE",
    /** English text: "Are you sure you want to delete your Paper Books" account? This will permanently remove yo". */
    USERCONF_DELETE_USER_DESC = "USERCONF_DELETE_USER_DESC",
    /** English text: "Please upload a PNG or JPEG image.". */
    USERCONF_IMAGE_FORMAT_ALERT = "USERCONF_IMAGE_FORMAT_ALERT",
    /** English text: "File size must be less than 2MB". */
    USERCONF_IMAGE_SIZE_ALERT = "USERCONF_IMAGE_SIZE_ALERT",
    /** English text: "Appearance". */
    USERCONF_APPEARANCE = "USERCONF_APPEARANCE",
    /** English text: "Reading Room". */
    USERCONF_THEME_BEIGE = "USERCONF_THEME_BEIGE",
    /** English text: "Warm, light, and paper-toned.". */
    USERCONF_THEME_BEIGE_DESC = "USERCONF_THEME_BEIGE_DESC",
    /** English text: "Open Shelf". */
    USERCONF_THEME_LIBRARY = "USERCONF_THEME_LIBRARY",
    /** English text: "Dark, cool-toned, easy on the eyes at night.". */
    USERCONF_THEME_LIBRARY_DESC = "USERCONF_THEME_LIBRARY_DESC",
    /** English text: "Compact menu". */
    USERCONF_COMPACT_MENU = "USERCONF_COMPACT_MENU",
    /** English text: "Collapse the sidebar to icons only, expanding it when you hover over it.". */
    USERCONF_COMPACT_MENU_DESC = "USERCONF_COMPACT_MENU_DESC",
    /** English text: "Appearance updated". */
    SNACKBAR_APPEARANCE_UPDATED = "SNACKBAR_APPEARANCE_UPDATED",
    /** English text: "Features". */
    USERCONF_FEATURES = "USERCONF_FEATURES",
    /** English text: "Loans". */
    VAULT_LOANS = "VAULT_LOANS",
    /** English text: "Track who's borrowing what. Turns on the Loans and Customers pages and the borrower role f". */
    VAULT_LOANS_DESC = "VAULT_LOANS_DESC",
    /** English text: "Active sessions". */
    USERCONF_SESSIONS = "USERCONF_SESSIONS",
    /** English text: "Devices currently signed in to your account.". */
    USERCONF_SESSIONS_DESC = "USERCONF_SESSIONS_DESC",
    /** English text: "OPDS feed". */
    USERCONF_OPDS = "USERCONF_OPDS",
    /** English text: "Browse and download your digital books from reader apps such as KOReader. Anyone with the ". */
    USERCONF_OPDS_DESC = "USERCONF_OPDS_DESC",
    /** English text: "Create feed link". */
    USERCONF_OPDS_ENABLE = "USERCONF_OPDS_ENABLE",
    /** English text: "New link". */
    USERCONF_OPDS_REGENERATE = "USERCONF_OPDS_REGENERATE",
    /** English text: "The current link will stop working. Apps using it will need the new one.". */
    USERCONF_OPDS_REGENERATE_DESC = "USERCONF_OPDS_REGENERATE_DESC",
    /** English text: "Disable". */
    USERCONF_OPDS_DISABLE = "USERCONF_OPDS_DISABLE",
    /** English text: "The feed is active. For security the link is only shown when it is created; create a new o". */
    USERCONF_OPDS_ACTIVE = "USERCONF_OPDS_ACTIVE",
    /** English text: "Copy". */
    USERCONF_OPDS_COPY = "USERCONF_OPDS_COPY",
    /** English text: "Link copied". */
    SNACKBAR_OPDS_COPIED = "SNACKBAR_OPDS_COPIED",
    /** English text: "OPDS feed disabled". */
    SNACKBAR_OPDS_DISABLED = "SNACKBAR_OPDS_DISABLED",
    /** English text: "No active sessions". */
    USERCONF_SESSIONS_EMPTY = "USERCONF_SESSIONS_EMPTY",
    /** English text: "This device". */
    USERCONF_SESSION_CURRENT = "USERCONF_SESSION_CURRENT",
    /** English text: "Log out". */
    USERCONF_SESSION_LOG_OUT = "USERCONF_SESSION_LOG_OUT",
    /** English text: "Last active". */
    USERCONF_SESSION_LAST_ACTIVE = "USERCONF_SESSION_LAST_ACTIVE",
    /** English text: "Log out this device?". */
    USERCONF_SESSION_LOGOUT_TITLE = "USERCONF_SESSION_LOGOUT_TITLE",
    /** English text: "This device will be signed out immediately.". */
    USERCONF_SESSION_LOGOUT_DESC = "USERCONF_SESSION_LOGOUT_DESC",
    /** English text: "Device signed out". */
    SNACKBAR_SESSION_REVOKED = "SNACKBAR_SESSION_REVOKED",
    /** English text: "Recent logins". */
    USERCONF_LOGIN_ACTIVITY = "USERCONF_LOGIN_ACTIVITY",
    /** English text: "The last sign-ins to your account.". */
    USERCONF_LOGIN_ACTIVITY_DESC = "USERCONF_LOGIN_ACTIVITY_DESC",
    /** English text: "No login activity yet". */
    USERCONF_LOGIN_ACTIVITY_EMPTY = "USERCONF_LOGIN_ACTIVITY_EMPTY",
    /** English text: "Signed in". */
    ACTIVITY_LOGIN = "ACTIVITY_LOGIN",
    /** English text: "Failed sign-in attempt". */
    ACTIVITY_LOGIN_FAILED = "ACTIVITY_LOGIN_FAILED",
    /** English text: "Signed out". */
    ACTIVITY_LOGOUT = "ACTIVITY_LOGOUT",
    /** English text: "Password changed". */
    ACTIVITY_PASSWORD_CHANGED = "ACTIVITY_PASSWORD_CHANGED",
    /** English text: "Unknown device". */
    DEVICE_UNKNOWN = "DEVICE_UNKNOWN",
    /** English text: "Two-factor authentication". */
    TWOFA_TITLE = "TWOFA_TITLE",
    /** English text: "Require a code from an authenticator app when signing in.". */
    TWOFA_DESC = "TWOFA_DESC",
    /** English text: "Enabled". */
    TWOFA_STATUS_ENABLED = "TWOFA_STATUS_ENABLED",
    /** English text: "Disabled". */
    TWOFA_STATUS_DISABLED = "TWOFA_STATUS_DISABLED",
    /** English text: "Enable". */
    TWOFA_ENABLE = "TWOFA_ENABLE",
    /** English text: "Disable". */
    TWOFA_DISABLE = "TWOFA_DISABLE",
    /** English text: "Set up two-factor authentication". */
    TWOFA_SETUP_TITLE = "TWOFA_SETUP_TITLE",
    /** English text: "Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password, ...),". */
    TWOFA_SETUP_SCAN_DESC = "TWOFA_SETUP_SCAN_DESC",
    /** English text: "Or enter this key manually:". */
    TWOFA_SETUP_MANUAL_KEY = "TWOFA_SETUP_MANUAL_KEY",
    /** English text: "Verification code". */
    TWOFA_CODE = "TWOFA_CODE",
    /** English text: "Invalid code. Please try again.". */
    TWOFA_INVALID_CODE = "TWOFA_INVALID_CODE",
    /** English text: "Save your backup codes". */
    TWOFA_BACKUP_CODES_TITLE = "TWOFA_BACKUP_CODES_TITLE",
    /** English text: "Each code can be used once to sign in if you lose access to your authenticator app. Store ". */
    TWOFA_BACKUP_CODES_DESC = "TWOFA_BACKUP_CODES_DESC",
    /** English text: "I've saved these codes". */
    TWOFA_SAVED_CODES_CONFIRM = "TWOFA_SAVED_CODES_CONFIRM",
    /** English text: "Disable two-factor authentication". */
    TWOFA_DISABLE_TITLE = "TWOFA_DISABLE_TITLE",
    /** English text: "Enter your password to disable two-factor authentication. Your backup codes will stop work". */
    TWOFA_DISABLE_DESC = "TWOFA_DISABLE_DESC",
    /** English text: "Password". */
    TWOFA_DISABLE_PASSWORD = "TWOFA_DISABLE_PASSWORD",
    /** English text: "Two-factor authentication enabled". */
    TWOFA_ENABLED_SNACKBAR = "TWOFA_ENABLED_SNACKBAR",
    /** English text: "Two-factor authentication disabled". */
    TWOFA_DISABLED_SNACKBAR = "TWOFA_DISABLED_SNACKBAR",
    /** English text: "Add filter". */
    ADD_FILTER = "ADD_FILTER",
    /** English text: "No stock". */
    NO_STOCK_FILTER = "NO_STOCK_FILTER",
    /** English text: "Has stock". */
    HAS_STOCK_FILTER = "HAS_STOCK_FILTER",
    /** English text: "On loan". */
    ON_LOAN_FILTER = "ON_LOAN_FILTER",
    /** English text: "Recent". */
    RECENT_FILTER = "RECENT_FILTER",
    /** English text: "Upload date". */
    UPLOAD_DATE_FILTER = "UPLOAD_DATE_FILTER",
    /** English text: "Category". */
    CATEGORY_FILTER = "CATEGORY_FILTER",
    /** English text: "All categories". */
    ALL_CATEGORIES = "ALL_CATEGORIES",
    /** English text: "Group by category". */
    GROUP_BY_CATEGORY = "GROUP_BY_CATEGORY",
    /** English text: "Uncategorized". */
    UNCATEGORIZED = "UNCATEGORIZED",
    /** English text: "Want to read". */
    WANT_TO_READ = "WANT_TO_READ",
    /** English text: "Currently reading". */
    CURRENTLY_READING = "CURRENTLY_READING",
    /** English text: "Read". */
    READ = "READ",
    /** English text: "Reading status". */
    READING_STATUS = "READING_STATUS",
    /** English text: "Books read". */
    DASHBOARD_TOTAL_READ = "DASHBOARD_TOTAL_READ",
    /** English text: "Your want-to-read list is empty". */
    DASHBOARD_NO_WANT_TO_READ = "DASHBOARD_NO_WANT_TO_READ",
    /** English text: "You're not currently reading anything". */
    DASHBOARD_NO_CURRENTLY_READING = "DASHBOARD_NO_CURRENTLY_READING",
    /** English text: "Sort by". */
    SORT_BY = "SORT_BY",
    /** English text: "Name (A-Z)". */
    SORT_NAME_ASC = "SORT_NAME_ASC",
    /** English text: "Name (Z-A)". */
    SORT_NAME_DESC = "SORT_NAME_DESC",
    /** English text: "Newest first". */
    SORT_DATE_NEWEST = "SORT_DATE_NEWEST",
    /** English text: "Oldest first". */
    SORT_DATE_OLDEST = "SORT_DATE_OLDEST",
    /** English text: "Author last name (A-Z)". */
    SORT_AUTHOR_LAST_NAME_ASC = "SORT_AUTHOR_LAST_NAME_ASC",
    /** English text: "Author last name (Z-A)". */
    SORT_AUTHOR_LAST_NAME_DESC = "SORT_AUTHOR_LAST_NAME_DESC",
    /** English text: "Publication date (newest first)". */
    SORT_PUBLISHED_NEWEST = "SORT_PUBLISHED_NEWEST",
    /** English text: "Publication date (oldest first)". */
    SORT_PUBLISHED_OLDEST = "SORT_PUBLISHED_OLDEST",
    /** English text: "Publisher (A-Z)". */
    SORT_PUBLISHER_ASC = "SORT_PUBLISHER_ASC",
    /** English text: "Publisher (Z-A)". */
    SORT_PUBLISHER_DESC = "SORT_PUBLISHER_DESC",
    /** English text: "Page count (fewest first)". */
    SORT_PAGES_ASC = "SORT_PAGES_ASC",
    /** English text: "Page count (most first)". */
    SORT_PAGES_DESC = "SORT_PAGES_DESC",
    /** English text: "Category (A-Z)". */
    SORT_CATEGORY_ASC = "SORT_CATEGORY_ASC",
    /** English text: "Category (Z-A)". */
    SORT_CATEGORY_DESC = "SORT_CATEGORY_DESC",
    /** English text: "Has ebook". */
    HAS_EBOOK_FILTER = "HAS_EBOOK_FILTER",
    /** English text: "Publication year". */
    PUBLICATION_YEAR_FILTER = "PUBLICATION_YEAR_FILTER",
    /** English text: "From year". */
    YEAR_FROM = "YEAR_FROM",
    /** English text: "To year". */
    YEAR_TO = "YEAR_TO",
    /** English text: "Author". */
    AUTHOR_FILTER = "AUTHOR_FILTER",
    /** English text: "Apply". */
    APPLY = "APPLY",
    /** English text: "Clear". */
    CLEAR = "CLEAR",
    /** English text: "Groups". */
    GROUPS = "GROUPS",
    /** English text: "Group". */
    GROUP = "GROUP",
    /** English text: "No group". */
    NO_GROUP = "NO_GROUP",
    /** English text: "No members". */
    NO_MEMBERS = "NO_MEMBERS",
    /** English text: "Add group". */
    ADD_GROUP = "ADD_GROUP",
    /** English text: "Edit group". */
    EDIT_GROUP = "EDIT_GROUP",
    /** English text: "Delete group". */
    DELETE_GROUP = "DELETE_GROUP",
    /** English text: "Are you sure that you want to remove this group? Customers in this group will not be delet". */
    DELETE_GROUP_DESC = "DELETE_GROUP_DESC",
    /** English text: "Group members". */
    GROUP_MEMBERS = "GROUP_MEMBERS",
    /** English text: "Add members". */
    ADD_MEMBERS_TO_GROUP = "ADD_MEMBERS_TO_GROUP",
    /** English text: "Customers". */
    TOTAL_CUSTOMERS = "TOTAL_CUSTOMERS",
    /** English text: "Group added". */
    SNACKBAR_NEW_GROUP_ADDED = "SNACKBAR_NEW_GROUP_ADDED",
    /** English text: "Group updated". */
    SNACKBAR_GROUP_UPDATED = "SNACKBAR_GROUP_UPDATED",
    /** English text: "Group deleted". */
    SNACKBAR_DELETED_GROUP = "SNACKBAR_DELETED_GROUP",
    /** English text: "Move to group". */
    MOVE_TO_GROUP = "MOVE_TO_GROUP",
    /** English text: "This account is registered as a public institution. Avoid entering sensitive personal info". */
    PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING = "PUBLIC_INSTITUTION_SENSITIVE_DATA_WARNING",
    /** English text: "Move". */
    MOVE = "MOVE",
    /** English text: "selected". */
    SELECTED = "SELECTED",
    /** English text: "Drag and drop customers between groups, or select multiple to move them at once.". */
    GROUPS_DRAG_DROP_HINT = "GROUPS_DRAG_DROP_HINT",
    /** English text: "Add your first book". */
    EMPTY_LIBRARY_TITLE = "EMPTY_LIBRARY_TITLE",
    /** English text: "Scan an ISBN or add a book manually to start building your library.". */
    EMPTY_LIBRARY_DESC = "EMPTY_LIBRARY_DESC",
    /** English text: "Add your first location". */
    EMPTY_LOCATIONS_TITLE = "EMPTY_LOCATIONS_TITLE",
    /** English text: "Create shelves, rooms or branches to organize where your books live.". */
    EMPTY_LOCATIONS_DESC = "EMPTY_LOCATIONS_DESC",
    /** English text: "Add your first customer". */
    EMPTY_CUSTOMERS_TITLE = "EMPTY_CUSTOMERS_TITLE",
    /** English text: "Add customers to start lending and tracking your books.". */
    EMPTY_CUSTOMERS_DESC = "EMPTY_CUSTOMERS_DESC",
    /** English text: "Add your first category". */
    EMPTY_CATEGORIES_TITLE = "EMPTY_CATEGORIES_TITLE",
    /** English text: "Create categories to organize and classify your books.". */
    EMPTY_CATEGORIES_DESC = "EMPTY_CATEGORIES_DESC",
    /** English text: "Add your first author". */
    EMPTY_AUTHORS_TITLE = "EMPTY_AUTHORS_TITLE",
    /** English text: "Add authors to link them to the books in your library.". */
    EMPTY_AUTHORS_DESC = "EMPTY_AUTHORS_DESC",
    /** English text: "No books yet". */
    EMPTY_LAST_BOOKS_TITLE = "EMPTY_LAST_BOOKS_TITLE",
    /** English text: "Books you add will show up here.". */
    EMPTY_LAST_BOOKS_DESC = "EMPTY_LAST_BOOKS_DESC",
    /** English text: "You have". */
    DASHBOARD_HERO_PREFIX = "DASHBOARD_HERO_PREFIX",
    /** English text: "new books this month". */
    DASHBOARD_HERO_SUFFIX = "DASHBOARD_HERO_SUFFIX",
    /** English text: "All". */
    DASHBOARD_ALL_CATEGORIES = "DASHBOARD_ALL_CATEGORIES",
    /** English text: "Browse by category". */
    DASHBOARD_BROWSE_CATEGORIES = "DASHBOARD_BROWSE_CATEGORIES",
    /** English text: "Currently on loan". */
    DASHBOARD_ON_LOAN = "DASHBOARD_ON_LOAN",
    /** English text: "Loaned to". */
    DASHBOARD_LOANED_TO = "DASHBOARD_LOANED_TO",
    /** English text: "Nothing out right now". */
    DASHBOARD_NO_LOANS = "DASHBOARD_NO_LOANS",
    /** English text: "Loans". */
    LOANS = "LOANS",
    /** English text: "My loans". */
    MY_LOANS = "MY_LOANS",
    /** English text: "Loan history". */
    LOAN_HISTORY = "LOAN_HISTORY",
    /** English text: "Books you borrow from this library will show up here.". */
    MY_LOANS_EMPTY_DESC = "MY_LOANS_EMPTY_DESC",
    /** English text: "You haven't borrowed any books yet". */
    MY_LOAN_HISTORY_EMPTY = "MY_LOAN_HISTORY_EMPTY",
    /** English text: "Loaned on". */
    LOANED_ON = "LOANED_ON",
    /** English text: "From". */
    DATE_FROM = "DATE_FROM",
    /** English text: "To". */
    DATE_TO = "DATE_TO",
    /** English text: "All groups". */
    ALL_GROUPS = "ALL_GROUPS",
    /** English text: "No books on loan". */
    EMPTY_LOANS_TITLE = "EMPTY_LOANS_TITLE",
    /** English text: "Books currently loaned to a customer will show up here.". */
    EMPTY_LOANS_DESC = "EMPTY_LOANS_DESC",
    /** English text: "View all". */
    VIEW_ALL = "VIEW_ALL",
    /** English text: "Showing the 5 most recent loans". */
    DASHBOARD_LOANS_NOTE = "DASHBOARD_LOANS_NOTE",
    /** English text: "Generate report". */
    GENERATE_REPORT = "GENERATE_REPORT",
    /** English text: "Loan report". */
    LOAN_REPORT_TITLE = "LOAN_REPORT_TITLE",
    /** English text: "Customer". */
    CUSTOMER = "CUSTOMER",
    /** English text: "All customers". */
    ALL_CUSTOMERS = "ALL_CUSTOMERS",
    /** English text: "Returned on". */
    RETURNED_ON = "RETURNED_ON",
    /** English text: "Still on loan". */
    STILL_ON_LOAN = "STILL_ON_LOAN",
    /** English text: "No loans found for the selected filters". */
    NO_LOANS_FOUND = "NO_LOANS_FOUND",
    /** English text: "Import". */
    IMPORT = "IMPORT",
    /** English text: "Bulk-add books to your library from a CSV file. Choose where the file is coming from, then". */
    IMPORT_LIBRARY_DESC = "IMPORT_LIBRARY_DESC",
    /** English text: "Import from". */
    IMPORT_SELECT_ORIGIN = "IMPORT_SELECT_ORIGIN",
    /** English text: "Vaultisse". */
    IMPORT_ORIGIN_VAULTISSE = "IMPORT_ORIGIN_VAULTISSE",
    /** English text: "A CSV following Vaultisse's own template". */
    IMPORT_ORIGIN_VAULTISSE_DESC = "IMPORT_ORIGIN_VAULTISSE_DESC",
    /** English text: "Goodreads". */
    IMPORT_ORIGIN_GOODREADS = "IMPORT_ORIGIN_GOODREADS",
    /** English text: "Your library exported from Goodreads". */
    IMPORT_ORIGIN_GOODREADS_DESC = "IMPORT_ORIGIN_GOODREADS_DESC",
    /** English text: "Click or drag and drop a CSV file". */
    IMPORT_DROPZONE_TITLE = "IMPORT_DROPZONE_TITLE",
    /** English text: "Maximum file size: {maxSizeMb} MB". */
    IMPORT_MAX_SIZE = "IMPORT_MAX_SIZE",
    /** English text: "This file is too large — the maximum allowed size is {maxSizeMb} MB". */
    IMPORT_FILE_TOO_LARGE = "IMPORT_FILE_TOO_LARGE",
    /** English text: "Only CSV files are allowed". */
    IMPORT_ONLY_CSV_ALLOWED = "IMPORT_ONLY_CSV_ALLOWED",
    /** English text: "Download template". */
    IMPORT_DOWNLOAD_TEMPLATE = "IMPORT_DOWNLOAD_TEMPLATE",
    /** English text: "Total imported books: {count}". */
    SNACKBAR_IMPORT_SUCCESS = "SNACKBAR_IMPORT_SUCCESS",

    // Vaults (issue #7, multi-user vault sharing) - see VaultsCard.vue/VaultMembersDialog.vue/VaultJoinView.vue
    /** English text: "Remove". */
    REMOVE = "REMOVE",
    /** English text: "Vaults". */
    VAULTS = "VAULTS",
    /** English text: "A vault is a shared library. Switch between the vaults you belong to, invite others to you". */
    VAULTS_DESC = "VAULTS_DESC",
    /** English text: "You don't belong to any vault yet". */
    VAULTS_EMPTY = "VAULTS_EMPTY",
    /** English text: "Active". */
    VAULT_ACTIVE = "VAULT_ACTIVE",
    /** English text: "Switch". */
    VAULT_SWITCH = "VAULT_SWITCH",
    /** English text: "Manage". */
    VAULT_MANAGE = "VAULT_MANAGE",
    /** English text: "New vault". */
    ADD_VAULT = "ADD_VAULT",
    /** English text: "Settings". */
    VAULT_SETTINGS = "VAULT_SETTINGS",
    /** English text: "Invite link". */
    VAULT_INVITE = "VAULT_INVITE",
    /** English text: "Anyone with this link can request to join this vault. You'll need to approve them before t". */
    VAULT_INVITE_DESC = "VAULT_INVITE_DESC",
    /** English text: "Members". */
    VAULT_MEMBERS = "VAULT_MEMBERS",
    /** English text: "You". */
    VAULT_YOU = "VAULT_YOU",
    /** English text: "Pending". */
    VAULT_STATUS_PENDING = "VAULT_STATUS_PENDING",
    /** English text: "Rejected". */
    VAULT_STATUS_REJECTED = "VAULT_STATUS_REJECTED",
    /** English text: "Based on SSO groups". */
    VAULT_ROLE_FROM_SSO = "VAULT_ROLE_FROM_SSO",
    /** English text: "Add by SSO group". */
    VAULT_SSO_GROUPS = "VAULT_SSO_GROUPS",
    /** English text: "Members of the SSO groups listed here join this vault automatically at login with the mapp". */
    VAULT_SSO_GROUPS_DESC = "VAULT_SSO_GROUPS_DESC",
    /** English text: "SSO group". */
    VAULT_SSO_GROUP_NAME = "VAULT_SSO_GROUP_NAME",
    /** English text: "Add group". */
    VAULT_SSO_GROUP_ADD = "VAULT_SSO_GROUP_ADD",
    /** English text: "Managed by SSO". */
    VAULT_MANAGED_BY_SSO = "VAULT_MANAGED_BY_SSO",
    /** English text: "Leave". */
    VAULT_LEAVE = "VAULT_LEAVE",
    /** English text: "Are you sure you want to leave this vault? You'll lose access to its books and data unless". */
    VAULT_LEAVE_DESC = "VAULT_LEAVE_DESC",
    /** English text: "Remove member". */
    VAULT_REMOVE_MEMBER = "VAULT_REMOVE_MEMBER",
    /** English text: "Are you sure you want to remove {name} from this vault?". */
    VAULT_REMOVE_MEMBER_DESC = "VAULT_REMOVE_MEMBER_DESC",
    /** English text: "Delete vault". */
    DELETE_VAULT = "DELETE_VAULT",
    /** English text: "Are you sure you want to delete this vault? This can't be undone. If it still has books, c". */
    DELETE_VAULT_DESC = "DELETE_VAULT_DESC",
    /** English text: "This is the only vault you belong to - you can't delete it". */
    VAULT_DELETE_ONLY_VAULT = "VAULT_DELETE_ONLY_VAULT",
    /** English text: "Move its content first". */
    VAULT_TRANSFER_TITLE = "VAULT_TRANSFER_TITLE",
    /** English text: "This vault still has books, customers or other content. Choose another vault to move every". */
    VAULT_TRANSFER_DESC = "VAULT_TRANSFER_DESC",
    /** English text: "Move into". */
    VAULT_TRANSFER_TARGET = "VAULT_TRANSFER_TARGET",
    /** English text: "Move & delete". */
    VAULT_TRANSFER_CONFIRM = "VAULT_TRANSFER_CONFIRM",
    /** English text: "Request to join". */
    VAULT_JOIN_REQUEST = "VAULT_JOIN_REQUEST",
    /** English text: "Request sent. A member with permission to manage members needs to approve it before you ca". */
    VAULT_JOIN_REQUESTED = "VAULT_JOIN_REQUESTED",
    /** English text: "This invite link is invalid or has expired.". */
    VAULT_JOIN_INVALID = "VAULT_JOIN_INVALID",
    /** English text: "Vault created successfully". */
    SNACKBAR_VAULT_CREATED = "SNACKBAR_VAULT_CREATED",
    /** English text: "Vault updated successfully". */
    SNACKBAR_VAULT_UPDATED = "SNACKBAR_VAULT_UPDATED",
    /** English text: "Vault deleted successfully". */
    SNACKBAR_VAULT_DELETED = "SNACKBAR_VAULT_DELETED",
    /** English text: "Active vault switched". */
    SNACKBAR_VAULT_SWITCHED = "SNACKBAR_VAULT_SWITCHED",
    /** English text: "You've left the vault". */
    SNACKBAR_VAULT_LEFT = "SNACKBAR_VAULT_LEFT",
    /** English text: "Member updated successfully". */
    SNACKBAR_MEMBER_UPDATED = "SNACKBAR_MEMBER_UPDATED",
    /** English text: "Member removed successfully". */
    SNACKBAR_MEMBER_REMOVED = "SNACKBAR_MEMBER_REMOVED",
    /** English text: "Invite link copied to clipboard". */
    SNACKBAR_INVITE_LINK_COPIED = "SNACKBAR_INVITE_LINK_COPIED",

    // Book attribution (issue #7 follow-up): who added a book to the vault - see BookView.vue.
    /** English text: "Added by". */
    BOOK_ADDED_BY = "BOOK_ADDED_BY",

    // Email change awaiting confirmation (only when SMTP is configured) - see User.update.
    /** English text: "Check your new email address and follow the link to confirm the change". */
    SNACKBAR_EMAIL_VERIFICATION_SENT = "SNACKBAR_EMAIL_VERIFICATION_SENT",

    // Lend/Return actions on a book's copies - see BookStocks.vue.
    /** English text: "Lend". */
    LEND = "LEND",
    /** English text: "Lend this copy". */
    LEND_BOOK = "LEND_BOOK",
    /** English text: "Lent to {name}". */
    LENT_TO_NAME = "LENT_TO_NAME",

    // Unprinted stock labels - see PrintDialog.vue.
    /** English text: "Add unprinted labels". */
    PRINT_ADD_PENDING = "PRINT_ADD_PENDING",
    /** English text: "No labels pending to print". */
    SNACKBAR_NO_PENDING_LABELS = "SNACKBAR_NO_PENDING_LABELS",
    /** English text: "Labels added to the queue: {count}". */
    SNACKBAR_PENDING_LABELS_ADDED = "SNACKBAR_PENDING_LABELS_ADDED",
    /** English text: "Labels added: {count}. Print them, then add again: {remaining} more pending". */
    SNACKBAR_PENDING_LABELS_MORE = "SNACKBAR_PENDING_LABELS_MORE",

    // Customer library cards - see views/customers/components/*Card*.vue.
    /** English text: "Library card". */
    CUSTOMER_CARD = "CUSTOMER_CARD",
    /** English text: "Card setup". */
    CARD_SETUP = "CARD_SETUP",
    /** English text: "Scan card". */
    CARD_SCAN = "CARD_SCAN",
    /** English text: "Card code". */
    CARD_CODE = "CARD_CODE",
    /** English text: "Field {number}: label". */
    CARD_FIELD_LABEL = "CARD_FIELD_LABEL",
    /** English text: "Field {number}: value". */
    CARD_FIELD_VALUE = "CARD_FIELD_VALUE",
    /** English text: "Background image". */
    CARD_BACKGROUND = "CARD_BACKGROUND",
    /** English text: "Photo". */
    CARD_PHOTO = "CARD_PHOTO",
    /** English text: "Member since". */
    CARD_MEMBER_SINCE = "CARD_MEMBER_SINCE",
    /** English text: "Download card (PDF)". */
    CARD_DOWNLOAD = "CARD_DOWNLOAD",
    /** English text: "Scan a book to lend it". */
    CARD_LEND_SCAN = "CARD_LEND_SCAN",
    /** English text: "Card saved". */
    SNACKBAR_CARD_SAVED = "SNACKBAR_CARD_SAVED",
    /** English text: "Book lent". */
    SNACKBAR_BOOK_LENT = "SNACKBAR_BOOK_LENT",

    // "Loan a book" dialog - see views/loans/components/LoanBookDialog.vue.
    /** English text: "Loan a book". */
    LOAN_A_BOOK = "LOAN_A_BOOK",
    /** English text: "Select a customer or scan their card". */
    LOAN_CUSTOMER_FIELD = "LOAN_CUSTOMER_FIELD",
    /** English text: "Search a book or scan its label". */
    LOAN_BOOK_FIELD = "LOAN_BOOK_FIELD",
    /** English text: "No available copy found". */
    LOAN_NO_AVAILABLE_COPY = "LOAN_NO_AVAILABLE_COPY",
}
