import {BookStockStatusEnum} from "@vaultisse/types/book/IBookStock";

/**
 * Minimal identity fields for a single physical copy of a book.
 *
 * @example
 * const s: IBookStockBase = { id: 5, code: "a1b2c3d4e5", status: BookStockStatusEnum.AVAILABLE };
 */
export interface IBookStockBase {
    /** Copy id. */
    id: number;
    /** Code of the copy (printed on its label). */
    code: string;
    /** Status of the copy (available, booked, damaged, ...). */
    status: BookStockStatusEnum;
}
