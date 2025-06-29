export const CITIES = ["Islamabad", "Karachi", "Lahore"] as const;

export const AREAS: Record<typeof CITIES[number], string[]> = {
  Islamabad: [
    "F-6", "F-7", "F-8", "F-10", "F-11",
    "G-6", "G-7", "G-8", "G-9", "G-10", "G-11",
    "I-8", "I-9", "I-10",
    "Bahria Town", "DHA Defence", "E-11",
    "Bani Gala", "Chak Shahzad"
  ],
  Karachi: [
    "Clifton", "DHA Defence", "Gulshan-e-Iqbal", "North Nazimabad",
    "Saddar", "Tariq Road", "Bahadurabad", "PECHS",
    "Korangi", "Landhi", "Malir", "Shah Faisal Town",
    "Gulistan-e-Jauhar", "Federal B Area", "Buffer Zone",
    "Nazimabad", "Liaquatabad", "Orangi Town", "Baldia Town"
  ],
  Lahore: [
    "DHA Defence", "Model Town", "Gulberg", "Johar Town",
    "Bahria Town", "Cantt", "Allama Iqbal Town", "Wapda Town",
    "Garden Town", "Faisal Town", "Samanabad", "Ichhra",
    "Shadman", "Anarkali", "Mughalpura", "Shalimar Town"
  ],
};
