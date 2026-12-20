-- v1.3.16: a book can have several categories (issue #52).
-- Moves books.category_id into the new book_categories table.
-- New installs skip this file: databaseSchema.sql already includes it.

-- Categories assigned to a book (a book can have any number of them).
CREATE TABLE book_categories
(
    book_id     INT NOT NULL REFERENCES books (id) ON DELETE CASCADE,
    category_id INT NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, category_id)
);

CREATE INDEX book_categories_category_id_idx ON book_categories (category_id);

INSERT INTO book_categories (book_id, category_id)
SELECT id, category_id
  FROM books
 WHERE category_id IS NOT NULL;

ALTER TABLE books DROP COLUMN category_id;
