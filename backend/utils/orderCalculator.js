export function calculateSubtotal(price, quantity) {
    return price * quantity;
}

export function calculateDiscount(amount, discountPercentage) {
    return amount * discountPercentage / 100;
}

export function calculateFinalAmount(amount, discount) {
    return amount - discount;
}