import { PrismaClient, Role } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

interface IndianReviewer {
  name: string;
  location: string;
  crops: string;
}

const INDIAN_REVIEWERS: IndianReviewer[] = [
  // Tamil Nadu & Puducherry
  { name: 'Karthikeyan Subramanian', location: 'Thanjavur, Tamil Nadu', crops: 'Paddy & Pulses / 14 Acres' },
  { name: 'Senthilkumar Muthusamy', location: 'Erode, Tamil Nadu', crops: 'Turmeric & Banana / 9 Acres' },
  { name: 'Muruganandam Palanisamy', location: 'Pollachi, Tamil Nadu', crops: 'Coconut & Nutmeg / 12 Acres' },
  { name: 'Lakshmi Narayanan', location: 'Tiruchirappalli, Tamil Nadu', crops: 'Banana & Paddy / 7 Acres' },
  { name: 'Anitha Balasubramanian', location: 'Coimbatore, Tamil Nadu', crops: 'Tomato & Curry Leaf / 5 Acres' },
  { name: 'Aravindhan Natarajan', location: 'Madurai, Tamil Nadu', crops: 'Jasmine & Brinjal / 6 Acres' },
  { name: 'Kavitha Selvam', location: 'Salem, Tamil Nadu', crops: 'Tapioca & Papaya / 8 Acres' },
  { name: 'Ramanathan Krishnamurthy', location: 'Kumbakonam, Tamil Nadu', crops: 'Paddy & Black Gram / 15 Acres' },
  { name: 'Meenakshi Sundaram', location: 'Dindigul, Tamil Nadu', crops: 'Vegetables & Maize / 6 Acres' },
  { name: 'Annamalai Ramasamy', location: 'Tirunelveli, Tamil Nadu', crops: 'Banana & Paddy / 11 Acres' },
  { name: 'Tamilselvan Arumugam', location: 'Villupuram, Tamil Nadu', crops: 'Sugarcane & Groundnut / 10 Acres' },
  { name: 'Revathi Venkatesan', location: 'Namakkal, Tamil Nadu', crops: 'Onion & Maize / 5 Acres' },
  { name: 'Saravanan Rajagopal', location: 'Karur, Tamil Nadu', crops: 'Drumstick & Chilli / 7 Acres' },
  { name: 'Deepika Sivakumar', location: 'Vellore, Tamil Nadu', crops: 'Tomato & Groundnut / 4 Acres' },
  { name: 'Balasubramaniyan K.', location: 'Thiruvarur, Tamil Nadu', crops: 'Paddy / 16 Acres' },
  { name: 'Priya Dharshini', location: 'Krishnagiri, Tamil Nadu', crops: 'Mango & Tomato / 8 Acres' },
  { name: 'Manikandan Velusamy', location: 'Tiruppur, Tamil Nadu', crops: 'Banana & Coconut / 9 Acres' },
  { name: 'Geetha Loganathan', location: 'Dharmapuri, Tamil Nadu', crops: 'Papaya & Ragi / 6 Acres' },
  { name: 'Vigneshwaran Duraisamy', location: 'Gobichettipalayam, Tamil Nadu', crops: 'Turmeric & Sugarcane / 10 Acres' },
  { name: 'Nandhini Shanmugam', location: 'Cuddalore, Tamil Nadu', crops: 'Cashew & Paddy / 8 Acres' },
  { name: 'Thirumalai Kannan', location: 'Theni, Tamil Nadu', crops: 'G9 Banana & Grapes / 12 Acres' },
  { name: 'Kalaiselvi Periyasamy', location: 'Perambalur, Tamil Nadu', crops: 'Small Onion & Cotton / 6 Acres' },
  { name: 'Elangovan Kuppusamy', location: 'Nagapattinam, Tamil Nadu', crops: 'Paddy & Green Gram / 11 Acres' },
  { name: 'Muthulakshmi S.', location: 'Virudhunagar, Tamil Nadu', crops: 'Cotton & Chilli / 7 Acres' },
  { name: 'Prabhakaran Pandian', location: 'Tenkasi, Tamil Nadu', crops: 'Lemon & Paddy / 9 Acres' },
  { name: 'Soundarya Ranganathan', location: 'Hosur, Tamil Nadu', crops: 'Capsicum & Rose / 4 Acres' },
  { name: 'Velmurugan Chinnasamy', location: 'Attur, Tamil Nadu', crops: 'Maize & Tapioca / 8 Acres' },
  { name: 'Poongodi Veeramani', location: 'Ariyalur, Tamil Nadu', crops: 'Groundnut & Sugarcane / 7 Acres' },
  { name: 'Jayaprakash Thangavel', location: 'Oddanchatram, Tamil Nadu', crops: 'Tomato & Drumstick / 6 Acres' },
  { name: 'Suganya Marimuthu', location: 'Sivaganga, Tamil Nadu', crops: 'Chilli & Paddy / 5 Acres' },
  { name: 'Sathishkumar Marappan', location: 'Udumalpet, Tamil Nadu', crops: 'Coconut & Tomato / 10 Acres' },
  { name: 'Vasantha Kumari', location: 'Pudukkottai, Tamil Nadu', crops: 'Watermelon & Groundnut / 7 Acres' },
  { name: 'Boopathi Ramalingam', location: 'Kallakurichi, Tamil Nadu', crops: 'Sugarcane & Paddy / 13 Acres' },
  { name: 'Mahalakshmi Chandran', location: 'Kanchipuram, Tamil Nadu', crops: 'Paddy & Okra / 6 Acres' },
  { name: 'Arunachalam Sekar', location: 'Ranipet, Tamil Nadu', crops: 'Groundnut & Vegetables / 5 Acres' },
  { name: 'Selvaraj Ganesan', location: 'Karaikal, Puducherry', crops: 'Paddy & Black Gram / 9 Acres' },

  // Andhra Pradesh & Telangana
  { name: 'Srinivas Reddy', location: 'Guntur, Andhra Pradesh', crops: 'Chilli & Cotton / 14 Acres' },
  { name: 'Venkata Rao Kamma', location: 'Vijayawada, Andhra Pradesh', crops: 'Paddy & Sugarcane / 11 Acres' },
  { name: 'Padmavathi Chowdary', location: 'Rajahmundry, Andhra Pradesh', crops: 'Banana & Coconut / 8 Acres' },
  { name: 'Narasimha Murthy', location: 'Kurnool, Andhra Pradesh', crops: 'Groundnut & Onion / 10 Acres' },
  { name: 'Satyanarayana Raju', location: 'Eluru, Andhra Pradesh', crops: 'Oil Palm & Paddy / 15 Acres' },
  { name: 'Nagalakshmi Naidu', location: 'Anantapur, Andhra Pradesh', crops: 'Papaya & Pomegranate / 7 Acres' },
  { name: 'Ramakrishna Prasad', location: 'Tirupati, Andhra Pradesh', crops: 'Tomato & Groundnut / 6 Acres' },
  { name: 'Subba Rao Maddineni', location: 'Ongole, Andhra Pradesh', crops: 'Bengal Gram & Chilli / 9 Acres' },
  { name: 'Bhavani Shankar', location: 'Tenali, Andhra Pradesh', crops: 'Turmeric & Paddy / 8 Acres' },
  { name: 'Harish Babu Yellapragada', location: 'Kakinada, Andhra Pradesh', crops: 'Coconut & Banana / 10 Acres' },
  { name: 'Mallikarjun Goud', location: 'Nizamabad, Telangana', crops: 'Turmeric & Maize / 9 Acres' },
  { name: 'Rajeswari Deshpande', location: 'Karimnagar, Telangana', crops: 'Cotton & Paddy / 12 Acres' },
  { name: 'Sudhakar Reddy', location: 'Warangal, Telangana', crops: 'Chilli & Cotton / 11 Acres' },
  { name: 'Lavanya Kothapalli', location: 'Khammam, Telangana', crops: 'Chilli & Papaya / 7 Acres' },
  { name: 'Prabhakar Chary', location: 'Nalgonda, Telangana', crops: 'Sweet Lime & Paddy / 10 Acres' },
  { name: 'Anjaneyulu Mudiraj', location: 'Mahbubnagar, Telangana', crops: 'Castor & Cotton / 8 Acres' },
  { name: 'Madhavi Latha', location: 'Medak, Telangana', crops: 'Tomato & Okra / 5 Acres' },
  { name: 'Tirupati Rao', location: 'Adilabad, Telangana', crops: 'Cotton & Soybean / 13 Acres' },
  { name: 'Koteswara Rao', location: 'Bapatla, Andhra Pradesh', crops: 'Paddy & Vegetables / 8 Acres' },
  { name: 'Sailaja Vemuri', location: 'Machilipatnam, Andhra Pradesh', crops: 'Paddy & Banana / 7 Acres' },
  { name: 'Veerabhadra Rao', location: 'Srikakulam, Andhra Pradesh', crops: 'Cashew & Paddy / 9 Acres' },
  { name: 'Swapna Reddy', location: 'Siddipet, Telangana', crops: 'Vegetables & Maize / 6 Acres' },
  { name: 'Rameshwar Reddy', location: 'Suryapet, Telangana', crops: 'Paddy & Chilli / 10 Acres' },
  { name: 'Chandrasekhar Naidu', location: 'Chittoor, Andhra Pradesh', crops: 'Tomato & Mango / 8 Acres' },

  // Karnataka & Kerala
  { name: 'Basavaraj Gowda', location: 'Mandya, Karnataka', crops: 'Sugarcane & Paddy / 10 Acres' },
  { name: 'Prashanth Shetty', location: 'Mangaluru, Karnataka', crops: 'Arecanut & Pepper / 7 Acres' },
  { name: 'Shivakumar Patil', location: 'Belagavi, Karnataka', crops: 'Sugarcane & Turmeric / 14 Acres' },
  { name: 'Manjunath Hegde', location: 'Shivamogga, Karnataka', crops: 'Arecanut & Banana / 9 Acres' },
  { name: 'Yashoda Kulkarni', location: 'Dharwad, Karnataka', crops: 'Cotton & Chilli / 8 Acres' },
  { name: 'Veeresh Angadi', location: 'Haveri, Karnataka', crops: 'Byadgi Chilli & Maize / 10 Acres' },
  { name: 'Nagarajappa B.', location: 'Davangere, Karnataka', crops: 'Paddy & Arecanut / 11 Acres' },
  { name: 'Roopa Deshmukh', location: 'Kalaburagi, Karnataka', crops: 'Tur Dal & Papaya / 9 Acres' },
  { name: 'Siddalingaiah Swamy', location: 'Mysuru, Karnataka', crops: 'Banana & Coconut / 8 Acres' },
  { name: 'Kavya Prakash', location: 'Kolar, Karnataka', crops: 'Tomato & Potato / 6 Acres' },
  { name: 'Mallappa Nadagouda', location: 'Vijayapura, Karnataka', crops: 'Grapes & Pomegranate / 12 Acres' },
  { name: 'Gangadhar Murthy', location: 'Tumakuru, Karnataka', crops: 'Coconut & Ragi / 10 Acres' },
  { name: 'Chethan Gowda', location: 'Hassan, Karnataka', crops: 'Ginger & Coffee / 7 Acres' },
  { name: 'Suresh Nair', location: 'Palakkad, Kerala', crops: 'Paddy & Coconut / 8 Acres' },
  { name: 'Rajeshwari Menon', location: 'Thrissur, Kerala', crops: 'Nendran Banana & Nutmeg / 5 Acres' },
  { name: 'Biju Mathew', location: 'Kottayam, Kerala', crops: 'Pepper & Rubber / 6 Acres' },
  { name: 'Vijayan Pillai', location: 'Alappuzha, Kerala', crops: 'Paddy & Vegetables / 4 Acres' },
  { name: 'Deepa Kurian', location: 'Idukki, Kerala', crops: 'Cardamom & Ginger / 5 Acres' },
  { name: 'Harikrishnan Nambiar', location: 'Kannur, Kerala', crops: 'Coconut & Cashew / 6 Acres' },
  { name: 'Shaji Thomas', location: 'Wayanad, Kerala', crops: 'Ginger & Banana / 7 Acres' },
  { name: 'Bindu Madhavan', location: 'Kozhikode, Kerala', crops: 'Arecanut & Pepper / 4 Acres' },
  { name: 'Anoop Varghese', location: 'Ernakulam, Kerala', crops: 'Pineapple & Banana / 5 Acres' },

  // Maharashtra & Goa
  { name: 'Dnyaneshwar Patil', location: 'Nashik, Maharashtra', crops: 'Tomato & Grapes / 10 Acres' },
  { name: 'Tukaram Deshmukh', location: 'Kolhapur, Maharashtra', crops: 'Sugarcane & Ginger / 12 Acres' },
  { name: 'Santosh Shinde', location: 'Pune, Maharashtra', crops: 'Tomato & Onion / 8 Acres' },
  { name: 'Sunita Pawar', location: 'Satara, Maharashtra', crops: 'Ginger & Turmeric / 6 Acres' },
  { name: 'Vitthalrao Jadhav', location: 'Sangli, Maharashtra', crops: 'Grapes & Sugarcane / 11 Acres' },
  { name: 'Rajendra Bhosale', location: 'Ahmednagar, Maharashtra', crops: 'Pomegranate & Onion / 9 Acres' },
  { name: 'Amol Kulkarni', location: 'Solapur, Maharashtra', crops: 'Banana & Pomegranate / 10 Acres' },
  { name: 'Vandana Chavan', location: 'Jalgaon, Maharashtra', crops: 'G9 Banana & Cotton / 14 Acres' },
  { name: 'Pravin Gaikwad', location: 'Baramati, Maharashtra', crops: 'Sugarcane & Papaya / 9 Acres' },
  { name: 'Ganesh More', location: 'Nagpur, Maharashtra', crops: 'Oranges & Cotton / 12 Acres' },
  { name: 'Archana Suryavanshi', location: 'Latur, Maharashtra', crops: 'Soybean & Papaya / 8 Acres' },
  { name: 'Pandurang Kadam', location: 'Nanded, Maharashtra', crops: 'Banana & Turmeric / 11 Acres' },
  { name: 'Sachin Wagh', location: 'Amravati, Maharashtra', crops: 'Cotton & Oranges / 10 Acres' },
  { name: 'Nitin Sawant', location: 'Ratnagiri, Maharashtra', crops: 'Mango & Cashew / 7 Acres' },
  { name: 'Rohini Thorat', location: 'Chhatrapati Sambhajinagar, Maharashtra', crops: 'Cotton & Maize / 8 Acres' },
  { name: 'Mahesh Mane', location: 'Karad, Maharashtra', crops: 'Sugarcane & Vegetables / 7 Acres' },
  { name: 'Babasaheb Salunkhe', location: 'Beed, Maharashtra', crops: 'Cotton & Soybean / 9 Acres' },
  { name: 'Kailash Dhumal', location: 'Buldhana, Maharashtra', crops: 'Onion & Cotton / 10 Acres' },
  { name: 'Sharad Kale', location: 'Akola, Maharashtra', crops: 'Cotton & Pigeon Pea / 11 Acres' },
  { name: 'Vaibhav Joshi', location: 'Wardha, Maharashtra', crops: 'Cotton & Soybean / 8 Acres' },
  { name: 'Prasad Naik', location: 'Ponda, Goa', crops: 'Arecanut & Coconut / 5 Acres' },
  { name: 'Rupali Raut', location: 'Yavatmal, Maharashtra', crops: 'Cotton & Tur / 9 Acres' },

  // Gujarat & Rajasthan
  { name: 'Jignesh Patel', location: 'Anand, Gujarat', crops: 'Banana & Tobacco / 11 Acres' },
  { name: 'Bhavesh Desai', location: 'Surat, Gujarat', crops: 'Sugarcane & Banana / 9 Acres' },
  { name: 'Kiranben Patel', location: 'Mehsana, Gujarat', crops: 'Castor & Cumin / 8 Acres' },
  { name: 'Harshadbhai Chaudhary', location: 'Banaskantha, Gujarat', crops: 'Potato & Pomegranate / 13 Acres' },
  { name: 'Mukeshsinh Jadeja', location: 'Rajkot, Gujarat', crops: 'Groundnut & Cotton / 15 Acres' },
  { name: 'Nilesh Prajapati', location: 'Vadodara, Gujarat', crops: 'Cotton & Papaya / 7 Acres' },
  { name: 'Rameshbhai Parmar', location: 'Junagadh, Gujarat', crops: 'Groundnut & Mango / 10 Acres' },
  { name: 'Chetna Solanki', location: 'Bhavnagar, Gujarat', crops: 'Onion & Cotton / 8 Acres' },
  { name: 'Alpesh Gohil', location: 'Bharuch, Gujarat', crops: 'Banana & Sugarcane / 12 Acres' },
  { name: 'Kantibhai Patel', location: 'Sabarkantha, Gujarat', crops: 'Potato & Maize / 10 Acres' },
  { name: 'Omprakash Choudhary', location: 'Sikar, Rajasthan', crops: 'Onion & Mustard / 9 Acres' },
  { name: 'Mahendra Singh Rathore', location: 'Jodhpur, Rajasthan', crops: 'Cumin & Pomegranate / 14 Acres' },
  { name: 'Ramniwas Jat', location: 'Nagaur, Rajasthan', crops: 'Fenugreek & Mustard / 11 Acres' },
  { name: 'Rekha Bishnoi', location: 'Bikaner, Rajasthan', crops: 'Groundnut & Guar / 16 Acres' },
  { name: 'Devilal Meena', location: 'Kota, Rajasthan', crops: 'Coriander & Soybean / 10 Acres' },
  { name: 'Bhanwarlal Gurjar', location: 'Alwar, Rajasthan', crops: 'Onion & Wheat / 8 Acres' },
  { name: 'Surendra Sharma', location: 'Sri Ganganagar, Rajasthan', crops: 'Cotton & Kinnow / 15 Acres' },
  { name: 'Kamlesh Kumawat', location: 'Jaipur, Rajasthan', crops: 'Tomato & Pea / 6 Acres' },

  // Punjab, Haryana, Himachal Pradesh & Uttarakhand
  { name: 'Rajinder Singh Gill', location: 'Ludhiana, Punjab', crops: 'Paddy & Wheat / 18 Acres' },
  { name: 'Harpreet Kaur Sandhu', location: 'Amritsar, Punjab', crops: 'Basmati Paddy & Vegetables / 12 Acres' },
  { name: 'Balwinder Singh Dhillon', location: 'Jalandhar, Punjab', crops: 'Potato & Maize / 14 Acres' },
  { name: 'Gurmeet Singh Brar', location: 'Bathinda, Punjab', crops: 'Cotton & Kinnow / 16 Acres' },
  { name: 'Jaswinder Singh Grewal', location: 'Patiala, Punjab', crops: 'Paddy & Wheat / 15 Acres' },
  { name: 'Sukhwinder Kaur', location: 'Moga, Punjab', crops: 'Basmati & Mustard / 10 Acres' },
  { name: 'Kuldeep Singh Sidhu', location: 'Sangrur, Punjab', crops: 'Paddy & Sugarcane / 13 Acres' },
  { name: 'Manjit Singh Virk', location: 'Hoshiarpur, Punjab', crops: 'Maize & Kinnow / 9 Acres' },
  { name: 'Satpal Malik', location: 'Karnal, Haryana', crops: 'Basmati Paddy & Tomato / 12 Acres' },
  { name: 'Krishan Kumar Hooda', location: 'Rohtak, Haryana', crops: 'Wheat & Cotton / 11 Acres' },
  { name: 'Sushila Devi', location: 'Hisar, Haryana', crops: 'Cotton & Mustard / 9 Acres' },
  { name: 'Virender Ahlawat', location: 'Sonipat, Haryana', crops: 'Vegetables & Paddy / 8 Acres' },
  { name: 'Dharamvir Chauhan', location: 'Kurukshetra, Haryana', crops: 'Potato & Paddy / 10 Acres' },
  { name: 'Jagdish Thakur', location: 'Shimla, Himachal Pradesh', crops: 'Apple & Capsicum / 5 Acres' },
  { name: 'Prem Singh Negi', location: 'Solan, Himachal Pradesh', crops: 'Tomato & Ginger / 4 Acres' },
  { name: 'Harish Chandra Bisht', location: 'Udham Singh Nagar, Uttarakhand', crops: 'Paddy & Sugarcane / 11 Acres' },

  // UP, MP, Bihar, West Bengal, Odisha, Chhattisgarh & Assam
  { name: 'Mahendra Verma', location: 'Barabanki, Uttar Pradesh', crops: 'Mentha & Banana / 9 Acres' },
  { name: 'Rameshwar Yadav', location: 'Varanasi, Uttar Pradesh', crops: 'Tomato & Okra / 6 Acres' },
  { name: 'Dinesh Tiwari', location: 'Prayagraj, Uttar Pradesh', crops: 'Guava & Paddy / 8 Acres' },
  { name: 'Akhilesh Kushwaha', location: 'Agra, Uttar Pradesh', crops: 'Potato & Chilli / 10 Acres' },
  { name: 'Shivam Mishra', location: 'Lucknow, Uttar Pradesh', crops: 'Mango & Vegetables / 7 Acres' },
  { name: 'Mamta Chauhan', location: 'Meerut, Uttar Pradesh', crops: 'Sugarcane & Wheat / 11 Acres' },
  { name: 'Brijesh Singh', location: 'Gorakhpur, Uttar Pradesh', crops: 'Paddy & Banana / 8 Acres' },
  { name: 'Jitendra Patidar', location: 'Indore, Madhya Pradesh', crops: 'Potato & Onion / 12 Acres' },
  { name: 'Kailash Raghuwanshi', location: 'Sehore, Madhya Pradesh', crops: 'Soybean & Wheat / 14 Acres' },
  { name: 'Seema Dubey', location: 'Jabalpur, Madhya Pradesh', crops: 'Pea & Tomato / 6 Acres' },
  { name: 'Govind Sahu', location: 'Ujjain, Madhya Pradesh', crops: 'Garlic & Onion / 9 Acres' },
  { name: 'Narayan Singh Lodhi', location: 'Sagar, Madhya Pradesh', crops: 'Gram & Soybean / 10 Acres' },
  { name: 'Ramashish Mahto', location: 'Nalanda, Bihar', crops: 'Potato & Cauliflower / 6 Acres' },
  { name: 'Uday Kumar Jha', location: 'Muzaffarpur, Bihar', crops: 'Litchi & Maize / 8 Acres' },
  { name: 'Sunita Kumari', location: 'Patna, Bihar', crops: 'Tomato & Brinjal / 5 Acres' },
  { name: 'Subhashis Roy', location: 'Bardhaman, West Bengal', crops: 'Paddy & Potato / 7 Acres' },
  { name: 'Debashis Chatterjee', location: 'Hooghly, West Bengal', crops: 'Potato & Jute / 6 Acres' },
  { name: 'Ananya Dasgupta', location: 'Nadia, West Bengal', crops: 'Banana & Papaya / 5 Acres' },
  { name: 'Pravat Kumar Panda', location: 'Cuttack, Odisha', crops: 'Paddy & Brinjal / 7 Acres' },
  { name: 'Bikash Mohanty', location: 'Baleshwar, Odisha', crops: 'Paddy & Pointed Gourd / 6 Acres' },
  { name: 'Hemant Sahu', location: 'Raipur, Chhattisgarh', crops: 'Paddy & Tomato / 9 Acres' },
  { name: 'Nagen Kalita', location: 'Kamrup, Assam', crops: 'Ginger & Assam Lemon / 5 Acres' },
];

