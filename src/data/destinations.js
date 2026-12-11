export const DESTINATIONS = [
  {
    id: 'araku-valley',
    name: 'Araku Valley',
    state: 'Andhra Pradesh',
    location: 'Visakhapatnam District, Andhra Pradesh',
    tagline: 'Misty Eastern Ghats, Tribal Coffee & Limestone Caves',
    image: '/images/araku-valley.jpg',
    description:
      'Tucked away in the Eastern Ghats at 910 metres, Araku Valley blends emerald coffee estates, dramatic railway tunnels, ancient limestone caverns, and warm tribal heritage into an unhurried hill escape.',
    whyRecommended:
      'Ideal value-for-money mountain retreat with low crowd density, scenic Vistadome train access from Visakhapatnam, and restorative misty mornings tailored for slow explorers.',
    estimatedBudget: {
      min: 8500,
      max: 14500,
      display: '₹8,500 – ₹14,500',
      ideal: 11200,
    },
    duration: '3 Days / 2 Nights',
    bestSeason: 'October – March',
    rating: 4.8,
    matchBase: 95,
    categories: ['Mountains & Valleys', 'Coffee & Nature', 'Road Trips', 'Photography'],
    idealFor: ['Students', 'Solo', 'Families', 'Senior Travellers'],
    coordinates: [18.3273, 82.8775],
    weather: {
      temp: '19°C',
      condition: 'Misty Morning & Clear Sky',
      feelsLike: '17°C',
      humidity: '72%',
      wind: '9 km/h',
      visibility: 'Good valley views after 8:30 AM',
      forecastNote: 'Light sweater recommended for early sunrise viewpoints and evening campfires.',
    },
    days: [
      {
        day: 1,
        title: 'Eastern Ghats Ascent & Coffee Trails',
        summary: 'Arrive via the iconic 58-tunnel rail route and settle into misty coffee country.',
        stops: [
          {
            time: '09:30 AM',
            title: 'Borra Caves Exploration',
            type: 'Nature & Geology',
            duration: '2 hrs',
            description:
              'Walk beneath million-year-old stalactite and stalagmite formations illuminated inside the Ananthagiri hills.',
            tip: 'Wear shoes with good grip; stone steps inside can be damp.',
            coords: [18.2806, 83.0384],
          },
          {
            time: '01:00 PM',
            title: 'Galikonda Viewpoint & Bamboo Chicken Lunch',
            type: 'Scenic & Culinary',
            duration: '1.5 hrs',
            description:
              'Take in sweeping 360° valley panoramas from Andhra Pradesh’s highest peak road pass and try traditional Bongulo Chicken.',
            tip: 'Ask local stalls for freshly roasted bamboo-spiced options.',
            coords: [18.2683, 82.9907],
          },
          {
            time: '04:00 PM',
            title: 'Araku Coffee Museum & Estate Walk',
            type: 'Culture & Slow Travel',
            duration: '1.5 hrs',
            description:
              'Taste single-origin shade-grown Araku Arabica and trace the journey from tribal farm cooperatives to artisan roasts.',
            tip: 'Pick up freshly ground medium-roast beans directly from the museum counter.',
            coords: [18.3324, 82.8698],
          },
        ],
      },
      {
        day: 2,
        title: 'Waterfalls, Botanical Gardens & Tribal Heritage',
        summary: 'Easy-paced valley circuit connecting cascading streams with indigenous crafts.',
        stops: [
          {
            time: '08:30 AM',
            title: 'Chaparai Water Cascade',
            type: 'Waterfalls',
            duration: '2 hrs',
            description:
              'Relax beside smooth natural rock slides and gentle forest streams surrounded by dense bamboo groves.',
            tip: 'Arrive before 9:30 AM for quiet photographs without tour buses.',
            coords: [18.2485, 82.7858],
          },
          {
            time: '12:00 PM',
            title: 'Padmapuram Botanical Gardens',
            type: 'Nature Walk',
            duration: '1.5 hrs',
            description:
              'Stroll under rare orchard canopies, rose gardens, and elevated wooden tree-top huts.',
            tip: 'Shaded pathways make this an effortless midday stop for families and seniors.',
            coords: [18.3387, 82.8669],
          },
          {
            time: '04:00 PM',
            title: 'Tribal Museum & Dhimsa Folk Evening',
            type: 'Heritage',
            duration: '2 hrs',
            description:
              'Discover Eastern Ghats indigenous weaving, pottery, and music traditions followed by sunset snacks.',
            tip: 'Check museum courtyard timings for evening Dhimsa cultural performances.',
            coords: [18.3312, 82.8744],
          },
        ],
      },
      {
        day: 3,
        title: 'Pine Groves, Sunrise Mist & Return Journey',
        summary: 'Golden-hour hilltop views before heading back along winding ghat roads.',
        stops: [
          {
            time: '06:15 AM',
            title: 'Madagada Sunrise Viewpoint',
            type: 'Sunrise',
            duration: '1.5 hrs',
            description:
              'Watch clouds roll below terraced ridges like a sea of cotton as the sun climbs over the valley.',
            tip: 'Carry a light fleece; dawn temperatures dip below 14°C in winter.',
            coords: [18.3612, 82.8935],
          },
          {
            time: '10:30 AM',
            title: 'Ananthagiri Coffee Plantations & Katiki Stop',
            type: 'Scenic Drive',
            duration: '2.5 hrs',
            description:
              'Pause along silver-oak lined plantation roads and sample warm local spiced tea before descending the ghats.',
            tip: 'Keep cash handy for small roadside spice and honey stalls.',
            coords: [18.2345, 83.0124],
          },
        ],
      },
    ],
    stays: [
      {
        tier: 'Smart Value',
        name: 'VanaVihari Eco Resort',
        area: 'Maredumilli / Araku Forest Edge',
        price: '₹2,100 / night',
        highlight: 'Cozy cottages amid quiet tribal-run greenery',
      },
      {
        tier: 'Boutique Comfort',
        name: 'Casa Holiday Resorts Araku',
        area: 'Near Coffee Museum',
        price: '₹3,400 / night',
        highlight: 'Mountain-facing balconies with bonfire lawn',
      },
      {
        tier: 'Scenic Retreat',
        name: 'Haritha Valley Hilltop Suites',
        area: 'Padmapuram Ridge',
        price: '₹4,200 / night',
        highlight: 'Panoramic sunrise terrace & family suites',
      },
    ],
    food: [
      {
        dish: 'Bamboo Chicken (Bongulo Chicken)',
        spot: 'Ananthagiri Roadside Tribal Stalls',
        note: 'Slow-cooked inside green bamboo over wood embers without oil.',
      },
      {
        dish: 'Araku Single-Origin Pour Over',
        spot: 'Araku Coffee House, Main Road',
        note: 'Organic Arabica paired with warm millet cookies.',
      },
      {
        dish: 'Ragi Sangati & Country Curry',
        spot: 'Local Andhra Homestyle Kitchens',
        note: 'Wholesome, comforting dinner after a cool mountain day.',
      },
    ],
    transport: {
      arrival: 'Take the Visakhapatnam–Kirandul Vistadome Express (06:50 AM) for panoramic glass-roof mountain views.',
      local: 'Hire a private cab (₹2,200/day) or rent scooters near Araku station for flexible valley hopping.',
      accessibility: 'Smooth paved ghat highways with minimal steep trekking required for primary viewpoints.',
    },
    budgetBreakdown: [
      { category: 'Stay (2 Nights)', amount: 4200, color: '#0B1F3A' },
      { category: 'Train & Local Cab', amount: 3400, color: '#0EA5E9' },
      { category: 'Food & Coffee Tasting', amount: 1900, color: '#38BDF8' },
      { category: 'Entry & Activities', amount: 900, color: '#64748B' },
      { category: 'Smart Buffer', amount: 800, color: '#CBD5E1' },
    ],
  },
  {
    id: 'hampi',
    name: 'Hampi',
    state: 'Karnataka',
    location: 'Vijayanagara District, Karnataka',
    tagline: 'Sun-Baked Boulders, UNESCO Temple Ruins & Riverside Calm',
    image: '/images/hampi.jpg',
    description:
      'Set across an otherworldly landscape of towering granite boulders and emerald banana groves, Hampi preserves the majestic 14th-century capital of the Vijayanagara Empire along the tranquil Tungabhadra River.',
    whyRecommended:
      'Unmatched blend of UNESCO architectural grandeur, soulful boulder-top sunrises, bicycle-friendly heritage lanes, and relaxed riverfront cafes on an approachable budget.',
    estimatedBudget: {
      min: 9500,
      max: 16500,
      display: '₹9,500 – ₹16,500',
      ideal: 12400,
    },
    duration: '3 Days / 2 Nights',
    bestSeason: 'October – February',
    rating: 4.9,
    matchBase: 97,
    categories: ['Heritage & History', 'Photography', 'Spiritual & Calm', 'Adventure'],
    idealFor: ['Solo', 'Students', 'Families', 'Senior Travellers'],
    coordinates: [15.335, 76.46],
    weather: {
      temp: '26°C',
      condition: 'Warm Golden Sun & Breezy Evenings',
      feelsLike: '25°C',
      humidity: '46%',
      wind: '14 km/h',
      visibility: 'Crisp sunrise & sunset horizons',
      forecastNote: 'Start outdoor temple walks before 10 AM and enjoy shaded cafes midday.',
    },
    days: [
      {
        day: 1,
        title: 'Sacred Center & Sunset Over Granite Ridges',
        summary: 'Step into Hampi’s living bazaar and climb up for golden-hour views.',
        stops: [
          {
            time: '08:00 AM',
            title: 'Virupaksha Temple & Hampi Bazaar',
            type: 'Heritage',
            duration: '2 hrs',
            description:
              'Walk under the soaring 50-metre gopuram of one of India’s oldest continuously functioning temples.',
            tip: 'Dress modestly and explore the colonnaded stone bazaar behind the shrine.',
            coords: [15.3351, 76.4585],
          },
          {
            time: '11:00 AM',
            title: 'Hemakuta Hill Temple Complex',
            type: 'Architecture & Views',
            duration: '1.5 hrs',
            description:
              'Wander through triple-shrine granite pavilions scattered across sloping bedrock overlooking the river.',
            tip: 'Gentle incline makes it easier than Matanga Hill for relaxed walkers.',
            coords: [15.3324, 76.4587],
          },
          {
            time: '05:00 PM',
            title: 'Matanga Hill Golden Sunset',
            type: 'Viewpoint',
            duration: '1.5 hrs',
            description:
              'Watch the entire Vijayanagara valley glow amber as the Tungabhadra curves between monolithic boulders.',
            tip: 'Bring a flashlight or fully charged phone for the descent right after dusk.',
            coords: [15.3364, 76.4646],
          },
        ],
      },
      {
        day: 2,
        title: 'Royal Enclosure & The Iconic Stone Chariot',
        summary: 'Trace royal courtyards, musical pillars, and riverfront monuments.',
        stops: [
          {
            time: '07:30 AM',
            title: 'Vijaya Vittala Temple & Stone Chariot',
            type: 'UNESCO Monument',
            duration: '2.5 hrs',
            description:
              'Marvel at the finely carved Stone Chariot and ornate acoustic mantapas along an ancient chariot street.',
            tip: 'Battery buggies operate from the parking gate — ideal for families & seniors.',
            coords: [15.3423, 76.4751],
          },
          {
            time: '11:30 AM',
            title: 'Lotus Mahal & Elephant Stables',
            type: 'Royal Heritage',
            duration: '1.5 hrs',
            description:
              'Explore Indo-Islamic arched pavilions, stepped Pushkarni water tanks, and sprawling royal lawns.',
            tip: 'Buy the ASI combo ticket at Vittala Temple to reuse here seamlessly.',
            coords: [15.3282, 76.4694],
          },
          {
            time: '04:00 PM',
            title: 'Tungabhadra Coracle Ride & Anegundi Banks',
            type: 'River Experience',
            duration: '2 hrs',
            description:
              'Glide across calm waters in a traditional woven bamboo coracle past riverside shrines and paddy fields.',
            tip: 'Agree on the per-person fare upfront at the ferry point.',
            coords: [15.3469, 76.4792],
          },
        ],
      },
      {
        day: 3,
        title: 'Sanapur Lake & Hippie Island Cafes',
        summary: 'Slow morning across the river with boulders, paddies, and artisanal brunch.',
        stops: [
          {
            time: '08:00 AM',
            title: 'Sanapur Lake Shoreline',
            type: 'Nature & Calm',
            duration: '2 hrs',
            description:
              'Reflect beside still blue reservoir waters framed by ochre boulders and whispering palm groves.',
            tip: 'Morning light here is a dream for landscape photography.',
            coords: [15.3592, 76.4258],
          },
          {
            time: '11:00 AM',
            title: 'Anegundi Heritage Village & Local Crafts',
            type: 'Culture & Brunch',
            duration: '2 hrs',
            description:
              'Browse banana-fiber workshops run by rural artisans and enjoy South Indian filter coffee before departing.',
            tip: 'Hospet Junction railway station is just 30 minutes away for evening trains.',
            coords: [15.3507, 76.4914],
          },
        ],
      },
    ],
    stays: [
      {
        tier: 'Backpacker / Student',
        name: 'Zostel / Wanderer Guesthouse',
        area: 'Sanapur / Gangavathi Road',
        price: '₹1,200 / night',
        highlight: 'Social courtyard surrounded by paddy fields',
      },
      {
        tier: 'Boutique Comfort',
        name: 'Hampi’s Boulders Resort',
        area: 'Tungabhadra Riverbank',
        price: '₹4,800 / night',
        highlight: 'Stone cottages nestled amidst natural rock formations',
      },
      {
        tier: 'Heritage Luxury',
        name: 'Evolve Back Kamalapura Palace',
        area: 'Kamalapura',
        price: '₹9,500 / night',
        highlight: 'Vijayanagara palace-inspired suites & courtyard pool',
      },
    ],
    food: [
      {
        dish: 'Traditional Banana-Leaf South Indian Thali',
        spot: 'Mango Tree Restaurant, Hampi',
        note: 'Freshly prepared sambar, kosambari, and crispy papad in a breezy garden.',
      },
      {
        dish: 'Wood-Fired Thin Crust & Ginger Lemon Fizz',
        spot: 'Laughing Buddha Cafe, Virupapur',
        note: 'Relaxed boulder-view seating popular after sunset walks.',
      },
      {
        dish: 'Jowar Roti & Ennegayi Curry',
        spot: 'Hospet Heritage Kitchens',
        note: 'Authentic North Karnataka stuffed brinjal curry with millet flatbread.',
      },
    ],
    transport: {
      arrival: 'Overnight train or Vande Bharat / express bus to Hosapete (Hospet Junction), 13 km from Hampi.',
      local: 'Rent bicycles (₹250/day), mopeds, or hire an authorized tuk-tuk guide (₹1,500/day) for the ruin circuit.',
      accessibility: 'Flat paved roads link most royal enclosures; ASI electric buggies serve Vittala Temple.',
    },
    budgetBreakdown: [
      { category: 'Stay (2 Nights)', amount: 4600, color: '#0B1F3A' },
      { category: 'Train & Auto Circuit', amount: 3500, color: '#0EA5E9' },
      { category: 'Food & Riverside Cafes', amount: 2200, color: '#38BDF8' },
      { category: 'ASI Entry & Coracle', amount: 1100, color: '#64748B' },
      { category: 'Smart Buffer', amount: 1000, color: '#CBD5E1' },
    ],
  },
  {
    id: 'coorg',
    name: 'Coorg',
    state: 'Karnataka',
    location: 'Kodagu District, Western Ghats',
    tagline: 'Emerald Coffee Estates, Misty Peaks & Cascading Falls',
    image: '/images/coorg.jpg',
    description:
      'Known as the Scotland of India, Coorg (Kodagu) enchants travellers with mist-draped coffee and cardamom plantations, roaring monsoon-fed waterfalls, heritage Kodava hospitality, and forest sanctuaries.',
    whyRecommended:
      'Effortless 4–5 hour road escape from Bengaluru or Mysuru offering restorative plantation homestays, cool mountain air, and balanced sightseeing for every age group.',
    estimatedBudget: {
      min: 12000,
      max: 22000,
      display: '₹12,000 – ₹22,000',
      ideal: 16500,
    },
    duration: '3 Days / 2 Nights',
    bestSeason: 'September – March',
    rating: 4.9,
    matchBase: 98,
    categories: ['Coffee & Nature', 'Mountains & Valleys', 'Wellness & Calm', 'Road Trips'],
    idealFor: ['Families', 'Solo', 'Senior Travellers', 'Students'],
    coordinates: [12.4244, 75.7382],
    weather: {
      temp: '20°C',
      condition: 'Cool Mountain Breeze & Soft Mist',
      feelsLike: '19°C',
      humidity: '76%',
      wind: '11 km/h',
      visibility: 'Clear afternoons; misty mornings till 9 AM',
      forecastNote: 'Ideal weather for outdoor plantation walks and sunset ridge viewpoints.',
    },
    days: [
      {
        day: 1,
        title: 'Coffee Estate Immersion & Sunset Over Madikeri',
        summary: 'Check into a working spice plantation and catch sweeping valley vistas.',
        stops: [
          {
            time: '10:30 AM',
            title: 'Guided Arabica & Pepper Plantation Walk',
            type: 'Estate Experience',
            duration: '2 hrs',
            description:
              'Walk beneath tall silver oaks laced with black pepper vines, cardamom pods, and blooming coffee berries.',
            tip: 'Try freshly brewed estate chicory-free filter coffee during the tasting.',
            coords: [12.4396, 75.7302],
          },
          {
            time: '02:30 PM',
            title: 'Abbey Falls Rainforest Trail',
            type: 'Waterfall',
            duration: '1.5 hrs',
            description:
              'Descend stone steps shaded by wild spice vines to a suspension bridge facing the roaring 70-foot cascade.',
            tip: 'Visit right after lunch for softer afternoon light filtering through the canopy.',
            coords: [12.4581, 75.7166],
          },
          {
            time: '05:15 PM',
            title: 'Raja’s Seat Golden Horizon',
            type: 'Viewpoint',
            duration: '1.5 hrs',
            description:
              'Sit in the historic terraced garden once favoured by Kodagu kings as layers of misty Western Ghats turn gold.',
            tip: 'Arrive 30 minutes before sunset to claim a calm bench along the ridge.',
            coords: [12.4152, 75.7376],
          },
        ],
      },
      {
        day: 2,
        title: 'River Forests, Tibetan Golden Temple & Spice Markets',
        summary: 'Combine gentle wildlife encounters with tranquil Himalayan-style monastery art.',
        stops: [
          {
            time: '08:30 AM',
            title: 'Dubare Elephant Camp & Kaveri Banks',
            type: 'Eco-Wildlife',
            duration: '2.5 hrs',
            description:
              'Cross the gentle Kaveri river by boat to observe rescued elephants in their forest edge habitat.',
            tip: 'Morning session between 9–11 AM offers the best naturalist interaction.',
            coords: [12.3712, 75.9016],
          },
          {
            time: '12:30 PM',
            title: 'Namdroling Monastery (Golden Temple)',
            type: 'Culture & Calm',
            duration: '2 hrs',
            description:
              'Step into serene prayer halls adorned with towering golden Buddha statues and vibrant Tibetan murals.',
            tip: 'Maintain silence inside the main shrine and enjoy hot thukpa nearby.',
            coords: [12.4316, 75.9665],
          },
          {
            time: '04:30 PM',
            title: 'Madikeri Spice & Artisanal Chocolate Market',
            type: 'Local Shopping',
            duration: '1.5 hrs',
            description:
              'Pick up Coorg wild forest honey, homemade fruit wines, freshly ground spices, and estate chocolates.',
            tip: 'Look for GI-tagged Coorg Mandarin honey and whole green cardamom.',
            coords: [12.4211, 75.7388],
          },
        ],
      },
      {
        day: 3,
        title: 'Mandalpatti Mist Ridge & Sacred River Origin',
        summary: 'Cloud-kissed shola grasslands followed by peaceful valley reflections.',
        stops: [
          {
            time: '06:30 AM',
            title: 'Mandalpatti Sunrise Ridge Drive',
            type: 'Mountain Ridge',
            duration: '2.5 hrs',
            description:
              'Ride a 4x4 jeep above undulating shola grasslands wrapped in rolling morning clouds.',
            tip: 'Families with seniors can opt for smoother Talacauvery shrine views instead.',
            coords: [12.5364, 75.7024],
          },
          {
            time: '11:00 AM',
            title: 'Omkareshwara Temple & Kodava Brunch',
            type: 'Heritage & Dining',
            duration: '1.5 hrs',
            description:
              'Admire unique Kodava-Islamic dome architecture reflected in a serene temple pond before heading home.',
            tip: 'Great final stop right inside Madikeri town before the highway drive.',
            coords: [12.4198, 75.7399],
          },
        ],
      },
    ],
    stays: [
      {
        tier: 'Cozy Homestay',
        name: 'Kodava Heritage Coffee Homestay',
        area: 'Suntikoppa Estate',
        price: '₹2,800 / night',
        highlight: 'Warm host family with home-cooked Kodava breakfast',
      },
      {
        tier: 'Boutique Estate',
        name: 'Coorg Wilderness Courtyard',
        area: 'Madikeri Ridge',
        price: '₹5,400 / night',
        highlight: 'Private mist-view decks & heated infinity lounge',
      },
      {
        tier: 'Luxury Eco-Villa',
        name: 'Tamara-Style Plantation Cottages',
        area: 'Kabbinakad Valley',
        price: '₹9,800 / night',
        highlight: 'Elevated wooden villas above rushing stream trails',
      },
    ],
    food: [
      {
        dish: 'Kadambuttu & Pandi / Mushroom Curry',
        spot: 'Coorg Cuisine, Madikeri',
        note: 'Steamed rice dumplings paired with dark roasted Coorg spice gravy.',
      },
      {
        dish: 'Noolputtu (String Hoppers) & Bamboo Shoot Fry',
        spot: 'Raintree Heritage Kitchen',
        note: 'Light, aromatic monsoon-forest specialty unique to Kodagu.',
      },
      {
        dish: 'Single-Estate Filter Coffee & Fig Cake',
        spot: 'Ainmane Cafe & Specialty Store',
        note: 'Cozy verandah café serving micro-lot Kodagu roasts.',
      },
    ],
    transport: {
      arrival: 'Scenic 5-hour drive from Bengaluru (265 km) or 2.5 hours from Mysuru railway station.',
      local: 'Private cab (₹2,800/day) or self-drive car; 4x4 jeeps are required only for Mandalpatti peak.',
      accessibility: 'Well-maintained hill roads; Abbey Falls has ~150 steps while Raja’s Seat & Golden Temple are flat.',
    },
    budgetBreakdown: [
      { category: 'Estate Stay (2 Nights)', amount: 6800, color: '#0B1F3A' },
      { category: 'Road Travel & Local Cab', amount: 4600, color: '#0EA5E9' },
      { category: 'Kodava Dining & Coffee', amount: 2700, color: '#38BDF8' },
      { category: 'Plantation & Camp Entry', amount: 1200, color: '#64748B' },
      { category: 'Smart Buffer', amount: 1200, color: '#CBD5E1' },
    ],
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    state: 'Rajasthan',
    location: 'Mewar Region, Rajasthan',
    tagline: 'Floating Marble Palaces, Serene Lakes & Royal Courtyards',
    image: '/images/udaipur.jpg',
    description:
      'Cradled by the Aravalli hills and shimmering lakes, Udaipur pairs white marble palaces and candlelit haveli rooftops with bustling miniature-art lanes and sunset boat rides.',
    whyRecommended:
      'Effortless romantic and cultural charm with walkable old-city ghats, world-class heritage hospitality at every budget, and unforgettable blue-hour views.',
    estimatedBudget: {
      min: 15500,
      max: 28000,
      display: '₹15,500 – ₹28,000',
      ideal: 20500,
    },
    duration: '3 Days / 2 Nights',
    bestSeason: 'October – March',
    rating: 4.9,
    matchBase: 94,
    categories: ['Heritage & History', 'Photography', 'Wellness & Calm', 'Local Cuisine'],
    idealFor: ['Families', 'Senior Travellers', 'Solo', 'Students'],
    coordinates: [24.5764, 73.6835],
    weather: {
      temp: '24°C',
      condition: 'Clear Blue Sky & Crisp Evenings',
      feelsLike: '23°C',
      humidity: '38%',
      wind: '10 km/h',
      visibility: 'Crystal-clear lake reflections',
      forecastNote: 'Pleasant daytime warmth; carry a shawl for rooftop dinners by the lake.',
    },
    days: [
      {
        day: 1,
        title: 'City Palace & Lake Pichola Twilight Cruise',
        summary: 'Explore royal marble courtyards followed by a golden boat ride.',
        stops: [
          {
            time: '09:30 AM',
            title: 'City Palace & Crystal Gallery',
            type: 'Royal Heritage',
            duration: '2.5 hrs',
            description:
              'Tour mirrored peacock courtyards, arched jharokha balconies, and panoramic terraces overlooking Lake Pichola.',
            tip: 'Book an audio guide at the gate for vivid Mewar stories.',
            coords: [24.5764, 73.6835],
          },
          {
            time: '01:30 PM',
            title: 'Jagdish Temple & Old City Art Lanes',
            type: 'Culture & Walk',
            duration: '2 hrs',
            description:
              'Browse miniature painting studios, hand-bound leather journals, and silver craft shops in Lal Ghat.',
            tip: 'Stop at a rooftop café overlooking the ghats for fresh lime soda.',
            coords: [24.5798, 73.6838],
          },
          {
            time: '05:00 PM',
            title: 'Lake Pichola Boat Ride & Gangaur Ghat',
            type: 'Lake Cruise',
            duration: '1.5 hrs',
            description:
              'Sail past Jag Mandir and the glowing Lake Palace as lamps flicker along the stone ghats.',
            tip: 'Aim for the 5:00 PM boat to capture both sunset and twilight palace lights.',
            coords: [24.5754, 73.6791],
          },
        ],
      },
      {
        day: 2,
        title: 'Monsoon Palace Heights & Fateh Sagar Promenade',
        summary: 'Breathtaking Aravalli hilltop views paired with serene lakefront walks.',
        stops: [
          {
            time: '09:00 AM',
            title: 'Saheliyon-ki-Bari Garden',
            type: 'Garden Heritage',
            duration: '1.5 hrs',
            description:
              'Stroll amidst marble lotus pools, carved elephant fountains, and shaded bougainvillea pergolas.',
            tip: 'Completely flat walkways make this effortless for seniors and kids.',
            coords: [24.6029, 73.6852],
          },
          {
            time: '12:00 PM',
            title: 'Fateh Sagar Lake & Nehru Island',
            type: 'Lakefront',
            duration: '2 hrs',
            description:
              'Enjoy cold coffee by the quiet promenade while looking out toward forested hilltops.',
            tip: 'Try famous Udaipur kulhad coffee along the eastern embankment.',
            coords: [24.5998, 73.6736],
          },
          {
            time: '04:30 PM',
            title: 'Sajjangarh (Monsoon Palace) Sunset',
            type: 'Panoramic Hilltop',
            duration: '2 hrs',
            description:
              'Watch the sun melt over the Aravalli range with all of Udaipur’s interconnected lakes gleaming below.',
            tip: 'Use the official safari shuttle up the hill road.',
            coords: [24.5936, 73.6391],
          },
        ],
      },
      {
        day: 3,
        title: 'Badi Lake Quietude & Heritage Brunch',
        summary: 'Hidden tranquil lake morning before evening departure.',
        stops: [
          {
            time: '07:30 AM',
            title: 'Bahubali Hills & Badi Lake',
            type: 'Morning Vista',
            duration: '2 hrs',
            description:
              'Take a short scenic walk overlooking tranquil emerald waters framed by rolling hills.',
            tip: 'Least crowded between 7:00 AM and 8:30 AM.',
            coords: [24.6147, 73.6214],
          },
          {
            time: '11:00 AM',
            title: 'Bagore Ki Haveli Courtyard & Departure',
            type: 'Museum & Lunch',
            duration: '2 hrs',
            description:
              'Explore 18th-century royal chambers and traditional Rajasthani costumes right beside Gangaur Ghat.',
            tip: 'Catch the evening folk puppet show if taking a late flight.',
            coords: [24.5795, 73.6817],
          },
        ],
      },
    ],
    stays: [
      {
        tier: 'Boutique Haveli',
        name: 'Jaiwana Haveli',
        area: 'Lal Ghat',
        price: '₹3,800 / night',
        highlight: 'Rooftop terrace directly overlooking Lake Pichola',
      },
      {
        tier: 'Heritage Comfort',
        name: 'Jagat Niwas Palace',
        area: 'Old City Waterfront',
        price: '₹6,900 / night',
        highlight: '17th-century Mewar arches & lake-facing jharokhas',
      },
      {
        tier: 'Luxury Retreat',
        name: 'Fateh Prakash Suite Wing',
        area: 'City Palace Complex',
        price: '₹13,500 / night',
        highlight: 'Regal heritage rooms with sunset gallery views',
      },
    ],
    food: [
      {
        dish: 'Dal Baati Churma & Gatte Ki Sabzi',
        spot: 'Natraj Dining Hall / Millets of Mewar',
        note: 'Traditional Rajasthani thali with rich ghee-soaked baati and sweet churma.',
      },
      {
        dish: 'Lake-View Mewari Dinner',
        spot: 'Ambrai Restaurant, Amet Haveli',
        note: 'Unmatched dining right on the water facing the illuminated City Palace.',
      },
      {
        dish: 'Kachori & Saffron Jalebi',
        spot: 'Paliwal Restaurant, Jagdish Chowk',
        note: 'Crisp morning street breakfast beloved by locals.',
      },
    ],
    transport: {
      arrival: 'Direct flights to Maharana Pratap Airport (22 km) or overnight Mewar Express train to Udaipur City.',
      local: 'Old city lanes are best explored on foot or auto-rickshaw; use cabs for Sajjangarh & Badi Lake.',
      accessibility: 'Palace elevators/ramps are limited in older wings; lakefront promenade & gardens are flat.',
    },
    budgetBreakdown: [
      { category: 'Haveli Stay (2 Nights)', amount: 9000, color: '#0B1F3A' },
      { category: 'Travel & Local Cabs', amount: 5200, color: '#0EA5E9' },
      { category: 'Rooftop Dining & Cafes', amount: 3400, color: '#38BDF8' },
      { category: 'Palace & Boat Tickets', amount: 1700, color: '#64748B' },
      { category: 'Smart Buffer', amount: 1200, color: '#CBD5E1' },
    ],
  },
  {
    id: 'spiti-valley',
    name: 'Spiti Valley',
    state: 'Himachal Pradesh',
    location: 'Lahaul & Spiti, Himachal Pradesh',
    tagline: 'High-Altitude Monasteries, Starry Skies & Himalayan Roads',
    image: '/images/spiti-valley.jpg',
    description:
      'Known as the Middle Land between India and Tibet, Spiti Valley rewards adventurous travellers with dramatic cold-desert canyons, thousand-year-old mud-brick monasteries, and Milky Way night skies.',
    whyRecommended:
      'Bucket-list Himalayan expedition crafted with smart acclimatization pacing, reliable local homestays, and jaw-dropping high-altitude passes.',
    estimatedBudget: {
      min: 18500,
      max: 32000,
      display: '₹18,500 – ₹32,000',
      ideal: 23800,
    },
    duration: '4 Days / 3 Nights',
    bestSeason: 'May – October',
    rating: 4.9,
    matchBase: 92,
    categories: ['Mountains & Valleys', 'Adventure', 'Road Trips', 'Photography'],
    idealFor: ['Solo', 'Students', 'Adventure Seekers'],
    coordinates: [32.2461, 78.0349],
    weather: {
      temp: '9°C',
      condition: 'Crisp Mountain Sun & Dry Air',
      feelsLike: '6°C',
      humidity: '28%',
      wind: '18 km/h',
      visibility: 'Crystal clear peaks & zero light pollution at night',
      forecastNote: 'Layer up with windproof fleece; hydration is essential above 3,800m.',
    },
    days: [
      {
        day: 1,
        title: 'Kaza Arrival & Key Monastery Sunset',
        summary: 'Gentle acclimatization walk and panoramic river valley monastery.',
        stops: [
          {
            time: '11:00 AM',
            title: 'Kaza Market Acclimatization & Tibetan Lunch',
            type: 'Acclimatization',
            duration: '2 hrs',
            description:
              'Ease into 3,650m altitude with ginger-honey-lemon tea, steamed momos, and slow strolls.',
            tip: 'Avoid heavy exertion on Day 1 and drink 3L of water.',
            coords: [32.2276, 78.0719],
          },
          {
            time: '03:30 PM',
            title: 'Key Gompa (Key Monastery)',
            type: 'Monastery Heritage',
            duration: '2 hrs',
            description:
              'Ascend the iconic 1,000-year-old tiered monastery overlooking the braided Spiti River bed.',
            tip: 'Monks often welcome visitors for warm butter tea in the kitchen.',
            coords: [32.2977, 78.0119],
          },
          {
            time: '06:00 PM',
            title: 'Kibber Village Twilight',
            type: 'High Village',
            duration: '1 hr',
            description:
              'Spot Himalayan ibex silhouettes against stark cliffs before returning to Kaza.',
            tip: 'Keep binoculars ready on the hillside ridges.',
            coords: [32.3324, 78.0085],
          },
        ],
      },
      {
        day: 2,
        title: 'Highest Villages & World’s Highest Post Office',
        summary: 'Iconic fossil villages, giant Buddha statue, and starry skies.',
        stops: [
          {
            time: '09:00 AM',
            title: 'Langza Golden Buddha & Fossil Ridge',
            type: 'Himalayan Vista',
            duration: '2 hrs',
            description:
              'Stand beneath the serene golden Buddha gazing toward snow-capped Chau Chau Kang Nilda peak.',
            tip: 'Please admire marine fossils without removing them from the valley.',
            coords: [32.2738, 78.0728],
          },
          {
            time: '12:00 PM',
            title: 'Hikkim Post Office & Komic Village',
            type: 'Bucket List',
            duration: '2.5 hrs',
            description:
              'Mail postcards home from 4,440m at Hikkim and dine at one of the world’s highest motorable villages.',
            tip: 'Buy stamps and postcards right inside the small stone post office.',
            coords: [32.2537, 78.1008],
          },
        ],
      },
      {
        day: 3,
        title: 'Dhankar Cliff Monastery & Pin Valley',
        summary: 'Dramatic confluence cliffs and emerald glacial side valleys.',
        stops: [
          {
            time: '09:00 AM',
            title: 'Dhankar Monastery Cliff Complex',
            type: 'Cliff Heritage',
            duration: '2.5 hrs',
            description:
              'Look down at the confluence of the Spiti and Pin rivers from dramatic wind-carved sandstone spires.',
            tip: 'Visit the prayer room perched on the edge of the ancient fort.',
            coords: [32.0894, 78.2128],
          },
          {
            time: '02:00 PM',
            title: 'Mudh Village, Pin Valley National Park',
            type: 'Valley Drive',
            duration: '2.5 hrs',
            description:
              'Trace turquoise glacial streams into the quiet green oasis of Mudh village.',
            tip: 'Ideal stop for slow tea and photography before evening return.',
            coords: [31.9585, 78.0273],
          },
        ],
      },
    ],
    stays: [
      {
        tier: 'Authentic Homestay',
        name: 'Spiti Mudhouse Homestay',
        area: 'Langza / Kaza',
        price: '₹1,800 / night',
        highlight: 'Traditional mud-insulated rooms with warm bukhari stove',
      },
      {
        tier: 'Boutique Lodge',
        name: 'Deyzor Himalayan Inn',
        area: 'Kaza Main',
        price: '₹3,900 / night',
        highlight: 'Book-filled mountain lounge & curated local stories',
      },
      {
        tier: 'Eco-Comfort',
        name: 'Spiti Village Resort',
        area: 'Kaza Riverbed View',
        price: '₹5,800 / night',
        highlight: 'Solar-heated comforts facing snow peaks',
      },
    ],
    food: [
      {
        dish: 'Hot Thukpa & Mutton / Veg Momos',
        spot: 'Sol Cafe, Kaza',
        note: 'Hearty noodle soup ideal after crisp mountain drives.',
      },
      {
        dish: 'Sea Buckthorn Juice & Apricot Jam Toast',
        spot: 'The Himalayan Cafe, Kaza',
        note: 'Vitamin-rich Himalayan berry drink that helps with altitude energy.',
      },
      {
        dish: 'Home-Cooked Madra & Rajma Chawal',
        spot: 'Langza Family Kitchens',
        note: 'Warm, wholesome homestay dinner shared around the kitchen hearth.',
      },
    ],
    transport: {
      arrival: 'Road trip via Shimla–Kinnaur route (best for gradual acclimatization) or Manali–Atal Tunnel–Kunzum Pass (June–Oct).',
      local: 'Experienced local Spiti SUV driver (Innova/Sumo) strongly advised for mountain terrain.',
      accessibility: 'High-altitude dirt tracks and steep monastery stairs; best suited for fit travellers.',
    },
    budgetBreakdown: [
      { category: 'Homestay & Lodges (3 Nights)', amount: 7400, color: '#0B1F3A' },
      { category: 'Mountain SUV & Fuel Share', amount: 9800, color: '#0EA5E9' },
      { category: 'Meals & Sea Buckthorn Cafes', amount: 3400, color: '#38BDF8' },
      { category: 'Monastery & Conservation Fee', amount: 1200, color: '#64748B' },
      { category: 'Altitude Buffer', amount: 2000, color: '#CBD5E1' },
    ],
  },
];

