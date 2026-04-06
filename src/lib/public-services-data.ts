/**
 * @fileOverview Localized public services data for Indian cities.
 */

export interface ServiceContact {
  name: string;
  address: string;
  phone: string;
  status?: string;
  type: string;
}

export const publicServicesData: Record<string, Record<string, Record<string, ServiceContact[]>>> = {
  "DL": {
    "new-delhi": {
      "health": [
        { name: "AIIMS New Delhi", address: "Ansari Nagar, New Delhi", phone: "011-26588500", status: "Open 24/7", type: "Hospital" },
        { name: "Safdarjung Hospital", address: "Ansari Nagar East, New Delhi", phone: "011-26165060", status: "Open 24/7", type: "Hospital" },
        { name: "Ram Manohar Lohia Hospital", address: "Baba Kharak Singh Marg, New Delhi", phone: "011-23365525", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "New Delhi Railway Station", address: "Bhavbhuti Marg, Ratan Lal Market", phone: "139", status: "Active", type: "Railway Station" },
        { name: "ISBT Sarai Kale Khan", address: "Sarai Kale Khan, New Delhi", phone: "011-24358343", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Delhi Police HQ", address: "Jai Singh Road, New Delhi", phone: "112", status: "Active", type: "Police Station" },
        { name: "Connaught Place Fire Station", address: "Connaught Lane, New Delhi", phone: "101", status: "Active", type: "Fire Station" }
      ]
    }
  },
  "MH": {
    "general": {
      "health": [
        { name: "State General Hospital", address: "Main City Center", phone: "022-1234567", status: "Open 24/7", type: "Hospital" }
      ]
    },
    "mumbai": {
      "health": [
        { name: "KEM Hospital", address: "Acharya Donde Marg, Parel, Mumbai", phone: "022-24107000", status: "Open 24/7", type: "Hospital" },
        { name: "JJ Hospital", address: "JJ Marg, Nagpada, Mumbai", phone: "022-23735555", status: "Open 24/7", type: "Hospital" },
        { name: "Sion Hospital", address: "Sion West, Mumbai", phone: "022-24076381", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Chhatrapati Shivaji Terminus (CSMT)", address: "Fort, Mumbai", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Mumbai Central Station", address: "Mumbai Central, Mumbai", phone: "139", status: "Active", type: "Railway Station" }
      ],
      "safety": [
        { name: "Mumbai Police HQ", address: "CST, Mumbai", phone: "100", status: "Active", type: "Police Station" },
        { name: "Byculla Fire Station", address: "Byculla, Mumbai", phone: "101", status: "Active", type: "Fire Station" }
      ]
    },
    "pune": {
      "health": [
        { name: "Sassoon General Hospital", address: "Station Road, Pune", phone: "020-26128000", status: "Open 24/7", type: "Hospital" },
        { name: "Ruby Hall Clinic", address: "Sasson Road, Pune", phone: "020-66455100", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Pune Junction", address: "HH Aga Khan Road, Pune", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Swargate Bus Stand", address: "Swargate, Pune", phone: "020-24440020", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Pune Police Commissioner Office", address: "Sadhu Vaswani Road, Pune", phone: "100", status: "Active", type: "Police Station" }
      ]
    }
  },
  "KA": {
    "bengaluru": {
      "health": [
        { name: "Victoria Hospital", address: "Kalasipalyam, Bengaluru", phone: "080-26701150", status: "Open 24/7", type: "Hospital" },
        { name: "NIMHANS", address: "Hosur Road, Bengaluru", phone: "080-26995000", status: "Open 24/7", type: "Specialized Hospital" }
      ],
      "transport": [
        { name: "KSR Bengaluru City Junction", address: "Majestic, Bengaluru", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Majestic Bus Station (KSRTC)", address: "Majestic, Bengaluru", phone: "080-22262420", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Bengaluru City Police HQ", address: "Infantry Road, Bengaluru", phone: "112", status: "Active", type: "Police Station" }
      ]
    }
  },
  "WB": {
    "kolkata": {
      "health": [
        { name: "Medical College and Hospital", address: "88, College St, Kolkata", phone: "033-22414901", status: "Open 24/7", type: "Hospital" },
        { name: "SSKM Hospital", address: "244, AJC Bose Rd, Kolkata", phone: "033-22231589", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Howrah Junction", address: "Howrah Station Rd, Howrah", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Sealdah Railway Station", address: "Bepin Behari Ganguly St, Sealdah", phone: "139", status: "Active", type: "Railway Station" }
      ],
      "safety": [
        { name: "Kolkata Police HQ (Lalbazar)", address: "18, Lalbazar St, Kolkata", phone: "100", status: "Active", type: "Police Station" }
      ]
    }
  },
  "TN": {
    "chennai": {
      "health": [
        { name: "Rajiv Gandhi General Hospital", address: "Poonamallee High Rd, Chennai", phone: "044-25305000", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Chennai Central Railway Station", address: "Kannappar Thidal, Chennai", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Chennai Mofussil Bus Terminus (CMBT)", address: "Koyambedu, Chennai", phone: "044-24794705", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Chennai City Police HQ", address: "Vepery High Rd, Chennai", phone: "100", status: "Active", type: "Police Station" }
      ]
    }
  },
  "TG": {
    "hyderabad": {
      "health": [
        { name: "Osmania General Hospital", address: "Afzal Gunj, Hyderabad", phone: "040-24600146", status: "Open 24/7", type: "Hospital" },
        { name: "Nizam's Institute of Medical Sciences", address: "Punjagutta, Hyderabad", phone: "040-23489000", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Secunderabad Junction", address: "Secunderabad", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Mahatma Gandhi Bus Station (MGBS)", address: "Gowliguda, Hyderabad", phone: "040-24614406", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Hyderabad City Police Commissioner Office", address: "Basheerbagh, Hyderabad", phone: "100", status: "Active", type: "Police Station" }
      ]
    }
  },
  "GJ": {
    "ahmedabad": {
      "health": [
        { name: "Civil Hospital Ahmedabad", address: "Asarwa, Ahmedabad", phone: "079-22683721", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Ahmedabad Junction (Kalupur)", address: "Kalupur, Ahmedabad", phone: "139", status: "Active", type: "Railway Station" }
      ],
      "safety": [
        { name: "Ahmedabad City Police HQ", address: "Shahibaug, Ahmedabad", phone: "100", status: "Active", type: "Police Station" }
      ]
    }
  },
  "UP": {
    "lucknow": {
      "health": [
        { name: "King George's Medical University", address: "Shah Mina Rd, Lucknow", phone: "0522-2257450", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Lucknow Charbagh Railway Station", address: "Charbagh, Lucknow", phone: "139", status: "Active", type: "Railway Station" }
      ],
      "safety": [
        { name: "UP Police HQ", address: "Gomti Nagar, Lucknow", phone: "112", status: "Active", type: "Police Station" }
      ]
    }
  },
  "RJ": {
    "jaipur": {
      "health": [
        { name: "Sawai Man Singh (SMS) Hospital", address: "Jawahar Lal Nehru Marg, Jaipur", phone: "0141-2560291", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "Jaipur Junction", address: "Railway Station Rd, Jaipur", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Sindhi Camp Bus Stand", address: "Sindhi Camp, Jaipur", phone: "0141-2205734", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Jaipur Police Commissionerate", address: "MI Road, Jaipur", phone: "100", status: "Active", type: "Police Station" }
      ]
    }
  },
  "UT": {
    "haridwar": {
      "health": [
        { name: "District Hospital Haridwar (Mela Hospital)", address: "Near Railway Station, Haridwar", phone: "01334-227344", status: "Open 24/7", type: "District Hospital" },
        { name: "District Female Hospital", address: "Devpura, Haridwar", phone: "01334-226422", status: "Open 24/7", type: "Hospital" },
        { name: "Ramakrishna Mission Sevashrama", address: "Kankhal, Haridwar", phone: "01334-244176", status: "Open 24/7", type: "Charitable Hospital" }
      ],
      "transport": [
        { name: "Haridwar Junction Railway Station", address: "Railway Station Road, Haridwar", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Haridwar Roadways Bus Stand", address: "Devpura, Haridwar", phone: "01334-227037", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Kotwali City Haridwar", address: "Near Har Ki Pauri, Haridwar", phone: "01334-227345", status: "Active", type: "Police Station" },
        { name: "Police Station Kankhal", address: "Kankhal, Haridwar", phone: "01334-242333", status: "Active", type: "Police Station" },
        { name: "Fire Station Haridwar", address: "Mayapur, Haridwar", phone: "101", status: "Active", type: "Fire Station" }
      ],
      "education": [
        { name: "Gurukula Kangri Vishwavidyalaya", address: "Puranpur, Haridwar", phone: "01334-249013", type: "University" },
        { name: "Uttarakhand Sanskrit University", address: "Haridwar-Delhi Highway, Panjheri", phone: "01334-297022", type: "University" },
        { name: "Kendriya Vidyalaya Haridwar", address: "BHEL, Haridwar", phone: "01334-231144", type: "School" }
      ],
      "agriculture": [
        { name: "Krishi Vigyan Kendra (KVK) Haridwar", address: "Dhanouri, Haridwar", phone: "01332-232534", type: "Agriculture Center" },
        { name: "Horticulture Department Office", address: "Roshnabad, Haridwar", phone: "01334-239122", type: "Government Office" }
      ],
      "infrastructure": [
        { name: "Haridwar Roorkee Development Authority (HRDA)", address: "Tulsi Chowk, Haridwar", phone: "01334-227142", type: "Development Authority" },
        { name: "PWD Office Haridwar", address: "Roshnabad, Haridwar", phone: "01334-239011", type: "Government Office" }
      ],
      "cybersecurity": [
        { name: "Cyber Crime Cell Haridwar", address: "Police Lines, Roshnabad", phone: "01334-239222", type: "Specialized Unit" }
      ],
      "jobs": [
        { name: "Employment Exchange Haridwar", address: "Roshnabad, Haridwar", phone: "01334-239123", type: "Employment Office" }
      ]
    }
  }
};

export function getLocalizedServices(state: string, city: string, category: string): ServiceContact[] {
  const stateData = publicServicesData[state];
  if (!stateData) return [];
  
  // Try city specific first
  const cityData = stateData[city];
  if (cityData && cityData[category]) {
    return cityData[category];
  }

  // Fallback to "general" for the state if city isn't found
  const generalData = stateData["general"];
  if (generalData && generalData[category]) {
    return generalData[category];
  }

  return [];
}