// Deterministic PRNG (Mulberry32) so seeded reviews are reproducible and well-distributed
function createRng(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface ProductTemplate {
  targetCount: number;
  crops: string[];
  packs: string[];
  methods: string[];
  positives: string[];
  outcomes: string[];
  fourStarNotes: string[];
  threeStarNotes: string[];
  twoStarNotes: string[];
  closings: string[];
}

const PRODUCT_TEMPLATES: Record<string, ProductTemplate> = {
  'bio-npk-liquid-consortium': {
    targetCount: 118,
    crops: ['paddy', 'sugarcane', 'G9 banana', 'tomato', 'chilli', 'cotton', 'turmeric', 'maize', 'brinjal', 'groundnut'],
    packs: ['500 ml bottle', '1 L bottle', '5 L can'],
    methods: [
      'via drip fertigation at 1 L per acre',
      'as soil drench near the root zone',
      'as foliar spray at 4 ml per litre',
      'during seedling root dip and first tillering',
      'mixed along with regular irrigation water',
    ],
    positives: [
      'Saw dense white feeder roots within two weeks of application',
      'Leaf colour turned deep dark green and tillering improved noticeably',
      'Helped reduce our urea and DAP dosage by nearly 25% this season',
      'Mixes completely in tank water without choking drip emitters or inline filters',
      'Strong microbial vigour right from basal application to grand growth stage',
      'Soil texture stayed loose and moist compared to plots on chemical NPK alone',
      'Noticeable jump in stem thickness and uniform canopy growth across the field',
      'Consistent quality batch after batch and bottle seal was completely leak-proof',
    ],
    outcomes: [
      'Harvest weight and grain filling were visibly better than last season',
      'Plants recovered fast from transplant shock and handled dry spells well',
      'Neighbours in our village asked which bio-fertilizer we used after seeing the crop stand',
      'Flower retention and fruit setting picked up within 18 days',
      'Earthworm activity in the bund soil actually increased after two rounds',
      'Saved input money while getting higher grade produce at the mandi',
    ],
    fourStarNotes: [
      'Works best when soil has light moisture after application',
      'Delivery took one extra day to our taluk, otherwise product quality is top class',
      'Keep a 5-day gap from copper sprays as instructed and results come reliably',
      'Would love a 10 L bulk jerrycan option for bigger acreage farms',
    ],
    threeStarNotes: [
      'Shows gradual improvement over 3 weeks rather than overnight green-up, steady bio action',
      'Decent performance on sandy loam soil; needed a repeat dose at flowering stage',
      'Packaging was fine and bacterial smell confirms live culture, results were moderate in heavy rain',
    ],
    twoStarNotes: [
      'Courier carton arrived slightly dented though bottle did not leak; crop response took nearly a month',
      'Applied during peak summer heat without enough soil moisture so effect was mild initially',
    ],
    closings: [
      'Will definitely order again for the next rabi crop.',
      'Good value for money for organic and integrated farming.',
      'Recommended for fellow farmers looking to cut chemical costs.',
      'Satisfied with both packing and field outcome.',
      'Clean residue-free input that actually delivers on the field.',
      'Using AgriEra products for the second season now with steady results.',
    ],
  },

  'trichoderma-viride-bio-fungicide': {
    targetCount: 112,
    crops: ['turmeric', 'ginger', 'tomato', 'chilli', 'brinjal', 'papaya', 'banana', 'nursery pro-trays', 'pulses', 'cardamom'],
    packs: ['500 g pouch', '1 kg pack', '5 kg bucket'],
    methods: [
      'with 50 kg FYM enriched under shade for 7 days',
      'for seed dressing at 10 g per kg before sowing',
      'for drenching seedling pro-trays at 5 g per litre',
      'around the collar region at 6 g per litre',
      'with vermicompost around root basins',
    ],
    positives: [
      'Completely stopped damping-off mortality in our vegetable nursery trays',
      'Saved our turmeric rhizomes from rot during continuous monsoon rains',
      'Wilt incidence dropped sharply after two root-zone drenches',
      'Fine talc powder dissolves easily in water without leaving heavy sludge',
      'Strong colony growth when incubated with well-rotted cow dung manure',
      'Prevented collar rot in newly transplanted chilli and brinjal plots',
      'Zero scorching on tender seedlings even in peak humid weather',
      'Fresh manufacturing date and sealed moisture-proof packaging',
    ],
    outcomes: [
      'Root zone turned clean and white with healthy secondary branching',
      'Cut our chemical carbendazim spending drastically this season',
      'Nearly 98% seedling survival rate in the nursery after regular drenching',
      'Crops stayed upright right through flowering and harvest',
      'Preventive application before monsoon kept the whole 4-acre plot wilt-free',
      'Safe around farm workers and beneficial earthworms in the soil',
    ],
    fourStarNotes: [
      'Works best as a preventive drench rather than waiting for late-stage wilt',
      'Shade incubation with FYM for a week multiplies results; takes a little patience',
      'Good quality strain, outer box got slightly dusty in transit but inner bag was intact',
      'Helpful dosage guide on the pack for nursery and main field use',
    ],
    threeStarNotes: [
      'Controlled mild root rot well, though heavily infected plants still needed uprooting',
      'Decent bio-fungicide for preventive care; must keep soil moist for spores to establish',
      'Average packing speed, product efficacy is fair when applied early',
    ],
    twoStarNotes: [
      'Applied too late after Fusarium wilt had already spread; works mainly preventively',
      'Needs careful straining before passing through fine knapsack nozzles',
    ],
    closings: [
      'Must-have bio-fungicide before monsoon planting.',
      'Reordered the 5 kg bucket for the full orchard.',
      'Genuine spore count and dependable protection.',
      'Very happy with the nursery survival improvement.',
      'Reliable organic disease shield at a fair price.',
      'Every vegetable grower should keep a pack handy.',
    ],
  },

  'cold-pressed-neem-oil-10000-ppm': {
    targetCount: 124,
    crops: ['tomato', 'chilli', 'brinjal', 'cotton', 'okra', 'capsicum', 'pomegranate', 'citrus', 'cucurbits', 'rose'],
    packs: ['250 ml bottle', '500 ml bottle', '1 L bottle', '5 L can'],
    methods: [
      'at 4 ml per litre in the late afternoon',
      'at 3 ml per litre for preventive weekly sprays',
      'thoroughly on leaf undersides at 5 ml per litre',
      'in rotation with sticky traps across the plot',
      'in the early evening when bees were back in the hive',
    ],
    positives: [
      'Emulsifies immediately into a clean milky solution without adding soap or detergent',
      'High 10,000 PPM azadirachtin strength noticeably knocked back whiteflies and thrips',
      'Authentic cold-pressed neem aroma confirms pure oil rather than diluted solvent',
      'Zero leaf burn on tender chilli and capsicum shoots when sprayed in the evening',
      'Checked mealybug and aphid build-up within 48 hours of thorough underside spray',
      'Disrupted egg laying and slowed leaf-curl virus vector spread in tomato',
      'Honeybees and ladybird beetles remained active in the field the next morning',
      'Leak-proof induction seal and sturdy bottle kept everything clean in shipping',
    ],
    outcomes: [
      'New flush came out clean without curling or black sooty mould',
      'Cut down synthetic imidacloprid sprays by more than half this season',
      'Fruits stayed chemical-residue-free and fetched better rates from local buyers',
      'Two sprays 10 days apart kept sucking pests under control',
      'Worked cleanly in polyhouse capsicum without leaving oily stains on fruit',
      'Cost per tank is very economical at 3 to 4 ml per litre dilution',
    ],
    fourStarNotes: [
      'Must spray late afternoon or evening for full effect against whiteflies',
      'In heavy pest outbreaks, pair with sticky traps for faster knockdown',
      'Strong natural neem smell when opening the bottle, mixes smoothly in lukewarm or normal water',
      'Wish the 5 L can came with a small measuring cap included',
    ],
    threeStarNotes: [
      'Good as an insect growth regulator and repellent; does not kill instantly like harsh poison',
      'Worked well on aphids, needed a second spray after 7 days for stubborn thrips',
      'Satisfactory organic oil, slightly thicker in cold morning water until shaken well',
    ],
    twoStarNotes: [
      'Sprayed once at noon by mistake and saw reduced action; works only in evening shade',
      'Delivery took 5 days to reach our interior village post office',
    ],
    closings: [
      'Best genuine 10,000 PPM neem oil we have tried online.',
      'Already ordered another 1 L bottle for winter vegetables.',
      'Safe for family consumption crops and kitchen gardens too.',
      'No clogging in battery sprayer nozzles at all.',
      'Worth every rupee for clean pest management.',
      'Strongly recommend for IPM and organic farmers.',
    ],
  },

  'seaweed-ascophyllum-nodosum-extract': {
    targetCount: 109,
    crops: ['grapes', 'mango', 'banana', 'tomato', 'chilli', 'pomegranate', 'cotton', 'paddy', 'marigold', 'watermelon'],
    packs: ['500 ml bottle', '1 L bottle', '5 L can'],
    methods: [
      'at 2.5 ml per litre at pre-flowering stage',
      'via drip at 1 L per acre during fruit setting',
      'at 2 ml per litre 25 days after transplanting',
      'for heat stress recovery along with irrigation',
      'alongside our calcium-boron schedule at bud initiation',
    ],
    positives: [
      'Flower drop reduced dramatically within 10 days of the pre-flowering spray',
      'Thick dark liquid dissolves cleanly without residue in the spray tank',
      'Helped our tomato and chilli crop bounce back quickly after a severe heatwave',
      'Fruit gloss, size uniformity, and cluster retention improved visibly',
      'Triggered fresh lateral branches and lush dark chlorophyll in young plants',
      'Authentic cold-processed Ascophyllum extract — could tell from the rich marine scent',
      'Paddy panicle emergence was noticeably more uniform across treated acres',
      'Sealed cap and protective bubble wrap arrived in spotless condition',
    ],
    outcomes: [
      'Achieved better A-grade export/mandi fruit sizing and longer shelf life',
      'Bunch weight and finger shine in banana stood out at harvest time',
      'Plants stayed green and turgid even when irrigation was delayed by two days',
      'Root mass expanded rapidly after the first drip fertigation round',
      'Boosted uptake of regular NPK fertilizer with zero chemical stress',
      'Overall flowering count increased noticeably over the untreated control row',
    ],
    fourStarNotes: [
      'A bit pricey compared to local tonics, but real Ascophyllum results justify the cost',
      'Keep dosage strictly at 2 to 2.5 ml per litre for vegetables; works cleanly',
      'Works wonders at pre-flowering and pea-sized fruit stage',
      'Outer label got slightly smudged in transit, product inside is genuine',
    ],
    threeStarNotes: [
      'Decent flower booster, though soil moisture must be right to see full fruit sizing',
      'Good vegetative greenery after spray; fruit weight jump was moderate on dry land',
      'Does the job well as a stress tonic, wish delivery was quicker',
    ],
    twoStarNotes: [
      'Ordered 5 L can and courier took nearly a week; product quality itself is good',
      'Results are subtle if crop already suffers from severe nutrient deficiency',
    ],
    closings: [
      'Staple tonic in our flowering schedule now.',
      'Very happy with fruit shine and reduced flower shedding.',
      'Will repurchase before the next fruit-setting flush.',
      'Superior to cheap humic mixes sold in local shops.',
      'Great organic bio-stimulant for horticulture growers.',
      'Visibly healthier canopy and stronger stems.',
    ],
  },

  'grand-naine-g9-tissue-culture-banana': {
    targetCount: 115,
    crops: ['G9 banana plantation', 'commercial banana block', 'intercropped banana & turmeric', 'drip-irrigated banana'],
    packs: ['10 Plants Tray', '25 Plants Bundle', '50 Plants Bundle', '100 Plants Pack'],
    methods: [
      'into 60x60x60 cm pits with FYM and neem cake',
      'at 6x6 ft spacing under inline drip irrigation',
      'after light shade hardening for two days',
      'with Trichoderma root dip in raised beds',
      'across a 2-acre commercial block',
    ],
    positives: [
      'Every plantlet arrived upright with 4 to 5 crisp green leaves and intact coco-peat root ball',
      'Ventilated protective crate kept zero leaf breakage even after long-distance transport',
      'Uniform height across all 100 plants — field looks completely even at month 4',
      'Fibrous white roots took hold within a week with almost zero mortality',
      'True-to-type Grand Naine genetics with zero bunchy-top virus symptoms',
      'Sturdy pseudostem girth right from primary hardening stage',
      'All plants initiated shooting nearly in the same 10-day window',
      'Moisture retention in the coco-peat plugs was spot on at delivery',
    ],
    outcomes: [
      'First harvest bunches averaged 32 to 36 kg with 11 clean hands per bunch',
      'Golden ripening and cylindrical finger quality fetched top wholesale mandi price',
      'Zero gap-filling needed across 200 planted seedlings',
      'Synchronized maturity let us finish harvesting in two clean lots',
      'Medium dwarf height withstood seasonal gusty winds without lodging',
      'Ready for harvest right around 11 months under balanced drip fertigation',
    ],
    fourStarNotes: [
      'Two plants in the 100-pack had slightly bent outer leaves from transit, both recovered within a week',
      'Important to water lightly right after transplanting so plugs stay moist',
      'Good virus-free planting material; follow standard potash schedule for 35 kg bunches',
      'Would be great if a 250-plant farm crate option is added later',
    ],
    threeStarNotes: [
      'Plants are healthy and true-to-type, though delivery arrived a day later than scheduled',
      'Survival rate was 94% in summer heat; shade-net acclimatization for 3 days helped',
      'Good root quality, slightly smaller leaf size on 3-4 plants out of 50 initially',
    ],
    twoStarNotes: [
      'Summer heat in transit dried two plugs slightly; after soaking in water they survived',
      'Shipping charges add up for small 10-plant orders compared to 100-plant packs',
    ],
    closings: [
      'Best lab-hardened G9 banana plantlets we have bought online.',
      'Booking 300 more seedlings for the next planting window.',
      'Zero viral issues and uniform commercial growth.',
      'Trustworthy nursery quality from AgriEra.',
      'Highly satisfied with bunch weight and finger length.',
      'Saved us a trip to distant nurseries.',
    ],
  },

  'taiwan-red-lady-786-papaya-seedlings': {
    targetCount: 107,
    crops: ['papaya orchard', 'raised-bed papaya plot', 'drip-irrigated papaya', 'homestead fruit garden'],
    packs: ['10 Seedlings Tray', '25 Seedlings Pack', '50 Seedlings Commercial'],
    methods: [
      'onto 1.5 ft raised beds at 7x7 ft spacing',
      'in evening hours with basal neem cake and compost',
      'under drip irrigation with proper drainage channels',
      'along farm borders and main fruit blocks',
      'after 48-hour shade acclimatization',
    ],
    positives: [
      'Authentic Taiwan Red Lady 786 vigour — every single tree proved productive with zero unproductive males',
      'Sturdy 40-day pro-tray seedlings with strong stem thickness and healthy green leaves',
      'Started flowering low on the trunk at around 70 cm height as promised',
      'Protective packaging kept stems unbroken and coco-peat plugs moist on arrival',
      'Showed strong tolerance against ring spot virus compared to local seeds',
      'Fast establishment in raised beds with zero damping-off loss',
      'Uniform plant growth across all 50 commercial seedlings',
      'Fruits set heavily in tight clusters along the stem',
    ],
    outcomes: [
      'Deep reddish-orange flesh is remarkably sweet and aromatic (easily 13+ Brix)',
      'Average fruit weight came around 1.6 to 2.0 kg with thick transport-friendly skin',
      'First picking started right at 8.5 months after planting',
      'Retail fruit vendors booked our entire harvest because of firm shelf life',
      'Healthy trees easily carried 30+ fruits in the very first flush',
      'Strong commercial return per plant within the first year itself',
    ],
    fourStarNotes: [
      'Make sure you plant on raised beds during monsoon; papaya hates standing water',
      'One seedling out of 25 took a few extra days to perk up, rest grew vigorously',
      'Genuine Known-You hybrid stock; regular boron-zinc foliar spray keeps fruits smooth',
      'Dispatch was prompt and customer support guided us well on pit spacing',
    ],
    threeStarNotes: [
      'Good seedlings overall, though heavy unseasonal rain slowed growth in low-lying corners',
      '46 out of 50 survived in peak April heat, which is fair for summer transplanting',
      'Sweet red fruits; keep aphid control regular to protect against virus pressure',
    ],
    twoStarNotes: [
      'Box was handled roughly by courier causing soil crumble on 2 plugs; plants still took root',
      'Needs strict drainage management; waterlogging caused collar stress in two pits',
    ],
    closings: [
      'Genuine Red Lady 786 seedlings — will order again next season.',
      'Sweetness and colour are unmatched in our local market.',
      'Great establishment rate and early fruiting.',
      'Worth buying hardened seedlings instead of wasting time on nursery trays.',
      'Very pleased with the yield per tree.',
      'Reliable planting material for commercial growers.',
    ],
  },

  'smart-solar-agricultural-light-trap': {
    targetCount: 121,
    crops: ['paddy', 'cotton', 'tomato & brinjal', 'chilli', 'pigeon pea', 'okra', 'sugarcane', 'mango orchard'],
    packs: ['1 Trap Unit', 'Set of 2 Units', 'Farm Pack of 4 Units'],
    methods: [
      '1.5 ft above the crop canopy on a bamboo pole',
      'in the center of a 1.5-acre block with soapy water in the pan',
      'across paddy and vegetable plots at dusk',
      'at 1 trap per acre before flowering stage',
      'in sets of 2 across adjoining cotton fields',
    ],
    positives: [
      'UV LED turns on automatically right at dusk and runs reliably for ~4.5 hours every night',
      'Trapped hundreds of stem borer, bollworm, and fruit borer moths in the very first week',
      'Monocrystalline solar panel charges cleanly even on partly cloudy monsoon days',
      'Weatherproof ABS housing stood firm through heavy rain and gusty wind',
      'Zero electricity wiring needed in remote fields — complete set-and-forget unit',
      'Smart 4.5-hour timer protects beneficial daytime insects and preserves battery life',
      'Collection bowl with soapy water is super easy to empty and clean weekly',
      'Solid build quality and bright dual-spectrum UV wavelength',
    ],
    outcomes: [
      'Cut our chemical insecticide sprays by almost 40% this kharif season',
      'Dead-heart damage in paddy dropped sharply after installing two units',
      'Catching egg-laying adult moths early prevented caterpillar outbreaks completely',
      'Fruit borer infestation in tomato and brinjal went way down',
      'Battery held charge across two continuous rainy days without dimming',
      'Paid for itself within a single crop cycle through saved pesticide bills',
    ],
    fourStarNotes: [
      'Remember to clean the catch pan once a week and wipe dust off the solar panel',
      'Mounting pole is not included, easy to fix on any 6-ft bamboo or PVC pipe',
      'Covers roughly 1.5 acres cleanly; buy the 2-unit or 4-unit pack for larger plots',
      'Switch button was slightly stiff initially, worked smoothly after setup',
    ],
    threeStarNotes: [
      'Works nicely on open fields; dense orchard trees slightly block the light radius',
      'Good moth catch during peak moonless nights, lighter catch around full moon',
      'Useful IPM tool alongside pheromone traps; panel angle could use a tilt bracket',
    ],
    twoStarNotes: [
      'First rainy day after unboxing didn’t charge fully because panel sat in shade; sunny placement fixed it',
      'Delivery carton had minor corner wear though internal solar unit worked fine',
    ],
    closings: [
      'Smartest investment on our farm this year.',
      'Planning to add two more units for the upper plot.',
      'Real chemical saver and super simple to operate.',
      'Every paddy and vegetable farmer should install one.',
      'Durable weatherproof build that works night after night.',
      'Strongly recommended for eco-friendly pest suppression.',
    ],
  },

  'yellow-blue-sticky-pest-traps-pack': {
    targetCount: 106,
    crops: ['tomato', 'chilli', 'capsicum', 'polyhouse cucumber', 'brinjal', 'cotton', 'papaya', 'okra', 'marigold'],
    packs: ['Pack of 25 Traps', 'Pack of 50 Traps', 'Pack of 100 Traps'],
    methods: [
      '8 inches above the crop canopy on bamboo stakes',
      'across polyhouse rows at 20 traps per acre',
      'with yellow sheets for whiteflies and blue sheets for thrips',
      'right after transplanting for early pest monitoring',
      'onto trellis wires using the included twist ties',
    ],
    positives: [
      'Both yellow and blue sheets are covered in thousands of whiteflies, aphids, and thrips within days',
      'Non-drying polybutene glue stayed sticky even after heavy tropical showers',
      'Thick 200-micron virgin plastic sheets do not curl or tear in strong afternoon sun',
      'Pre-punched holes and included wire twist ties make field hanging quick',
      'Release paper peels off cleanly without leaving glue all over your fingers',
      'Blue sheets specifically pulled thrips out of our chilli flowers remarkably well',
      'Double-sided coating doubles the trapping surface area per sheet',
      'Zero toxicity — safe around edible vegetables right up to harvest day',
    ],
    outcomes: [
      'Gave early warning of whitefly arrival before leaf-curl virus could spread',
      'Reduced chemical spray frequency in our shade-net capsicum by half',
      'Sheets remained active for well over two months in open field sun',
      'Kept polyhouse fungus gnats and leaf miners under tight control',
      'Combined with neem oil, completely broke the sucking pest cycle',
      'Economical physical control at just a few rupees per trap',
    ],
    fourStarNotes: [
      'Wear thin gloves or peel slowly from the corner because the adhesive is seriously strong',
      'Raise trap height as plants grow so sheets stay just above the canopy',
      'Great combo ratio (15 yellow + 10 blue); would also buy an all-blue pack for chilli',
      'Dusty winds near main roads coat sheets faster, works 60-90 days in clean plots',
    ],
    threeStarNotes: [
      'Very good for monitoring and reducing mild pressure; heavy swarms still need neem spray',
      'Glue is super tacky; a couple of sheets stuck together slightly at the edge while peeling',
      'Lasted around 55 days in open dusty field before getting completely full',
    ],
    twoStarNotes: [
      'Hung them too low inside dense leaves initially so catch was low; moving above canopy fixed it',
      'Had to wipe hands with cooking oil after accidentally touching the glue face',
    ],
    closings: [
      'Simple, effective, and completely chemical-free.',
      'Reordered the 100-pack for our polyhouse beds.',
      'Best sticky glue quality — rain didn’t wash it off at all.',
      'Essential first line of defense in chilli and tomato.',
      'Great value pack with sturdy hanging ties.',
      'Works exactly as advertised.',
    ],
  },

  'shivam-f1-hybrid-tomato-seeds': {
    targetCount: 119,
    crops: ['open-field tomato', 'trellised summer tomato', 'kharif tomato plot', 'rabi commercial tomato'],
    packs: ['10 g pouch', '25 g pack', '50 g Commercial Pack'],
    methods: [
      'in sterilized coco-peat pro-trays with Trichoderma',
      'onto raised beds at 3.5x1.5 ft spacing',
      'with bamboo poles and twine staking at 30 days',
      'under drip fertigation with balanced potash',
      'across a half-acre summer planting',
    ],
    positives: [
      'Over 92% germination in pro-trays within 5 to 6 days — uniform vigorous seedlings',
      'Strong tolerance to Tomato Yellow Leaf Curl Virus (TYLCV) even when nearby plots struggled',
      'Firm, glossy deep-red square-round fruits weighing 95 to 110 grams uniformly',
      'Thick pericarp walls prevented fruit cracking during unseasonal rain showers',
      'Excellent heat set — kept forming clusters even when daytime temps crossed 38°C',
      'Dense healthy leaf canopy protected fruits well against sun scald',
      'Original moisture-sealed foil pouch with clear batch and germination tag',
      'Continuous picking flushes kept going strongly for over 3 months',
    ],
    outcomes: [
      'Harvested close to 38 tonnes per acre equivalent across our trellised block',
      'Traders loved the 12-14 day transport durability for distant mandi shipping',
      'Commanded ₹3-4 per kg premium over soft local varieties at the market yard',
      'Bacterial wilt incidence was negligible compared to older hybrids we grew',
      'Consistent 5 to 6 uniform fruits per cluster right up to top trusses',
      'Seed count in the 10 g pouch comfortably covered half an acre with spares',
    ],
    fourStarNotes: [
      'Needs proper bamboo staking because heavy fruit clusters bend branches quickly',
      'Follow weekly potassium-sulphate spray during picking for top fruit shine',
      'Great heat tolerance and firmness; germination was around 90% in summer trays',
      'Would appreciate a 100 g estate pack option for large FPO orders',
    ],
    threeStarNotes: [
      'Good firm fruits and decent disease resistance, though regular whitefly control is still needed',
      'Yield was solid at around 30 tonnes/acre pace; delayed fertigation affected later truss size slightly',
      'Germination was good, first picking took 72 days in cooler winter weather',
    ],
    twoStarNotes: [
      'Tried growing without staking on flat beds and lost some lower fruits to soil rot — staking is a must',
      'Courier delivery reached 2 days late before sowing date, seed quality was fine',
    ],
    closings: [
      'Switching our entire winter tomato acreage to Shivam F1.',
      'Mandi buyers specifically asked for the same lot again.',
      'Reliable germination and rock-solid transport shelf life.',
      'Best summer-hardy hybrid tomato seed we have planted.',
      'High return on seed cost.',
      'Very satisfied with cluster setting and disease tolerance.',
    ],
  },

  'heavy-duty-16l-battery-knapsack-sprayer': {
    targetCount: 114,
    crops: ['paddy', 'cotton', 'tomato & chilli', 'banana', 'mango orchard', 'turmeric', 'sugarcane', 'tea & spices'],
    packs: ['Standard 16L Sprayer', 'Sprayer + Dual Battery Kit'],
    methods: [
      'for foliar bio-NPK and neem sprays across 4 acres',
      'after overnight charging with the included smart auto-cut charger',
      'with the 4-hole cluster nozzle for broad vegetable beds',
      'with the telescopic lance for tall orchard canopies',
      'for daily herbicide and micronutrient spraying',
    ],
    positives: [
      '12V 12Ah battery comfortably delivers 26 to 28 full 16L tanks on a single overnight charge',
      'Consistent 100 PSI fine mist cuts spray time to one-third compared to manual hand pumping',
      '4 included nozzles (hollow cone, fan jet, dual, cluster) cover every crop stage right out of the box',
      'Padded contoured backrest and wide shoulder straps reduce back fatigue during long hours',
      'Heavy-duty HDPE tank and copper-winding diaphragm motor feel rugged and leak-free',
      'Telescopic stainless lance extends smoothly to reach upper fruit tree branches',
      'Variable pressure regulator knob lets you dial down pressure for tender nursery seedlings',
      'Top basket strainer catches sediment cleanly so nozzles never clog mid-spray',
    ],
    outcomes: [
      'Finished spraying 5 acres in half a day without shoulder ache or hand cramps',
      'Ultra-fine atomized droplets gave better leaf underside coverage with less spray wastage',
      'Auto pressure cut-off works smoothly when releasing the trigger handle',
      'Dual-battery kit keeps full-day commercial spraying running non-stop',
      'Saved hiring extra daily spray labour during peak pest season',
      'Smart charger LED clearly turns green at full charge and protects battery life',
    ],
    fourStarNotes: [
      'Slightly heavy when filled full to 16 L, though the cushioned straps balance weight well',
      'Always flush tank and pump with clean water after spraying wettable powders',
      'Brass-compatible threads make swapping spare nozzles effortless',
      'Remember to recharge once a month during off-season storage to keep battery healthy',
    ],
    threeStarNotes: [
      'Pump pressure is strong and battery backup is good; trigger lock clip took a little getting used to',
      'Does 24 tanks easily per charge; lance extension nut needs firm tightening so it doesn’t drip',
      'Good sprayer for the price, outer shipping box was slightly scuffed though tank had zero scratches',
    ],
    twoStarNotes: [
      'Forgot to tighten the brass nozzle washer out of the box and noticed slight misting at joint; adding rubber O-ring fixed it',
      'Charger cord could be a bit longer for shed plug points',
    ],
    closings: [
      'Huge relief from manual lever pumping — worth every rupee.',
      'Recommended the dual-battery kit to two neighbouring farms.',
      'Solid motor pressure and neat nozzle accessories.',
      'Built tough for real Indian field conditions.',
      'Very happy with battery backup and spray uniformity.',
      'Time saver during busy kharif spraying windows.',
    ],
  },
};

const DEFAULT_TEMPLATE: ProductTemplate = {
  targetCount: 112,
  crops: ['paddy', 'tomato', 'chilli', 'banana', 'cotton', 'vegetables', 'sugarcane', 'pulses'],
  packs: ['standard pack', 'farm value pack', 'commercial pack'],
  methods: [
    'at the label dosage on our main plot',
    'during active vegetative growth',
    'evenly across 3 acres',
    'on one acre first before scaling up',
  ],
  positives: [
    'Genuine quality product with clean, tamper-proof AgriEra packaging',
    'Clear usage instructions helped our farm workers apply the exact dose',
    'Visible improvement in crop vigour within two weeks of application',
    'Reliable consistency and fair pricing compared to local market rates',
    'Packed neatly and delivered in good condition without leakage',
  ],
  outcomes: [
    'Overall plant health and yield turnout improved noticeably this season',
    'Saved time and input cost compared to our previous routine',
    'Healthy crop stand right up to harvest stage',
    'Neighbours noticed the difference in foliage colour and strength',
  ],
  fourStarNotes: [
    'Delivery took an extra day to our village, product quality is very good',
    'Works best when applied at the recommended crop stage',
  ],
  threeStarNotes: [
    'Decent results overall; takes consistent follow-up for full benefit',
    'Fair quality and satisfactory packaging',
  ],
  twoStarNotes: [
    'Courier took longer than expected to reach our rural pin code',
  ],
  closings: [
    'Will order again for the next cropping season.',
    'Good value for Indian farmers.',
    'Satisfied with the field performance.',
  ],
};

function buildReviewComment(
  template: ProductTemplate,
  reviewer: IndianReviewer,
  rating: number,
  rng: () => number,
  variantIndex: number
): string {
  const crop = template.crops[(variantIndex + Math.floor(rng() * template.crops.length)) % template.crops.length];
  const pack = template.packs[(variantIndex + Math.floor(rng() * template.packs.length)) % template.packs.length];
  const method = template.methods[(variantIndex + Math.floor(rng() * template.methods.length)) % template.methods.length];
  const pos1 = template.positives[(variantIndex * 3 + Math.floor(rng() * template.positives.length)) % template.positives.length];
  const pos2 = template.positives[(variantIndex * 5 + 1 + Math.floor(rng() * template.positives.length)) % template.positives.length];
  const outcome = template.outcomes[(variantIndex * 2 + Math.floor(rng() * template.outcomes.length)) % template.outcomes.length];
  const closing = template.closings[(variantIndex + Math.floor(rng() * template.closings.length)) % template.closings.length];
  const state = reviewer.location.split(',').pop()?.trim() || 'India';
  const district = reviewer.location.split(',')[0]?.trim() || state;

  if (rating === 5) {
    const pattern = variantIndex % 6;
    if (pattern === 0) {
      return `Used the ${pack} on our ${crop} in ${district} (${method}). ${pos1}. ${outcome}. ${closing}`;
    }
    if (pattern === 1) {
      return `${pos1}. Used on ${crop} ${method} and ${outcome.toLowerCase()}. Ordered the ${pack} — ${closing}`;
    }
    if (pattern === 2) {
      return `Great result in ${state} conditions for ${crop}. ${pos1}, and ${pos2.toLowerCase()}. ${closing}`;
    }
    if (pattern === 3) {
      return `Ordered the ${pack} for our ${crop}. ${outcome}. ${pos1}. ${closing}`;
    }
    if (pattern === 4) {
      return `Tried this ${method} on ${crop} here in ${district}. ${pos2}. ${outcome}.`;
    }
    return `Very genuine quality in the ${pack}. ${pos1}. For ${crop} growers in ${state}, ${closing.toLowerCase()}`;
  }

  if (rating === 4) {
    const note = template.fourStarNotes[(variantIndex + Math.floor(rng() * template.fourStarNotes.length)) % template.fourStarNotes.length];
    const pattern = variantIndex % 4;
    if (pattern === 0) {
      return `Good experience with the ${pack} on ${crop} in ${district}. ${pos1}. Note: ${note.toLowerCase()}.`;
    }
    if (pattern === 1) {
      return `${outcome} on our ${crop}. ${note}. Still happy with the ${pack} quality overall.`;
    }
    if (pattern === 2) {
      return `Used ${method} for ${crop}. ${pos2}. ${note}. ${closing}`;
    }
    return `Solid 4-star product for ${crop} farmers in ${state}. ${pos1}. ${note}.`;
  }

  if (rating === 3) {
    const note = template.threeStarNotes[(variantIndex + Math.floor(rng() * template.threeStarNotes.length)) % template.threeStarNotes.length];
    const pattern = variantIndex % 2;
    if (pattern === 0) {
      return `Used the ${pack} on ${crop} in ${district}. ${note}. Packaging from AgriEra was intact.`;
    }
    return `Used ${method} on ${crop}. ${note}. ${closing}`;
  }

  const note2 = template.twoStarNotes[(variantIndex + Math.floor(rng() * template.twoStarNotes.length)) % template.twoStarNotes.length];
  return `Ordered ${pack} for ${crop} in ${state}. ${note2}. Hoping for smoother experience next time.`;
}

function pickRating(rng: () => number): number {
  const r = rng();
  if (r < 0.65) return 5;
  if (r < 0.90) return 4;
  if (r < 0.98) return 3;
  return 2;
}

function slugifyEmailPart(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

async function main() {
  console.log('🇮🇳 Starting Indian Farmer Product Reviews seed...');

  // 1. Ensure all unique Indian farmer accounts exist
  const reviewerRecords: Array<{ id: string; name: string; location: string; crops: string }> = [];

  for (let i = 0; i < INDIAN_REVIEWERS.length; i++) {
    const reviewer = INDIAN_REVIEWERS[i];
    const email = `${slugifyEmailPart(reviewer.name)}.${String(i + 1).padStart(3, '0')}@farmers.agriera.in`;

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        name: reviewer.name,
        location: reviewer.location,
        crops: reviewer.crops,
        status: 'Verified',
        emailVerified: true,
      },
      create: {
        email,
        name: reviewer.name,
        password: '',
        role: Role.CUSTOMER,
        phone: null,
        emailVerified: true,
        location: reviewer.location,
        crops: reviewer.crops,
        status: 'Verified',
        avatarUrl: null,
      },
      select: { id: true, name: true, location: true },
    });

    reviewerRecords.push({
      id: user.id,
      name: reviewer.name,
      location: reviewer.location,
      crops: reviewer.crops,
    });
  }

  console.log(`👥 Ready with ${reviewerRecords.length} verified Indian farmer reviewer profiles.`);

  // 2. Fetch all current products
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, title: true, slug: true },
  });

  if (products.length === 0) {
    console.log('⚠️ No products found in database. Seed products first before seeding reviews.');
    return;
  }

  const nowMs = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  let totalInserted = 0;

  for (const product of products) {
    const template = PRODUCT_TEMPLATES[product.slug] || DEFAULT_TEMPLATE;
    const rng = createRng(product.slug);

    const existingReviews = await prisma.review.findMany({
      where: { productId: product.id },
      select: { userId: true, comment: true },
    });

    const existingUserIds = new Set(existingReviews.map((r) => r.userId));
    const usedComments = new Set(existingReviews.map((r) => r.comment));

    const targetCount = Math.max(template.targetCount, 105);
    const needed = Math.max(0, targetCount - existingReviews.length);

    if (needed === 0) {
      const agg = await prisma.review.aggregate({
        where: { productId: product.id },
        _avg: { rating: true },
        _count: { rating: true },
      });
      await prisma.product.update({
        where: { id: product.id },
        data: {
          rating: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : 0,
          numReviews: agg._count.rating || 0,
        },
      });
      console.log(`  ✓ [${product.slug}] already has ${existingReviews.length} reviews (avg ${agg._avg.rating?.toFixed(1)}★).`);
      continue;
    }

    const availableReviewers = shuffle(
      reviewerRecords.filter((r) => !existingUserIds.has(r.id)),
      rng
    );

    if (availableReviewers.length < needed) {
      throw new Error(
        `Not enough unique Indian reviewers (${availableReviewers.length}) to reach ${targetCount} reviews on '${product.slug}'.`
      );
    }

    const toCreate: Array<{
      userId: string;
      productId: string;
      rating: number;
      comment: string;
      createdAt: Date;
      updatedAt: Date;
    }> = [];

    for (let idx = 0; idx < needed; idx++) {
      const reviewer = availableReviewers[idx];
      const rating = pickRating(rng);

      let comment = '';
      for (let attempt = 0; attempt < 25; attempt++) {
        const candidate = buildReviewComment(template, reviewer, rating, rng, idx + attempt * 7);
        if (!usedComments.has(candidate)) {
          comment = candidate;
          usedComments.add(candidate);
          break;
        }
      }
      if (!comment) {
        comment = `${buildReviewComment(template, reviewer, rating, rng, idx)} (${reviewer.location.split(',')[0].trim()} farmer review)`;
        usedComments.add(comment);
      }

      // Spread review timestamps naturally across the past 1 to 150 days (never in the future)
      const daysAgo = 1 + Math.floor(rng() * 149);
      const minutesOffset = Math.floor(rng() * 1440);
      const createdAt = new Date(nowMs - daysAgo * oneDayMs - minutesOffset * 60 * 1000);

      toCreate.push({
        userId: reviewer.id,
        productId: product.id,
        rating,
        comment,
        createdAt,
        updatedAt: createdAt,
      });
    }

    await prisma.review.createMany({
      data: toCreate,
      skipDuplicates: true,
    });
    totalInserted += toCreate.length;

    const aggregations = await prisma.review.aggregate({
      where: { productId: product.id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const avgRating = aggregations._avg.rating ? Number(aggregations._avg.rating.toFixed(1)) : 0;
    const totalReviews = aggregations._count.rating || 0;

    await prisma.product.update({
      where: { id: product.id },
      data: {
        rating: avgRating,
        numReviews: totalReviews,
      },
    });

    console.log(
      `  ⭐ [${product.slug}] -> Added ${toCreate.length} reviews | Total: ${totalReviews} | Avg Rating: ${avgRating}★`
    );
  }

  const grandTotalReviews = await prisma.review.count();
  console.log(`\n🎉 Completed! Inserted ${totalInserted} new Indian reviews. Total reviews in DB: ${grandTotalReviews}.`);
}

main()
  .catch((error) => {
    console.error('❌ Review seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
