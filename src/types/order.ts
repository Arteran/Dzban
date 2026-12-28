export interface OrderFields {
  name: string;
  phone: string;
}

export type OrderErrors = Partial<Record<keyof OrderFields, string>>;
