// Real Indian geography for addresses and live tracking.
//
// Real coordinates for metro cities and their well-known localities, so the
// address book and the tracking map show an actual place on an actual street
// map instead of an invented one. Map tiles come from OpenStreetMap (no API
// key, no account, attribution rendered on the map).

export const CITIES = [
  {
    slug: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777,
    areas: [
      { name: 'Bandra West', pin: '400050', lat: 19.0596, lng: 72.8295 },
      { name: 'Andheri East', pin: '400069', lat: 19.1136, lng: 72.8697 },
      { name: 'Powai', pin: '400076', lat: 19.1176, lng: 72.906 },
      { name: 'Lower Parel', pin: '400013', lat: 18.9977, lng: 72.8288 },
      { name: 'Colaba', pin: '400005', lat: 18.9067, lng: 72.8147 },
      { name: 'Juhu', pin: '400049', lat: 19.1075, lng: 72.8263 },
      { name: 'Malad West', pin: '400064', lat: 19.1868, lng: 72.8484 },
      { name: 'Thane West', pin: '400601', lat: 19.1972, lng: 72.9722 },
    ],
  },
  {
    slug: 'delhi', name: 'New Delhi', state: 'Delhi', lat: 28.6139, lng: 77.209,
    areas: [
      { name: 'Connaught Place', pin: '110001', lat: 28.6315, lng: 77.2167 },
      { name: 'Hauz Khas', pin: '110016', lat: 28.5494, lng: 77.2001 },
      { name: 'Saket', pin: '110017', lat: 28.5245, lng: 77.2066 },
      { name: 'Dwarka Sector 12', pin: '110078', lat: 28.5921, lng: 77.0460 },
      { name: 'Rohini Sector 7', pin: '110085', lat: 28.7041, lng: 77.1025 },
      { name: 'Lajpat Nagar', pin: '110024', lat: 28.5679, lng: 77.2432 },
      { name: 'Karol Bagh', pin: '110005', lat: 28.6519, lng: 77.1909 },
      { name: 'Vasant Kunj', pin: '110070', lat: 28.5200, lng: 77.1591 },
    ],
  },
  {
    slug: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946,
    areas: [
      { name: 'Indiranagar', pin: '560038', lat: 12.9784, lng: 77.6408 },
      { name: 'Koramangala', pin: '560034', lat: 12.9352, lng: 77.6245 },
      { name: 'HSR Layout', pin: '560102', lat: 12.9121, lng: 77.6446 },
      { name: 'Whitefield', pin: '560066', lat: 12.9698, lng: 77.7500 },
      { name: 'Jayanagar', pin: '560041', lat: 12.9250, lng: 77.5938 },
      { name: 'Electronic City', pin: '560100', lat: 12.8452, lng: 77.6602 },
      { name: 'Marathahalli', pin: '560037', lat: 12.9591, lng: 77.6974 },
      { name: 'Malleshwaram', pin: '560003', lat: 13.0037, lng: 77.5687 },
    ],
  },
  {
    slug: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867,
    areas: [
      { name: 'Banjara Hills', pin: '500034', lat: 17.4126, lng: 78.4392 },
      { name: 'Jubilee Hills', pin: '500033', lat: 17.4239, lng: 78.4738 },
      { name: 'Gachibowli', pin: '500032', lat: 17.4401, lng: 78.3489 },
      { name: 'Hitech City', pin: '500081', lat: 17.4435, lng: 78.3772 },
      { name: 'Secunderabad', pin: '500003', lat: 17.4399, lng: 78.4983 },
      { name: 'Kukatpally', pin: '500072', lat: 17.4849, lng: 78.4138 },
      { name: 'Charminar', pin: '500002', lat: 17.3616, lng: 78.4747 },
    ],
  },
  {
    slug: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707,
    areas: [
      { name: 'T. Nagar', pin: '600017', lat: 13.0418, lng: 80.2341 },
      { name: 'Adyar', pin: '600020', lat: 13.0012, lng: 80.2565 },
      { name: 'Anna Nagar', pin: '600040', lat: 13.0850, lng: 80.2101 },
      { name: 'Velachery', pin: '600042', lat: 12.9791, lng: 80.2209 },
      { name: 'Mylapore', pin: '600004', lat: 13.0339, lng: 80.2698 },
      { name: 'OMR Perungudi', pin: '600096', lat: 12.9611, lng: 80.2434 },
      { name: 'Nungambakkam', pin: '600034', lat: 13.0569, lng: 80.2425 },
    ],
  },
  {
    slug: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639,
    areas: [
      { name: 'Park Street', pin: '700016', lat: 22.5535, lng: 88.3520 },
      { name: 'Salt Lake Sector V', pin: '700091', lat: 22.5697, lng: 88.4324 },
      { name: 'Ballygunge', pin: '700019', lat: 22.5286, lng: 88.3654 },
      { name: 'New Town', pin: '700156', lat: 22.5800, lng: 88.4700 },
      { name: 'Howrah', pin: '711101', lat: 22.5958, lng: 88.2636 },
      { name: 'Behala', pin: '700034', lat: 22.4989, lng: 88.3197 },
    ],
  },
  {
    slug: 'pune', name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567,
    areas: [
      { name: 'Koregaon Park', pin: '411001', lat: 18.5362, lng: 73.8939 },
      { name: 'Baner', pin: '411045', lat: 18.5642, lng: 73.7769 },
      { name: 'Hinjewadi Phase 1', pin: '411057', lat: 18.5913, lng: 73.7389 },
      { name: 'Kothrud', pin: '411038', lat: 18.5074, lng: 73.8077 },
      { name: 'Viman Nagar', pin: '411014', lat: 18.5679, lng: 73.9143 },
      { name: 'Hadapsar', pin: '411028', lat: 18.5089, lng: 73.9260 },
    ],
  },
  {
    slug: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714,
    areas: [
      { name: 'Satellite', pin: '380015', lat: 23.0300, lng: 72.5100 },
      { name: 'Navrangpura', pin: '380009', lat: 23.0395, lng: 72.5610 },
      { name: 'Bopal', pin: '380058', lat: 23.0355, lng: 72.4700 },
      { name: 'Maninagar', pin: '380008', lat: 22.9963, lng: 72.6040 },
      { name: 'Vastrapur', pin: '380054', lat: 23.0395, lng: 72.5290 },
    ],
  },
  {
    slug: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873,
    areas: [
      { name: 'C-Scheme', pin: '302001', lat: 26.9080, lng: 75.7980 },
      { name: 'Malviya Nagar', pin: '302017', lat: 26.8570, lng: 75.8140 },
      { name: 'Vaishali Nagar', pin: '302021', lat: 26.9120, lng: 75.7400 },
      { name: 'Mansarovar', pin: '302020', lat: 26.8500, lng: 75.7620 },
    ],
  },
  {
    slug: 'gurugram', name: 'Gurugram', state: 'Haryana', lat: 28.4595, lng: 77.0266,
    areas: [
      { name: 'DLF Cyber City', pin: '122002', lat: 28.4950, lng: 77.0890 },
      { name: 'Sector 56', pin: '122011', lat: 28.4211, lng: 77.0960 },
      { name: 'Sohna Road', pin: '122018', lat: 28.4180, lng: 77.0370 },
      { name: 'MG Road', pin: '122002', lat: 28.4795, lng: 77.0800 },
    ],
  },
  {
    slug: 'noida', name: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.391,
    areas: [
      { name: 'Sector 18', pin: '201301', lat: 28.5708, lng: 77.3260 },
      { name: 'Sector 62', pin: '201309', lat: 28.6270, lng: 77.3720 },
      { name: 'Greater Noida', pin: '201310', lat: 28.4744, lng: 77.5040 },
      { name: 'Sector 137', pin: '201305', lat: 28.5000, lng: 77.4100 },
    ],
  },
  {
    slug: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462,
    areas: [
      { name: 'Hazratganj', pin: '226001', lat: 26.8540, lng: 80.9460 },
      { name: 'Gomti Nagar', pin: '226010', lat: 26.8500, lng: 81.0000 },
      { name: 'Aliganj', pin: '226024', lat: 26.8890, lng: 80.9430 },
    ],
  },
  {
    slug: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', lat: 30.7333, lng: 76.7794,
    areas: [
      { name: 'Sector 17', pin: '160017', lat: 30.7410, lng: 76.7820 },
      { name: 'Sector 35', pin: '160035', lat: 30.7250, lng: 76.7580 },
      { name: 'Mohali Phase 7', pin: '160059', lat: 30.7050, lng: 76.7180 },
    ],
  },
  {
    slug: 'kochi', name: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673,
    areas: [
      { name: 'Marine Drive', pin: '682031', lat: 9.9780, lng: 76.2760 },
      { name: 'Fort Kochi', pin: '682001', lat: 9.9650, lng: 76.2420 },
      { name: 'Kakkanad', pin: '682030', lat: 10.0150, lng: 76.3410 },
    ],
  },
];

