/** What a vault prints on every library card besides the customer's own data. */
export interface CardSettingsFields {
    /** Label of the first extra line on the card. */
    field1_label: string | null;
    /** Text of the first extra line. */
    field1_value: string | null;
    /** Label of the second extra line. */
    field2_label: string | null;
    /** Text of the second extra line. */
    field2_value: string | null;
}

/** One customer's card data as stored. */
export interface CustomerCardRow {
    /** Customer id. */
    id: number;
    /** Public id of the card, used in the QR code instead of the sequential id so cards cannot be guessed. */
    uuid: string;
    /** Customer name printed on the card. */
    name: string;
    /** Name of the customer's group, if any. */
    group_name: string | null;
    /** YYYY-MM-DD */
    member_since: string;
    /** Customer photo bytes, or null for none. */
    photo: Buffer | null;
}
