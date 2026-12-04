const feeInRupees = 99;

export const consultation = {
  fee: `₹${feeInRupees}`,
  amountPaise: feeInRupees * 100,
  mode: "Online",
  hours: "Monday–Saturday, 10 AM–5 PM IST",
  phone: "+91 93450 33110",
};

export const founder = {
  id: "abinayasri",
  name: "Dr. Abinayasri",
  qualification: "BNYS",
  role: "Founder, Varna Naturals",
} as const;

export const practitioners = [
  founder,
  { id: "venkatesh", name: "Dr. Venkatesh", qualification: "BNYS", role: null },
] as const;
