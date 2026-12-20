import axios from "axios";
import {setupTestApp} from "../helpers/testApp";
import {createAuthenticatedUser, ITestUser} from "../helpers/auth";
import {appService} from "../../src/AppService";
import {SortType} from "@vaultisse/types/search/SortType";
import {ISearchResponse} from "@vaultisse/types/search/ISearchResponse";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const app = setupTestApp();

let user: ITestUser;

beforeEach(async () => {
    user = await createAuthenticatedUser(app);
    mockedAxios.get.mockReset();
});

describe("POST /book (manual create)", () => {
    it("creates a book with just a name", async () => {
        const res = await user.agent.post("/api/rest/book").field("name", "The Hobbit");
        expect(res.status).toBe(200);
        expect(typeof res.body).toBe("number");
    });

    it("rejects a duplicate ISBN for the same user", async () => {
        await user.agent.post("/api/rest/book").field("name", "Book One").field("isbn", "9780261102217");
        const res = await user.agent.post("/api/rest/book").field("name", "Book Two").field("isbn", "9780261102217");
        expect(res.status).toBe(409);
    });

    it("allows the same ISBN across different users", async () => {
        const otherUser = await createAuthenticatedUser(app);
        await user.agent.post("/api/rest/book").field("name", "Shared ISBN Book").field("isbn", "9780261102217");
        const res = await otherUser.agent.post("/api/rest/book").field("name", "Shared ISBN Book").field("isbn", "9780261102217");
        expect(res.status).toBe(200);
    });
});

describe("GET /book/:id", () => {
    it("fetches a book the user owns", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "The Hobbit");
        const id = createRes.body;

        const res = await user.agent.get(`/api/rest/book/${id}`);
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({id, name: "The Hobbit"});
        expect(res.body.authors).toEqual([]);
        expect(res.body.stocks).toEqual([]);
    });

    it("404s for a book belonging to another user", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Private Book");
        const id = createRes.body;

        const otherUser = await createAuthenticatedUser(app);
        const res = await otherUser.agent.get(`/api/rest/book/${id}`);
        expect(res.status).toBe(404);
    });

    it("404s for a nonexistent id", async () => {
        const res = await user.agent.get("/api/rest/book/999999999");
        expect(res.status).toBe(404);
    });

    it("reports who added the book (created_by)", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Attributed Book");
        const id = createRes.body;

        const res = await user.agent.get(`/api/rest/book/${id}`);
        expect(res.body.created_by).toBe(user.name);
    });
});

describe("PUT /book/:id", () => {
    it("updates fields and reconciles the author list", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Draft Title");
        const id = createRes.body;

        const authorRes = await user.agent.post("/api/rest/author").send({name: "Jane Author"});
        const authorId = authorRes.body.id;

        const updateRes = await user.agent.put(`/api/rest/book/${id}`).send({
            name: "Final Title",
            description: "A great book.",
            isbn: null,
            category_ids: [],
            language_code: null,
            authors: [authorId],
            publisher: "Acme",
            published_date: "2020-01-01",
            pages: 42,
            format_id: null,
        });
        expect(updateRes.status).toBe(200);

        const getRes = await user.agent.get(`/api/rest/book/${id}`);
        expect(getRes.body).toMatchObject({name: "Final Title", description: "A great book.", publisher: "Acme"});
        expect(getRes.body.authors).toEqual([{id: authorId, name: "Jane Author"}]);
    });

    it("404s updating a book that doesn't exist", async () => {
        const res = await user.agent.put("/api/rest/book/999999999").send({name: "X"});
        expect(res.status).toBe(404);
    });

    it("sets and clears the reading status", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Reading Status Book");
        const id = createRes.body;

        const updateRes = await user.agent.put(`/api/rest/book/${id}/reading-status`).send({reading_status: 1});
        expect(updateRes.status).toBe(200);

        const getRes = await user.agent.get(`/api/rest/book/${id}`);
        expect(getRes.body.reading_status).toBe(1);

        const clearRes = await user.agent.put(`/api/rest/book/${id}/reading-status`).send({reading_status: null});
        expect(clearRes.status).toBe(200);

        const clearedRes = await user.agent.get(`/api/rest/book/${id}`);
        expect(clearedRes.body.reading_status).toBeNull();
    });

    it("400s on an invalid reading status", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Bad Reading Status Book");
        const id = createRes.body;

        const res = await user.agent.put(`/api/rest/book/${id}/reading-status`).send({reading_status: 99});
        expect(res.status).toBe(400);
    });
});

