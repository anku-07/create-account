const wholeRupees = new Intl.NumberFormat("en-IN");

export function formatRupees(paise: number) {
  const rupees = Math.trunc(paise / 100);
  const cents = String(paise % 100).padStart(2, "0");
  return `₹${wholeRupees.format(rupees)}.${cents}`;
}
