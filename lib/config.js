// Business settings. Everything here is public (it ships to the browser).
export const CONFIG = {
  brand: "Mevagold",
  currency: "₹",
  locale: "en-IN",
  contactEmail: "mevagoldsathi@gmail.com",
  whatsapp: "7665309353",                       // optional; leave "" to hide it from the footer
  shipping: { flat: 90, freeAbove: 1500 },
  payment: {
    upiId: "jitendrababal335@oksbi",            // ← your real UPI ID
    accountName: "Jitendra Babal",
    accountNumber: "42080081948",
    ifsc: "SBIN0007799",
    bank: "SBI bank, Makrana"
  }
};