describe("DELETE /book/:id", () => {
    it("deletes a book the user owns", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Disposable Book");
        const id = createRes.body;

        const deleteRes = await user.agent.delete(`/api/rest/book/${id}`);
        expect(deleteRes.status).toBe(200);

        const getRes = await user.agent.get(`/api/rest/book/${id}`);
        expect(getRes.status).toBe(404);
    });

    it("404s for a nonexistent book", async () => {
        const res = await user.agent.delete("/api/rest/book/999999999");
        expect(res.status).toBe(404);
    });
});

describe("GET /book/search", () => {
    it("sorts by inferred surname in both directions, preserving all authors and putting missing names last", async () => {
        const fixtures = [
            {name: "Z Title", authors: ["  jane   Austen  ", "Zoe Zulu"]},
            {name: "A Title", authors: ["brown, Alice"]},
            {name: "M Title", authors: ["Plato"]},
            {name: "Missing Author", authors: []},
            {name: "Blank Author", authors: ["   "]},
        ];
        const ids: number[] = [];
        for (const fixture of fixtures) {
            const created = await user.agent.post("/api/rest/book").field("name", fixture.name);
            expect(created.status).toBe(200);
            ids.push(created.body);
            const authors: number[] = [];
            for (const name of fixture.authors) {
                const author = await user.agent.post("/api/rest/author").send({name});
                expect(author.status).toBe(200);
                authors.push(author.body.id);
            }
            const updated = await user.agent.put(`/api/rest/book/${created.body}`).send({
                name: fixture.name, authors,
            });
            expect(updated.status).toBe(200);
        }
        for (const [sort, order] of [
            [SortType.AUTHOR_LAST_NAME_ASC, [0, 1, 2, 4, 3]],
            [SortType.AUTHOR_LAST_NAME_DESC, [2, 1, 0, 4, 3]],
        ] as const) {
            const res = await user.agent.get("/api/rest/book/search").query({sort});
            expect(res.status).toBe(200);
            const body: ISearchResponse = res.body;
            expect(body.books.map(book => book.id)).toEqual(order.map(index => ids[index]));
            expect(body.books.find(book => book.id === ids[0])?.authors).toHaveLength(2);
            expect(body.total).toBe(fixtures.length);
        }
    });

    it.each([
        [SortType.PUBLISHED_OLDEST, [0, 1, 2]],
        [SortType.PUBLISHED_NEWEST, [1, 0, 2]],
        [SortType.PUBLISHER_ASC, [0, 1, 2]],
        [SortType.PUBLISHER_DESC, [1, 0, 2]],
        [SortType.PAGES_ASC, [0, 1, 2]],
        [SortType.PAGES_DESC, [1, 0, 2]],
        [SortType.CATEGORY_ASC, [0, 1, 2]],
        [SortType.CATEGORY_DESC, [1, 0, 2]],
    ])("sorts metadata with %s and puts missing values last", async (sort, order) => {
        const ids: number[] = [];
        const fixtures = [
            {name: "Z Title", publisher: "alpha", pages: 9, published_date: "1999-01-01", category: "alpha"},
            {name: "A Title", publisher: "Beta", pages: 100, published_date: "2024-01-01", category: "Beta"},
            {name: "Missing Metadata", publisher: "", pages: null, published_date: null, category: null},
        ];
        for (const fixture of fixtures) {
            let categoryId: number | null = null;
            if (fixture.category) {
                const category = await user.agent.post("/api/rest/category").send({name: fixture.category});
                expect(category.status).toBe(200);
                categoryId = category.body.id;
            }
            const created = await user.agent.post("/api/rest/book").field("name", fixture.name);
            expect(created.status).toBe(200);
            ids.push(created.body);
            const updated = await user.agent.put(`/api/rest/book/${created.body}`).send({
                name: fixture.name, publisher: fixture.publisher, pages: fixture.pages,
                published_date: fixture.published_date, category_ids: categoryId ? [categoryId] : [], authors: [],
            });
            expect(updated.status).toBe(200);
        }
        const res = await user.agent.get("/api/rest/book/search").query({sort});
        expect(res.status).toBe(200);
        const body: ISearchResponse = res.body;
        expect(body.books.map(book => book.id)).toEqual(order.map(index => ids[index]));
        expect(body.total).toBe(fixtures.length);
    });

    it("uses book ID to keep tied metadata sorts stable across pages", async () => {
        const created = await user.agent.post("/api/rest/book").field("name", "Tied Title");
        expect(created.status).toBe(200);
        const db = appService.getDatabasePool();
        await db.query("UPDATE books SET publisher = 'Same Publisher' WHERE id = $1", [created.body]);
        await db.query(`
            INSERT INTO books (name, vault_id, user_created, publisher)
            SELECT 'Tied Title', vault_id, user_created, 'Same Publisher'
            FROM books CROSS JOIN generate_series(1, 50) WHERE id = $1
        `, [created.body]);
        const first = await user.agent.get("/api/rest/book/search").query({sort: SortType.PUBLISHER_ASC, page: 0});
        const second = await user.agent.get("/api/rest/book/search").query({sort: SortType.PUBLISHER_ASC, page: 1});
        expect(first.status).toBe(200);
        expect(second.status).toBe(200);
        const firstBody: ISearchResponse = first.body;
        const secondBody: ISearchResponse = second.body;
        expect(firstBody.books).toHaveLength(50);
        expect(secondBody.books).toHaveLength(1);
        expect(firstBody.total).toBe(51);
        const ids = [...firstBody.books, ...secondBody.books].map(book => book.id);
        expect(new Set(ids).size).toBe(51);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    it("finds a book by (partial, case-insensitive) name", async () => {
        await user.agent.post("/api/rest/book").field("name", "The Great Gatsby");
        const res = await user.agent.get("/api/rest/book/search").query({query: "great gatsby"});
        expect(res.status).toBe(200);
        expect(res.body.books.some((b: any) => b.name === "The Great Gatsby")).toBe(true);
    });

    it("finds a book by a copy's (partial, case-insensitive) stock code", async () => {
        const bookId = (await user.agent.post("/api/rest/book").field("name", "Stock Code Book")).body;
        const locationId = (await user.agent.post("/api/rest/location").send({name: "Stock Code Shelf"})).body.id;
        const {code} = (await user.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId})).body;

        const res = await user.agent.get("/api/rest/book/search").query({query: code.slice(1).toLowerCase()});
        expect(res.status).toBe(200);
        expect(res.body.books.map((b: any) => b.id)).toEqual([bookId]);

        const otherUser = await createAuthenticatedUser(app);
        const otherRes = await otherUser.agent.get("/api/rest/book/search").query({query: code});
        expect(otherRes.body.books).toEqual([]);
    });

    it("only returns the caller's own books", async () => {
        const otherUser = await createAuthenticatedUser(app);
        await otherUser.agent.post("/api/rest/book").field("name", "Someone Else's Book");

        const res = await user.agent.get("/api/rest/book/search").query({query: "Someone Else's Book"});
        expect(res.body.books).toEqual([]);
    });

    it("does not leak another user's books via a matching ISBN (security audit #1)", async () => {
        // Regression test for an `AND`/`OR` precedence bug: the query used
        // to be `books.user_id = $1 AND name ILIKE $2 OR isbn ILIKE $3`,
        // which (without parentheses around the name/isbn pair) evaluates as
        // `(books.user_id = $1 AND name ILIKE $2) OR (isbn ILIKE $3)` -
        // escaping the user_id scoping entirely for any book whose ISBN
        // happened to match, regardless of who owns it.
        const otherUser = await createAuthenticatedUser(app);
        await otherUser.agent.post("/api/rest/book").field("name", "Someone Else's Book").field("isbn", "9780261102217");

        const res = await user.agent.get("/api/rest/book/search").query({query: "978026110"});
        expect(res.body.books).toEqual([]);
    });

    it("assigns several categories and finds the book under each of them", async () => {
        const ids: number[] = [];
        for (const name of ["Zoology multi", "History multi"]) {
            ids.push((await user.agent.post("/api/rest/category").send({name})).body.id);
        }
        const {body: id} = await user.agent.post("/api/rest/book").field("name", "Multi Category Book");
        const save = (extra: object) => user.agent.put(`/api/rest/book/${id}`).send({name: "Multi Category Book", authors: [], ...extra});
        const categoriesOfBook = async () => (await user.agent.get(`/api/rest/book/${id}`)).body.category_ids;

        // Unknown ids are ignored; the rest come back ordered by category name.
        expect((await save({category_ids: [...ids, 999999999]})).status).toBe(200);
        expect(await categoriesOfBook()).toEqual([ids[1], ids[0]]);

        for (const categoryId of [ids[0], ids[1], ids.join(",")]) {
            const res = await user.agent.get("/api/rest/book/search").query({category_id: categoryId});
            expect(res.body.books.map((b: any) => b.id)).toEqual([id]);
            expect(res.body.total).toBe(1);
        }

        // Leaving category_ids out keeps them; an empty list removes them.
        await save({});
        expect(await categoriesOfBook()).toHaveLength(2);
        await save({category_ids: []});
        expect(await categoriesOfBook()).toEqual([]);
    });

    it("filters by category_id", async () => {
        const categoryRes = await user.agent.post("/api/rest/category").send({name: "Sci-Fi Search Test"});
        const categoryId = categoryRes.body.id;

        const createRes = await user.agent.post("/api/rest/book").field("name", "Categorized Book");
        await user.agent.put(`/api/rest/book/${createRes.body}`).send({
            name: "Categorized Book", category_ids: categoryId ? [categoryId] : [], authors: [],
        });

        const res = await user.agent.get("/api/rest/book/search").query({category_id: categoryId});
        expect(res.body.books.some((b: any) => b.id === createRes.body)).toBe(true);
    });

    it("filters by WANT_TO_READ and CURRENTLY_READING reading status", async () => {
        const wantToReadRes = await user.agent.post("/api/rest/book").field("name", "Want To Read Search Book");
        await user.agent.put(`/api/rest/book/${wantToReadRes.body}/reading-status`).send({reading_status: 0});

        const currentlyReadingRes = await user.agent.post("/api/rest/book").field("name", "Currently Reading Search Book");
        await user.agent.put(`/api/rest/book/${currentlyReadingRes.body}/reading-status`).send({reading_status: 1});

        const wantToReadSearch = await user.agent.get("/api/rest/book/search").query({filters: "WANT_TO_READ"});
        expect(wantToReadSearch.body.books.some((b: any) => b.id === wantToReadRes.body)).toBe(true);
        expect(wantToReadSearch.body.books.some((b: any) => b.id === currentlyReadingRes.body)).toBe(false);

        const currentlyReadingSearch = await user.agent.get("/api/rest/book/search").query({filters: "CURRENTLY_READING"});
        expect(currentlyReadingSearch.body.books.some((b: any) => b.id === currentlyReadingRes.body)).toBe(true);
        expect(currentlyReadingSearch.body.books.some((b: any) => b.id === wantToReadRes.body)).toBe(false);
    });
});

