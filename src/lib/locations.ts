
export const states = [
    { "value": "AN", "label": "Andaman and Nicobar Islands" },
    { "value": "AP", "label": "Andhra Pradesh" },
    { "value": "AR", "label": "Arunachal Pradesh" },
    { "value": "AS", "label": "Assam" },
    { "value": "BR", "label": "Bihar" },
    { "value": "CH", "label": "Chandigarh" },
    { "value": "CT", "label": "Chhattisgarh" },
    { "value": "DH", "label": "Dadra and Nagar Haveli and Daman and Diu" },
    { "value": "DL", "label": "Delhi" },
    { "value": "GA", "label": "Goa" },
    { "value": "GJ", "label": "Gujarat" },
    { "value": "HR", "label": "Haryana" },
    { "value": "HP", "label": "Himachal Pradesh" },
    { "value": "JK", "label": "Jammu and Kashmir" },
    { "value": "JH", "label": "Jharkhand" },
    { "value": "KA", "label": "Karnataka" },
    { "value": "KL", "label": "Kerala" },
    { "value": "LA", "label": "Ladakh" },
    { "value": "LD", "label": "Lakshadweep" },
    { "value": "MP", "label": "Madhya Pradesh" },
    { "value": "MH", "label": "Maharashtra" },
    { "value": "MN", "label": "Manipur" },
    { "value": "ML", "label": "Meghalaya" },
    { "value": "MZ", "label": "Mizoram" },
    { "value": "NL", "label": "Nagaland" },
    { "value": "OR", "label": "Odisha" },
    { "value": "PY", "label": "Puducherry" },
    { "value": "PB", "label": "Punjab" },
    { "value": "RJ", "label": "Rajasthan" },
    { "value": "SK", "label": "Sikkim" },
    { "value": "TN", "label": "Tamil Nadu" },
    { "value": "TG", "label": "Telangana" },
    { "value": "TR", "label": "Tripura" },
    { "value": "UP", "label": "Uttar Pradesh" },
    { "value": "UT", "label": "Uttarakhand" },
    { "value": "WB", "label": "West Bengal" }
];

