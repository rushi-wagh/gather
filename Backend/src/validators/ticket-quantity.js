export function isValidTicketQuantity(value) {
  return Number.isSafeInteger(value) && value >= 1;
}
