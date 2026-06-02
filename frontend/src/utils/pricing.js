export const getComparePrice = (product) => {
  const price = Number(product?.price);
  const comparePrice = Number(product?.comparePrice);

  if (!Number.isFinite(price) || !Number.isFinite(comparePrice)) return null;
  if (comparePrice <= price) return null;

  return comparePrice;
};

export const getDiscountPercent = (product) => {
  const price = Number(product?.price);
  const comparePrice = getComparePrice(product);

  if (!comparePrice || !Number.isFinite(price) || comparePrice <= 0) return 0;

  return Math.round(((comparePrice - price) / comparePrice) * 100);
};

export const getPromoSummary = (products = []) => {
  const discountedProducts = products
    .map((product) => ({
      product,
      discountPercent: getDiscountPercent(product)
    }))
    .filter(({ discountPercent }) => discountPercent > 0);

  if (!discountedProducts.length) return null;

  const bestOffer = discountedProducts.reduce((best, current) =>
    current.discountPercent > best.discountPercent ? current : best
  );

  return {
    bestDiscountPercent: bestOffer.discountPercent,
    bestOffer: bestOffer.product,
    discountedCount: discountedProducts.length,
    categoryCount: new Set(discountedProducts.map(({ product }) => product.category).filter(Boolean)).size
  };
};