export function cityBySlug(slug) {
  return CITIES.find(function (c) { return c.slug === slug; }) || null;
}

export function areaByName(city, name) {
  if (!city) return null;
  return city.areas.find(function (a) { return a.name === name; }) || city.areas[0];
}

// Look up coordinates for a saved address (falls back to Bengaluru city centre).
export function coordsForAddress(addr) {
  if (addr && addr.lat && addr.lng) return { lat: addr.lat, lng: addr.lng };
  const city = addr && addr.citySlug ? cityBySlug(addr.citySlug) : null;
  if (city) {
    const area = areaByName(city, addr.area);
    return { lat: area.lat, lng: area.lng };
  }
  return { lat: 12.9716, lng: 77.5946 };
}

// --- Web Mercator tile maths (standard slippy-map projection) --------------

export function lngToTileX(lng, z) {
  return ((lng + 180) / 360) * Math.pow(2, z);
}

export function latToTileY(lat, z) {
  const rad = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z);
}

// Project a lat/lng into pixel coordinates inside a rendered map viewport.
export function project(lat, lng, centerLat, centerLng, z, width, height, tileSize) {
  const ts = tileSize || 256;
  const cx = lngToTileX(centerLng, z) * ts;
  const cy = latToTileY(centerLat, z) * ts;
  const px = lngToTileX(lng, z) * ts;
  const py = latToTileY(lat, z) * ts;
  return { x: width / 2 + (px - cx), y: height / 2 + (py - cy) };
}

// Offset a point by metres (used to place the pickup store near the customer).
export function offsetMeters(lat, lng, dNorth, dEast) {
  const dLat = dNorth / 111320;
  const dLng = dEast / (111320 * Math.cos((lat * Math.PI) / 180));
  return { lat: lat + dLat, lng: lng + dLng };
}
