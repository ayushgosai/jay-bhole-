const ones = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function convertBelowThousand(num: number): string {
  let str = "";
  if (num >= 100) {
    str += ones[Math.floor(num / 100)] + " Hundred ";
    num %= 100;
  }
  if (num > 0) {
    if (num < 20) {
      str += ones[num] + " ";
    } else {
      str += tens[Math.floor(num / 10)] + " ";
      if (num % 10 > 0) {
        str += ones[num % 10] + " ";
      }
    }
  }
  return str.trim();
}

export function numberToIndianWords(amount: number): string {
  if (amount === 0) return "Zero Rupees Only";
  if (amount < 0) return "Negative " + numberToIndianWords(Math.abs(amount));

  const num = Math.floor(amount);

  const crores = Math.floor(num / 10000000);
  let remainder = num % 10000000;

  const lakhs = Math.floor(remainder / 100000);
  remainder %= 100000;

  const thousands = Math.floor(remainder / 1000);
  remainder %= 1000;

  const hundreds = remainder;

  let words = "";

  if (crores > 0) {
    words += convertBelowThousand(crores) + " Crore ";
  }
  if (lakhs > 0) {
    words += convertBelowThousand(lakhs) + " Lakh ";
  }
  if (thousands > 0) {
    words += convertBelowThousand(thousands) + " Thousand ";
  }
  if (hundreds > 0) {
    words += convertBelowThousand(hundreds) + " ";
  }

  words = words.trim();
  return words ? `${words} Rupees Only` : "Zero Rupees Only";
}