describe("GET /book/counters", () => {
    it("counts the caller's books", async () => {
        await user.agent.post("/api/rest/book").field("name", "Counted Book");
        const res = await user.agent.get("/api/rest/book/counters");
        expect(res.status).toBe(200);
        expect(res.body.total).toBeGreaterThanOrEqual(1);
    });

    it("counts books by reading status", async () => {
        const createRes = await user.agent.post("/api/rest/book").field("name", "Counted Reading Status Book");
        await user.agent.put(`/api/rest/book/${createRes.body}/reading-status`).send({reading_status: 0});

        const res = await user.agent.get("/api/rest/book/counters");
        expect(res.status).toBe(200);
        expect(res.body.wantToRead).toBeGreaterThanOrEqual(1);
        expect(res.body.currentlyReading).toBeGreaterThanOrEqual(0);
    });
});

describe("POST /book/isbn/:isbn (external metadata lookup)", () => {
    /**
     * GOOGLE_BOOKS_API_KEY is forced empty in tests (see test/setup/testEnv.js),
     * so Google Books is skipped entirely. The mock covers Open Library
     * `search.json` plus the covers API; other OL/Wikipedia/store URLs fall
     * through to an empty JSON body. If a real key is ever configured in a
     * developer `.env`, testEnv still wins so this path stays deterministic.
     */
    function mockOpenLibraryMetadata(overrides: {title?: string; authorName?: string[]; pages?: number} = {}) {
        mockedAxios.get.mockImplementation((url: string) => {
            if (url.includes("openlibrary.org/search.json")) {
                return Promise.resolve({
                    status: 200,
                    data: {
                        docs: [{
                            title: overrides.title ?? "Mocked Book Title",
                            author_name: overrides.authorName ?? ["Mock Author"],
                            subject: ["Fiction"],
                            publisher: ["Mock Publisher"],
                            first_publish_year: 1999,
                            number_of_pages_median: overrides.pages ?? 123,
                            language: ["eng"],
                        }],
                    },
                });
            }
            if (url.includes("covers.openlibrary.org")) {
                return Promise.resolve({
                    status: 200,
                    headers: {"content-type": "image/jpeg"},
                    data: Buffer.alloc(1000, 1),
                });
            }
            return Promise.resolve({status: 200, data: {}});
        });
    }

    it("creates a book from a mocked Open Library response", async () => {
        mockOpenLibraryMetadata();

        const res = await user.agent.post("/api/rest/book/isbn/9780261102217");
        expect(res.status).toBe(200);
        const id = res.body;

        const getRes = await user.agent.get(`/api/rest/book/${id}`);
        expect(getRes.body).toMatchObject({
            name: "Mocked Book Title",
            publisher: "Mock Publisher",
            pages: 123,
            language_code: "en",
        });
        expect(getRes.body.authors).toEqual([{id: expect.any(Number), name: "Mock Author"}]);
    });

    it("fills empty metadata when the ISBN is already on a thin manual row", async () => {
        const created = await user.agent.post("/api/rest/book")
            .field("name", "Thin Manual Book")
            .field("isbn", "9780261102217");
        expect(created.status).toBe(200);

        mockOpenLibraryMetadata({title: "Looked Up Title"});
        const rescan = await user.agent.post("/api/rest/book/isbn/9780261102217");
        expect(rescan.status).toBe(200);
        expect(rescan.body).toBe(created.body);

        const getRes = await user.agent.get(`/api/rest/book/${created.body}`);
        expect(getRes.body).toMatchObject({
            name: "Thin Manual Book",
            publisher: "Mock Publisher",
            pages: 123,
            language_code: "en",
        });
        expect(getRes.body.authors).toEqual([{id: expect.any(Number), name: "Mock Author"}]);
    });

    it("reuses the existing book on a second lookup of the same ISBN (find-or-create)", async () => {
        mockOpenLibraryMetadata({title: "Repeatable Book"});

        const first = await user.agent.post("/api/rest/book/isbn/9780261102217");
        const second = await user.agent.post("/api/rest/book/isbn/9780261102217");
        expect(second.text).toBe(first.text);
    });

    it("rejects a malformed ISBN", async () => {
        const res = await user.agent.post("/api/rest/book/isbn/not-an-isbn");
        expect(res.status).toBe(400);
    });

    it("404s when no metadata is found anywhere", async () => {
        mockedAxios.get.mockResolvedValue({status: 200, data: {}});
        const res = await user.agent.post("/api/rest/book/isbn/9780261102217");
        expect(res.status).toBe(404);
    });

    it("falls back to Open Library when Google Books succeeds with no matching volume", async () => {
        const apiKeySpy = jest.spyOn(appService, "getGoogleApiKey").mockReturnValue("test-key");
        mockedAxios.get.mockImplementation((url: string) => {
            if (url.includes("googleapis.com")) {
                return Promise.resolve({data: {items: []}}); // No error - just no match.
            }
            if (url.includes("openlibrary.org/search.json")) {
                return Promise.resolve({data: {docs: [{title: "Found Via Fallback", author_name: ["Fallback Author"]}]}});
            }
            return Promise.resolve({data: {}});
        });

        const res = await user.agent.post("/api/rest/book/isbn/9780261102217");
        expect(res.status).toBe(200);

        const getRes = await user.agent.get(`/api/rest/book/${res.body}`);
        expect(getRes.body).toMatchObject({name: "Found Via Fallback"});

        apiKeySpy.mockRestore();
    });
});