export const TRAVEL_INTERESTS = [
  'Mountains & Valleys',
  'Heritage & History',
  'Coffee & Nature',
  'Photography',
  'Road Trips',
  'Wellness & Calm',
  'Spiritual & Calm',
  'Adventure',
  'Local Cuisine',
];

export const TRAVELLER_CATEGORIES = [
  {
    id: 'Solo',
    title: 'Solo Explorer',
    subtitle: 'Curated hostels, safe transit & flexible discovery',
    pace: 'Dynamic & immersive',
  },
  {
    id: 'Students',
    title: 'Student & Youth',
    subtitle: 'Smart-budget stays, scenic trains & group thrills',
    pace: 'High energy & value-first',
  },
  {
    id: 'Families',
    title: 'Family Getaway',
    subtitle: 'Balanced pace, kid-friendly stops & trusted resorts',
    pace: 'Comfortable & unhurried',
  },
  {
    id: 'Senior Travellers',
    title: 'Senior Travellers',
    subtitle: 'Low-exertion routes, flat walks & serene heritage stays',
    pace: 'Relaxed & restorative',
  },
];

export const POPULAR_ORIGIN_CITIES = [
  'Hyderabad',
  'Bengaluru',
  'Visakhapatnam',
  'Chennai',
  'Mumbai',
  'New Delhi',
  'Pune',
  'Kolkata',
];

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function scoreDestinationMatch(destination, preferences) {
  if (!preferences) return destination.matchBase;
  let score = 72;

  const budget = Number(preferences.budget) || 15000;
  if (budget >= destination.estimatedBudget.min && budget <= destination.estimatedBudget.max + 5000) {
    score += 14;
  } else if (budget > destination.estimatedBudget.max) {
    score += 10;
  } else {
    score += 3;
  }

  if (preferences.interests?.length) {
    const overlap = preferences.interests.filter((interest) =>
      destination.categories.includes(interest)
    ).length;
    score += Math.min(overlap * 6, 12);
  } else {
    score += 8;
  }

  if (preferences.travellerType && destination.idealFor.includes(preferences.travellerType)) {
    score += 4;
  }

  return Math.min(99, Math.max(76, score));
}
