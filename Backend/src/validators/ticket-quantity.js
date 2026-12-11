export const isValidTicketQuantity = (value) => (
  Number.isSafeInteger(value) && value >= 1
);