describe("POST /book/:id/cover/find (existing-book cover lookup)", () => {
    it("finds and saves a cover for a book with an ISBN but no cover", async () => {
        const bookRes = await user.agent.post("/api/rest/book").field("name", "Coverless Book").field("isbn", "9780261102217");
        const bookId = bookRes.body;

        mockedAxios.get.mockImplementation((url: string) => {
            if (url.includes("openlibrary.org/search.json")) {
                return Promise.resolve({data: {}}); // No metadata match - only the cover matters here.
            }
            if (url.includes("covers.openlibrary.org")) {
                return Promise.resolve({status: 200, headers: {"content-type": "image/jpeg"}, data: Buffer.alloc(1000)});
            }
            return Promise.resolve({data: {}});
        });

        const res = await user.agent.post(`/api/rest/book/${bookId}/cover/find`);
        expect(res.status).toBe(200);
        expect(res.body).toContain("covers.openlibrary.org");

        const getRes = await user.agent.get(`/api/rest/book/${bookId}`);
        expect(getRes.body.image_url).toBe(res.body);
    });

    it("falls back to LibraryThing when Open Library has no cover either", async () => {
        const apiKeySpy = jest.spyOn(appService, "getLibraryThingApiKey").mockReturnValue("test-lt-key");
        const bookRes = await user.agent.post("/api/rest/book").field("name", "LibraryThing Book").field("isbn", "9780261102217");
        const bookId = bookRes.body;

        mockedAxios.get.mockImplementation((url: string) => {
            if (url.includes("openlibrary.org/search.json")) {
                return Promise.resolve({data: {}});
            }
            if (url.includes("covers.openlibrary.org")) {
                return Promise.resolve({status: 200, headers: {}}); // No image Content-Type - Open Library has none.
            }
            if (url.includes("covers.librarything.com")) {
                return Promise.resolve({status: 200, headers: {"content-type": "image/jpeg"}, data: Buffer.alloc(2000)});
            }
            return Promise.resolve({data: {}});
        });

        const res = await user.agent.post(`/api/rest/book/${bookId}/cover/find`);
        expect(res.status).toBe(200);
        expect(res.body).toContain("covers.librarything.com");

        apiKeySpy.mockRestore();
    });

    it("treats LibraryThing's 1x1 placeholder GIF as no cover found", async () => {
        const apiKeySpy = jest.spyOn(appService, "getLibraryThingApiKey").mockReturnValue("test-lt-key");
        const bookRes = await user.agent.post("/api/rest/book").field("name", "No Cover Anywhere Book").field("isbn", "9780261102217");
        const bookId = bookRes.body;

        mockedAxios.get.mockImplementation((url: string) => {
            if (url.includes("openlibrary.org/search.json")) {
                return Promise.resolve({data: {}});
            }
            if (url.includes("covers.openlibrary.org")) {
                return Promise.resolve({status: 200, headers: {}});
            }
            if (url.includes("covers.librarything.com")) {
                // The real placeholder - a tiny transparent GIF, but with a genuine image Content-Type.
                return Promise.resolve({status: 200, headers: {"content-type": "image/gif"}, data: Buffer.alloc(50)});
            }
            return Promise.resolve({data: {}});
        });

        const res = await user.agent.post(`/api/rest/book/${bookId}/cover/find`);
        expect(res.status).toBe(404);

        apiKeySpy.mockRestore();
    });

    it("404s when no cover is found anywhere and LIBRARYTHING_API_KEY isn't configured", async () => {
        const bookRes = await user.agent.post("/api/rest/book").field("name", "Truly Coverless Book").field("isbn", "9780261102217");
        const bookId = bookRes.body;

        mockedAxios.get.mockImplementation((url: string) => {
            if (url.includes("covers.openlibrary.org")) {
                return Promise.resolve({status: 200, headers: {}});
            }
            return Promise.resolve({data: {}});
        });

        const res = await user.agent.post(`/api/rest/book/${bookId}/cover/find`);
        expect(res.status).toBe(404);
    });

    it("400s when the book has no ISBN", async () => {
        const bookRes = await user.agent.post("/api/rest/book").field("name", "No ISBN Book");
        const res = await user.agent.post(`/api/rest/book/${bookRes.body}/cover/find`);
        expect(res.status).toBe(400);
    });

    it("404s for a book belonging to another user", async () => {
        const bookRes = await user.agent.post("/api/rest/book").field("name", "Private Book").field("isbn", "9780261102217");
        const otherUser = await createAuthenticatedUser(app);
        const res = await otherUser.agent.post(`/api/rest/book/${bookRes.body}/cover/find`);
        expect(res.status).toBe(404);
    });
});