export const cities: { [key: string]: { value: string, label: string }[] } = {
    "AN": [{ "value": "port-blair", "label": "Port Blair" }],
    "AP": [
        { "value": "visakhapatnam", "label": "Visakhapatnam" },
        { "value": "vijayawada", "label": "Vijayawada" },
        { "value": "guntur", "label": "Guntur" },
        { "value": "nellore", "label": "Nellore" },
        { "value": "kurnool", "label": "Kurnool" }
    ],
    "AR": [
        { "value": "itanagar", "label": "Itanagar" },
        { "value": "naharlagun", "label": "Naharlagun" },
        { "value": "pasighat", "label": "Pasighat" }
    ],
    "AS": [
        { "value": "guwahati", "label": "Guwahati" },
        { "value": "dibrugarh", "label": "Dibrugarh" },
        { "value": "silchar", "label": "Silchar" },
        { "value": "jorhat", "label": "Jorhat" }
    ],
    "BR": [
        { "value": "patna", "label": "Patna" },
        { "value": "gaya", "label": "Gaya" },
        { "value": "bhagalpur", "label": "Bhagalpur" },
        { "value": "muzaffarpur", "label": "Muzaffarpur" }
    ],
    "CH": [{ "value": "chandigarh", "label": "Chandigarh" }],
    "CT": [
        { "value": "raipur", "label": "Raipur" },
        { "value": "bhilai", "label": "Bhilai" },
        { "value": "bilaspur", "label": "Bilaspur" },
        { "value": "korba", "label": "Korba" }
    ],
    "DH": [
        { "value": "daman", "label": "Daman" },
        { "value": "diu", "label": "Diu" },
        { "value": "silvassa", "label": "Silvassa" }
    ],
    "DL": [
        { "value": "new-delhi", "label": "New Delhi" },
        { "value": "north-delhi", "label": "North Delhi" },
        { "value": "south-delhi", "label": "South Delhi" },
        { "value": "east-delhi", "label": "East Delhi" },
        { "value": "west-delhi", "label": "West Delhi" }
    ],
    "GA": [
        { "value": "panaji", "label": "Panaji" },
        { "value": "margaon", "label": "Margaon" },
        { "value": "vasco-da-gama", "label": "Vasco da Gama" }
    ],
    "GJ": [
        { "value": "ahmedabad", "label": "Ahmedabad" },
        { "value": "surat", "label": "Surat" },
        { "value": "vadodara", "label": "Vadodara" },
        { "value": "rajkot", "label": "Rajkot" },
        { "value": "bhavnagar", "label": "Bhavnagar" }
    ],
    "HR": [
        { "value": "faridabad", "label": "Faridabad" },
        { "value": "gurugram", "label": "Gurugram" },
        { "value": "panipat", "label": "Panipat" },
        { "value": "ambala", "label": "Ambala" }
    ],
    "HP": [
        { "value": "shimla", "label": "Shimla" },
        { "value": "dharamshala", "label": "Dharamshala" },
        { "value": "mandi", "label": "Mandi" },
        { "value": "solan", "label": "Solan" }
    ],
    "JK": [
        { "value": "srinagar", "label": "Srinagar" },
        { "value": "jammu", "label": "Jammu" },
        { "value": "anantnag", "label": "Anantnag" }
    ],
    "JH": [
        { "value": "ranchi", "label": "Ranchi" },
        { "value": "jamshedpur", "label": "Jamshedpur" },
        { "value": "dhanbad", "label": "Dhanbad" },
        { "value": "bokaro", "label": "Bokaro" }
    ],
    "KA": [
        { "value": "bengaluru", "label": "Bengaluru" },
        { "value": "mysuru", "label": "Mysuru" },
        { "value": "hubli-dharwad", "label": "Hubli-Dharwad" },
        { "value": "mangalaru", "label": "Mangalaru" },
        { "value": "belagavi", "label": "Belagavi" }
    ],
    "KL": [
        { "value": "thiruvananthapuram", "label": "Thiruvananthapuram" },
        { "value": "kochi", "label": "Kochi" },
        { "value": "kozhikode", "label": "Kozhikode" },
        { "value": "thrissur", "label": "Thrissur" }
    ],
    "LA": [
        { "value": "leh", "label": "Leh" },
        { "value": "kargil", "label": "Kargil" }
    ],
    "LD": [{ "value": "kavaratti", "label": "Kavaratti" }],
    "MP": [
        { "value": "indore", "label": "Indore" },
        { "value": "bhopal", "label": "Bhopal" },
        { "value": "jabalpur", "label": "Jabalpur" },
        { "value": "gwalior", "label": "Gwalior" },
        { "value": "ujjain", "label": "Ujjain" }
    ],
    "MH": [
        { "value": "mumbai", "label": "Mumbai" },
        { "value": "pune", "label": "Pune" },
        { "value": "nagpur", "label": "Nagpur" },
        { "value": "thane", "label": "Thane" },
        { "value": "pimpri-chinchwad", "label": "Pimpri-Chinchwad" },
        { "value": "nashik", "label": "Nashik" }
    ],
    "MN": [
        { "value": "imphal", "label": "Imphal" },
        { "value": "churachandpur", "label": "Churachandpur" }
    ],
    "ML": [
        { "value": "shillong", "label": "Shillong" },
        { "value": "tura", "label": "Tura" }
    ],
    "MZ": [
        { "value": "aizawl", "label": "Aizawl" },
        { "value": "lunglei", "label": "Lunglei" }
    ],
    "NL": [
        { "value": "kohima", "label": "Kohima" },
        { "value": "dimapur", "label": "Dimapur" }
    ],
    "OR": [
        { "value": "bhubaneswar", "label": "Bhubaneswar" },
        { "value": "cuttack", "label": "Cuttack" },
        { "value": "rourkela", "label": "Rourkela" },
        { "value": "brahmapur", "label": "Brahmapur" }
    ],
    "PY": [
        { "value": "puducherry", "label": "Puducherry" },
        { "value": "karaikal", "label": "Karaikal" }
    ],
    "PB": [
        { "value": "ludhiana", "label": "Ludhiana" },
        { "value": "amritsar", "label": "Amritsar" },
        { "value": "jalandhar", "label": "Jalandhar" },
        { "value": "patiala", "label": "Patiala" }
    ],
    "RJ": [
        { "value": "jaipur", "label": "Jaipur" },
        { "value": "jodhpur", "label": "Jodhpur" },
        { "value": "kota", "label": "Kota" },
        { "value": "bikaner", "label": "Bikaner" },
        { "value": "ajmer", "label": "Ajmer" },
        { "value": "udaipur", "label": "Udaipur" }
    ],
    "SK": [
        { "value": "gangtok", "label": "Gangtok" },
        { "value": "namchi", "label": "Namchi" }
    ],
    "TN": [
        { "value": "chennai", "label": "Chennai" },
        { "value": "coimbatore", "label": "Coimbatore" },
        { "value": "madurai", "label": "Madurai" },
        { "value": "tiruchirappalli", "label": "Tiruchirappalli" },
        { "value": "salem", "label": "Salem" }
    ],
    "TG": [
        { "value": "hyderabad", "label": "Hyderabad" },
        { "value": "warangal", "label": "Warangal" },
        { "value": "nizamabad", "label": "Nizamabad" },
        { "value": "khammam", "label": "Khammam" }
    ],
    "TR": [
        { "value": "agartala", "label": "Agartala" },
        { "value": "udaipur-tr", "label": "Udaipur (TR)" }
    ],
    "UP": [
        { "value": "lucknow", "label": "Lucknow" },
        { "value": "kanpur", "label": "Kanpur" },
        { "value": "ghaziabad", "label": "Ghaziabad" },
        { "value": "agra", "label": "Agra" },
        { "value": "meerut", "label": "Meerut" },
        { "value": "varanasi", "label": "Varanasi" },
        { "value": "prayagraj", "label": "Prayagraj" }
    ],
    "UT": [
        { "value": "haridwar", "label": "Haridwar" },
        { "value": "dehradun", "label": "Dehradun" },
        { "value": "haldwani", "label": "Haldwani" },
        { "value": "roorkee", "label": "Roorkee" }
    ],
    "WB": [
        { "value": "kolkata", "label": "Kolkata" },
        { "value": "howrah", "label": "Howrah" },
        { "value": "durgapur", "label": "Durgapur" },
        { "value": "asansol", "label": "Asansol" },
        { "value": "siliguri", "label": "Siliguri" }
    ]
};

