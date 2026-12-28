export interface OrderFields {
  name: string;
  phone: string;
}

export type OrderErrors = Partial<Record<keyof OrderFields, string>>;

const UKRAINIAN_PHONE = /^(\+?38)?0\d{9}$/;

export const validateOrder = ({ name, phone }: OrderFields): OrderErrors => {
  const errors: OrderErrors = {};
  if (!name.trim()) errors.name = 'Напишіть, як до вас звертатися';
  if (!UKRAINIAN_PHONE.test(phone.replace(/[\s()-]/g, ''))) {
    errors.phone = 'Потрібен номер на зразок 067 123 45 67';
  }
  return errors;
};
