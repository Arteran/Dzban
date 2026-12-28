import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useShopStore } from '@/store/useShopStore';
import type { OrderErrors, OrderFields } from '@/types/order';
import { validateOrder } from '@/utils/validateOrder';

const EMPTY_FIELDS: OrderFields = { name: '', phone: '' };

export function useOrderForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [errors, setErrors] = useState<OrderErrors>({});
  const sendOrder = useShopStore((state) => state.sendOrder);

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setFields((current) => ({ ...current, [target.name]: target.value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateOrder(fields);
    setErrors(nextErrors);

    const [firstInvalid] = Object.keys(nextErrors);
    if (!firstInvalid) sendOrder();
    else formRef.current?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
  };

  return { formRef, fields, errors, handleChange, handleSubmit };
}