describe("book stock lifecycle", () => {
    async function createLocation(agent: ITestUser["agent"], name: string) {
        const res = await agent.post("/api/rest/location").send({name, description: ""});
        return res.body.id;
    }

    it("adds, updates (loans) and removes a stock", async () => {
        const bookRes = await user.agent.post("/api/rest/book").field("name", "Stocked Book");
        const bookId = bookRes.body;
        const locationId = await createLocation(user.agent, "Main Shelf");

        const addRes = await user.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId});
        expect(addRes.status).toBe(200);
        const stockId = addRes.body.id;
        expect(addRes.body.status).toBe(0);

        // Can't create a stock as already-booked.
        const bookedCreateRes = await user.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 2, location_id: locationId});
        expect(bookedCreateRes.status).toBe(406);

        const updateRes = await user.agent
            .put(`/api/rest/book/${bookId}/stock/${stockId}`)
            .send({status: 0, location_id: locationId, customer_id: null});
        expect(updateRes.status).toBe(200);

        const deleteRes = await user.agent.delete(`/api/rest/book/${bookId}/stock/${stockId}`);
        expect(deleteRes.status).toBe(200);
        expect(deleteRes.body).toBe(true);
    });

    it("records when a stock's label was printed, only within the caller's vault", async () => {
        const bookId = (await user.agent.post("/api/rest/book").field("name", "Labelled Book")).body;
        const locationId = await createLocation(user.agent, "Label Shelf");
        const stock = (await user.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId})).body;
        expect(stock.label_printed_at).toBeNull();
        const printedAt = async () => (await user.agent.get(`/api/rest/book/${bookId}`)).body.stocks
            .find((s: any) => s.id === stock.id).label_printed_at;

        const intruder = await createAuthenticatedUser(app, "Intruder");
        await intruder.agent.post("/api/rest/book/stock-labels/printed").send({codes: [stock.code]});
        expect(await printedAt()).toBeNull();

        await user.agent.post("/api/rest/book/stock-labels/printed").send({codes: []}).expect(400);
        await user.agent.post("/api/rest/book/stock-labels/printed").send({codes: [stock.code]}).expect(204);
        expect(await printedAt()).not.toBeNull();
    });

    it("lists copies with unprinted labels until they're printed, only for the caller's vault", async () => {
        const owner = await createAuthenticatedUser(app, "Labeller");
        const bookId = (await owner.agent.post("/api/rest/book").field("name", "Pending Book")).body;
        const locationId = await createLocation(owner.agent, "Shelf");
        const {code} = (await owner.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId})).body;
        const pending = async (who: ITestUser) => (await who.agent.get("/api/rest/book/stock-labels/pending").expect(200)).body;

        expect((await pending(owner)).stocks).toContainEqual({code, name: "Pending Book", image_url: null});
        expect((await pending(await createAuthenticatedUser(app))).total).toBe(0);

        const codes = (await pending(owner)).stocks.map((s: any) => s.code);
        await owner.agent.post("/api/rest/book/stock-labels/printed").send({codes}).expect(204);
        expect(await pending(owner)).toEqual({total: 0, stocks: []});
    });

    it("lists unprinted labels of one book by ISBN, in any formatting or ISBN-10/13 form", async () => {
        const owner = await createAuthenticatedUser(app, "Isbn Labeller");
        // Books go first: with a single location a new book would get a stock of its own right away.
        const bookIds = [
            // Stored hyphenated as ISBN-10 (manual entry); the scanner reads the EAN-13 of the same book.
            (await owner.agent.post("/api/rest/book").field("name", "Scanned Book").field("isbn", "0-306-40615-2")).body,
            (await owner.agent.post("/api/rest/book").field("name", "Other Book").field("isbn", "9780439023528")).body,
        ];
        const locationId = await createLocation(owner.agent, "Shelf");
        const [hobbit] = await Promise.all(bookIds.map(async (id) =>
            (await owner.agent.post(`/api/rest/book/${id}/stock`).send({status: 0, location_id: locationId})).body.code));
        const pending = (isbn: string) => owner.agent.get("/api/rest/book/stock-labels/pending").query({isbn});

        for (const isbn of ["9780306406157", "0306406152", "978-0-306-40615-7"]) {
            expect((await pending(isbn).expect(200)).body).toEqual({
                total: 1,
                stocks: [{code: hobbit, name: "Scanned Book", image_url: null}],
            });
        }
        expect((await pending("9780306406158").expect(400)).text).toMatch(/isbn/i);
        expect((await pending("9781861972712").expect(200)).body).toEqual({total: 0, stocks: []});

        // Another vault never sees these copies, even with the right ISBN.
        const intruder = await createAuthenticatedUser(app);
        expect((await intruder.agent.get("/api/rest/book/stock-labels/pending").query({isbn: "9780306406157"}).expect(200)).body.total).toBe(0);
    });

    it("refuses to add a stock to another user's book (security audit #2)", async () => {
        // Regression test for an IDOR: addBookStock checked that the
        // location/customer belonged to the caller, but never checked the
        // book itself, so any authenticated user could attach a stock (and
        // from there, read the book's title/ISBN/cover, and plant their own
        // data on the victim's book page) to a book they don't own.
        const otherUser = await createAuthenticatedUser(app, "Victim");
        const victimBookId = (await otherUser.agent.post("/api/rest/book").field("name", "Victim's Private Book")).body;
        const locationId = await createLocation(user.agent, "Attacker Shelf");

        const res = await user.agent.post(`/api/rest/book/${victimBookId}/stock`).send({status: 0, location_id: locationId});
        expect(res.status).toBe(404);
    });

    /**
     * Turns loans on for the user's (only) vault.
     */
    async function enableLoans(): Promise<void> {
        const vaults = await user.agent.get("/api/rest/vault");
        const res = await user.agent.put(`/api/rest/vault/${vaults.body[0].id}`).send({name: vaults.body[0].name, loansEnabled: true});
        expect(res.status).toBe(200);
    }

    it("refuses to put a stock on loan while the vault has loans disabled", async () => {
        const bookId = (await user.agent.post("/api/rest/book").field("name", "Unloanable Book")).body;
        const locationId = await createLocation(user.agent, "No Loan Shelf");
        const customerId = (await user.agent.post("/api/rest/customer").send({name: "Jane"})).body.id;
        const stockId = (await user.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId})).body.id;

        const res = await user.agent
            .put(`/api/rest/book/${bookId}/stock/${stockId}`)
            .send({status: 2, location_id: locationId, customer_id: customerId});
        expect(res.status).toBe(400);
    });

    it("loans a stock to a customer and returns it, recording loan history both times", async () => {
        await enableLoans();
        const bookRes = await user.agent.post("/api/rest/book").field("name", "Loanable Book");
        const bookId = bookRes.body;
        const locationId = await createLocation(user.agent, "Loan Shelf");
        const customerRes = await user.agent.post("/api/rest/customer").send({name: "Jane Borrower"});
        const customerId = customerRes.body.id;

        const stockRes = await user.agent.post(`/api/rest/book/${bookId}/stock`).send({status: 0, location_id: locationId});
        const stockId = stockRes.body.id;

        // Transition into "booked" (2) - this exact statement used to crash
        // with a Postgres 500 (42P08, "inconsistent types deduced for
        // parameter $1") before the $1::smallint cast fix in BooksRoute.ts.
        const loanRes = await user.agent
            .put(`/api/rest/book/${bookId}/stock/${stockId}`)
            .send({status: 2, location_id: locationId, customer_id: customerId});
        expect(loanRes.status).toBe(200);
        expect(loanRes.body).toMatchObject({status: 2, customer_id: customerId});

        const afterLoanRes = await user.agent.get(`/api/rest/book/${bookId}`);
        expect(afterLoanRes.body.stocks[0]).toMatchObject({status: 2, customer_id: customerId});

        const returnRes = await user.agent
            .put(`/api/rest/book/${bookId}/stock/${stockId}`)
            .send({status: 0, location_id: locationId, customer_id: null});
        expect(returnRes.status).toBe(200);
        expect(returnRes.body.customer_id).toBeNull();

        const today = new Date().toISOString().slice(0, 10);
        const reportRes = await user.agent
            .get("/api/rest/loans/report")
            .query({date_from: today, date_to: today});
        expect(reportRes.status).toBe(200);
        const entry = reportRes.body.rows.find((l: any) => l.stockCode === stockRes.body.code);
        expect(entry).toBeDefined();
        expect(entry.returnedAt).not.toBeNull();
    });

    it("404s adding a stock at a location that doesn't belong to the user", async () => {
        const bookRes = await user.agent.post("/api/rest/book").field("name", "Another Stocked Book");
        const otherUser = await createAuthenticatedUser(app);
        const otherLocationId = await createLocation(otherUser.agent, "Someone Else's Shelf");

        const res = await user.agent.post(`/api/rest/book/${bookRes.body}/stock`).send({status: 0, location_id: otherLocationId});
        expect(res.status).toBe(404);
    });
});