export const cityCoordinates: Record<string, [number, number]> = {
    "haridwar": [29.9457, 78.1642],
    "new-delhi": [28.6139, 77.2090],
    "mumbai": [19.0760, 72.8777],
    "bengaluru": [12.9716, 77.5946],
    "chennai": [13.0827, 80.2707],
    "kolkata": [22.5726, 88.3639],
    "hyderabad": [17.3850, 78.4867],
    "ahmedabad": [23.0225, 72.5714],
    "pune": [18.5204, 73.8567],
    "jaipur": [26.9124, 75.7873],
    "lucknow": [26.8467, 80.9462]
};

/**
 * Returns the human-readable label for a state value (code).
 */
export function getStateLabel(stateValue: string | undefined): string {
    if (!stateValue) return "Unknown State";
    const state = states.find(s => s.value === stateValue);
    return state ? state.label : stateValue;
}

/**
 * Returns the human-readable label for a city value (slug) within a specific state.
 */
export function getCityLabel(stateValue: string | undefined, cityValue: string | undefined): string {
    if (!stateValue || !cityValue) return "Unknown City";
    const stateCities = cities[stateValue];
    if (!stateCities) return cityValue.charAt(0).toUpperCase() + cityValue.slice(1);
    const city = stateCities.find(c => c.value === cityValue);
    return city ? city.label : cityValue.charAt(0).toUpperCase() + cityValue.slice(1);
}
