/** What a vault prints on every library card, besides the customer's own data. */
export interface ICardSettings {
    /** Label of the first extra line printed on the card, or null. */
    field1_label: string | null;
    /** Value of the first extra line printed on the card, or null. */
    field1_value: string | null;
    /** Label of the second extra line printed on the card, or null. */
    field2_label: string | null;
    /** Value of the second extra line printed on the card, or null. */
    field2_value: string | null;
    /** Background image as a data URI, or null. */
    background: string | null;
    /** False for a public institution: cards carry no photo and no space for one. */
    photos_allowed: boolean;
}

/** One customer's card data. */
export interface ICustomerCard {
    /** Customer id. */
    id: number;
    /** What the card's barcode carries. */
    uuid: string;
    /** Customer's full name. */
    name: string;
    /** Name of the customer group the customer belongs to, or null. */
    group_name: string | null;
    /** YYYY-MM-DD */
    member_since: string;
    /** Photo as a data URI, or null. */
    photo: string | null;
}

/** What scanning a card shows. */
export interface ICardActivity {
    /** The customer whose card was scanned. */
    customer: ICustomerCard;
    /** Books the customer currently has on loan. */
    loans: {code: string; name: string; loaned_at: string | null}[];
    /** Past loans of the customer, most recent first. */
    history: {stock_code: string; book_name: string; loaned_at: string; returned_at: string | null}[];
}