describe("GET /book/search (filters and sorting)", () => {
    const search = async (params: string): Promise<string[]> => {
        const res = await user.agent.get(`/api/rest/book/search?${params}`);
        expect(res.status).toBe(200);
        return res.body.books.map((b: {name: string}) => b.name);
    };

    /** One book per name, each with its own author. */
    const seed = async () => {
        const vaultId = (await appService.getDatabasePool().query("SELECT vault_id FROM books WHERE id = $1",
            [(await user.agent.post("/api/rest/book").field("name", "No author")).body])).rows[0].vault_id;
        const ids: Record<string, {book: number; author: number}> = {};
        for (const [book, author] of [["A", "Ursula Zimmer"], ["B", "Adams, Zoe"], ["C", "Kurt Vonnegut Jr."]]) {
            const bookId = (await user.agent.post("/api/rest/book").field("name", book)).body;
            const authorId = (await appService.getDatabasePool().query("INSERT INTO authors (name, vault_id) VALUES ($1, $2) RETURNING id", [author, vaultId])).rows[0].id;
            await appService.getDatabasePool().query("INSERT INTO book_authors (book_id, author_id, vault_id) VALUES ($1, $2, $3)", [bookId, authorId, vaultId]);
            ids[book] = {book: bookId, author: authorId};
        }
        return ids;
    };

    it("ignores name suffixes and reads \"Last, First\" when sorting by author", async () => {
        await seed();
        expect(await search("sort=AUTHOR_LAST_NAME_ASC")).toEqual(["B", "C", "A", "No author"]);
        expect(await search("sort=AUTHOR_LAST_NAME_DESC")).toEqual(["A", "C", "B", "No author"]);
    });

    it("filters by author, language and publication year", async () => {
        const ids = await seed();
        await appService.getDatabasePool().query("UPDATE books SET language_code = 'ca', published_date = '1990-06-01' WHERE id = $1", [ids.A.book]);

        expect(await search(`author=${ids.C.author}`)).toEqual(["C"]);
        expect(await search("language=ca")).toEqual(["A"]);
        expect(await search("year_from=1990&year_to=1990")).toEqual(["A"]);
        expect(await search("year_from=1991")).toEqual([]);
        expect(await search("filters=NO_CATEGORY&language=ca")).toEqual(["A"]);
        expect(await search("filters=HAS_EBOOK")).toEqual([]);
        expect(await search("filters=READ")).toEqual([]);
    });

    it("ignores malformed values", async () => {
        await seed();
        expect(await search("author=abc&format=-1&location=1.5&language=xyz&year_from=99999&sort=PUBLISHED_NEWEST")).toHaveLength(4);
        expect(await search("sort=CATEGORY_ASC&sort=DROP")).toHaveLength(4);
    });

    it("never returns another vault's books for a foreign author id", async () => {
        const ids = await seed();
        const otherUser = await createAuthenticatedUser(app);
        const res = await otherUser.agent.get(`/api/rest/book/search?author=${ids.A.author}`);
        expect(res.body.books).toEqual([]);
    });
});
