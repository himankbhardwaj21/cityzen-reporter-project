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
        { name: "NIMHANS", address: "Hosur Road, Bengaluru", phone: "080-26995000", status: "Open 24/7", type: "Specialized Hospital" },
        { name: "Bowring Hospital", address: "Shivajinagar, Bengaluru", phone: "080-25591325", status: "Open 24/7", type: "Hospital" }
      ],
      "transport": [
        { name: "KSR Bengaluru City Junction", address: "Majestic, Bengaluru", phone: "139", status: "Active", type: "Railway Station" },
        { name: "Majestic Bus Station (KSRTC)", address: "Majestic, Bengaluru", phone: "080-22262420", status: "Active", type: "Bus Terminal" }
      ],
      "safety": [
        { name: "Bengaluru City Police HQ", address: "Infantry Road, Bengaluru", phone: "112", status: "Active", type: "Police Station" },
        { name: "High Ground Fire Station", address: "Sheshadri Road, Bengaluru", phone: "101", status: "Active", type: "Fire Station" }
      ]
    }
  }
};

export function getLocalizedServices(state: string, city: string, category: string): ServiceContact[] {
  const stateData = publicServicesData[state];
  if (!stateData) return [];
  const cityData = stateData[city];
  if (!cityData) return [];
  return cityData[category] || [];
}
