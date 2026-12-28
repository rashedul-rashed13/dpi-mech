(function () {
  const CURRENT_YEAR = new Date().getFullYear();

  const CLOUDINARY_CLOUD_NAME = "ju4q30kb";
  const CLOUDINARY_UPLOAD_PRESET = "alumni_preset";
  const SUPABASE_URL = "https://cszefgpvuwkcbxgirwgc.supabase.co";
  const SUPABASE_KEY = "sb_publishable_qN9-0iHThton1Tc-wohN8A_c3vLubYA";
  const SUPABASE_TABLE = "alumni_registrations";
  const REGISTERED_STORAGE_KEY = "dpi_alumni_registered_v1";

  const ALL_CITY_CORPS = {
    "Dhaka North City Corporation": [
      "Adabor", "Badda", "Banani", "Bhashantek", "Bhatara", "Cantonment",
      "Dakshinkhan", "Darus Salam", "Gulshan", "Hatirjheel", "Kafrul",
      "Khilkhet", "Mirpur", "Mohammadpur", "Pallabi", "Rampura", "Rupnagar",
      "Shah Ali", "Sher-e-Bangla Nagar", "Tejgaon", "Tejgaon Industrial Area",
      "Turag", "Uttara East", "Uttara West", "Uttarkhan"
    ],
    "Dhaka South City Corporation": [
      "Bangshal", "Chawkbazar", "Demra", "Dhanmondi", "Gendaria", "Hazaribagh",
      "Jatrabari", "Kadamtali", "Kalabagan", "Kamrangirchar", "Khilgaon",
      "Kotwali", "Lalbagh", "Motijheel", "Mugda", "New Market", "Paltan",
      "Ramna", "Sabujbagh", "Shahbagh", "Shahjahanpur", "Shyampur", "Sutrapur", "Wari"
    ],
    "Chattogram City Corporation": [
      "Akbar Shah", "Bakalia", "Bandar", "Bayezid Bostami", "Chandgaon",
      "Chawkbazar", "Double Mooring", "EPZ", "Halishahar", "Karnaphuli",
      "Khulshi", "Kotwali", "Pahartali", "Panchlaish", "Patenga", "Sadarghat"
    ],
    "Rajshahi City Corporation": [
      "Boalia", "Chandrima", "Damkura", "Kashiadanga", "Katakhali",
      "Mahishbathan", "Motihar", "Rajpara", "Shah Makhdum", "Sopura"
    ],
    "Khulna City Corporation": [
      "Aranghata", "Daulatpur", "Harintana", "Khalishpur", "Khan Jahan Ali",
      "Khulna Sadar", "Labanchora", "Sonadanga"
    ],
    "Sylhet City Corporation": [
      "Airport", "Jalalabad", "Kotwali", "Moglabazar", "Shah Paran", "South Surma"
    ],
    "Barishal City Corporation": [
      "Airport", "Bandar", "Kawnia", "Kotwali"
    ],
    "Rangpur City Corporation": [
      "Haragachh", "Hazirhat", "Kotwali", "Mahiganj", "Parshuram", "Tajhat"
    ],
    "Narayanganj City Corporation": [
      "Bandar", "Fatullah", "Narayanganj Sadar", "Siddhirganj"
    ],
    "Cumilla City Corporation": [
      "Cumilla Kotwali", "Cumilla Sadar South"
    ],
    "Gazipur City Corporation": [
      "Basan", "Gachha", "Gazipur Sadar", "Kashimpur", "Konabari",
      "Pubail", "Tongi East", "Tongi West"
    ],
    "Mymensingh City Corporation": [
      "Kotwali", "Mymensingh Sadar"
    ],
    "Bogura City Corporation": [
      "Bogura Sadar", "Shahjahanpur", "Shibganj"
    ]
  };

  const CITY_CORP_WARD_MAX = Object.fromEntries(
    Object.keys(ALL_CITY_CORPS).map((k) => [k, 99])
  );

  const BD_DIVISIONS_DISTRICTS = {
    Dhaka: ["Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur", "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari", "Shariatpur", "Tangail"],
    Chattogram: ["Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali", "Rangamati"],
    Rajshahi: ["Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna", "Rajshahi", "Sirajganj"],
    Khulna: ["Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira"],
    Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
    Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokathi", "Patuakhali", "Pirojpur"],
    Rangpur: ["Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Rangpur", "Thakurgaon"],
    Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"]
  };

  const BD_UPAZILAS = {
    Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
    Faridpur: ["Alfadanga", "Bhanga", "Boalmari", "Charbhadrasan", "Faridpur Sadar", "Madhukhali", "Nagarkanda", "Sadarpur", "Saltha"],
    Gazipur: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
    Gopalganj: ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"],
    Kishoreganj: ["Austagram", "Bajitpur", "Bhairab", "Hossainpur", "Itna", "Karimganj", "Katiadi", "Kishoreganj Sadar", "Kuliarchar", "Mithamain", "Nikli", "Pakundia", "Tarail"],
    Madaripur: ["Dasar", "Kalkini", "Madaripur Sadar", "Rajoir", "Shibchar"],
    Manikganj: ["Daulatpur", "Ghior", "Harirampur", "Manikganj Sadar", "Saturia", "Shibalaya", "Singair"],
    Munshiganj: ["Gazaria", "Lohajang", "Munshiganj Sadar", "Sirajdikhan", "Sreenagar", "Tongibari"],
    Narayanganj: ["Araihazar", "Bandar", "Narayanganj Sadar", "Rupganj", "Sonargaon"],
    Narsingdi: ["Belabo", "Manohardi", "Narsingdi Sadar", "Palash", "Raipura", "Shibpur"],
    Rajbari: ["Baliakandi", "Goalanda", "Kalukhali", "Pangsha", "Rajbari Sadar"],
    Shariatpur: ["Bhedarganj", "Damudya", "Gosairhat", "Naria", "Shariatpur Sadar", "Zajira"],
    Tangail: ["Basail", "Bhuapur", "Delduar", "Dhanbari", "Ghatail", "Gopalpur", "Kalihati", "Madhupur", "Mirzapur", "Nagarpur", "Sakhipur", "Tangail Sadar"],
    Bandarban: ["Ali Kadam", "Bandarban Sadar", "Lama", "Naikhongchhari", "Rowangchhari", "Ruma", "Thanchi"],
    Brahmanbaria: ["Akhaura", "Ashuganj", "Bancharampur", "Bijoynagar", "Brahmanbaria Sadar", "Kasba", "Nabinagar", "Nasirnagar", "Sarail"],
    Chandpur: ["Chandpur Sadar", "Faridganj", "Haimchar", "Hajiganj", "Kachua", "Matlab Dakshin", "Matlab Uttar", "Shahrasti"],
    Chattogram: ["Anwara", "Banshkhali", "Boalkhali", "Chandanaish", "Fatikchhari", "Hathazari", "Karnaphuli", "Lohagara", "Mirsharai", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda"],
    Cumilla: ["Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Cumilla Adarsha Sadar", "Cumilla Sadar Dakshin", "Daudkandi", "Debidwar", "Homna", "Laksam", "Lalmai", "Meghna", "Monohorgonj", "Muradnagar", "Nangalkot", "Titas"],
    "Cox's Bazar": ["Chakaria", "Cox's Bazar Sadar", "Eidgaon", "Kutubdia", "Maheshkhali", "Pekua", "Ramu", "Teknaf", "Ukhia"],
    Feni: ["Chhagalnaiya", "Daganbhuiyan", "Feni Sadar", "Fulgazi", "Parshuram", "Sonagazi"],
    Khagrachhari: ["Dighinala", "Khagrachhari Sadar", "Lakshmichhari", "Mahalchhari", "Manikchhari", "Matiranga", "Panchhari", "Ramgarh"],
    Lakshmipur: ["Kamalnagar", "Lakshmipur Sadar", "Raipur", "Ramganj", "Ramgati"],
    Noakhali: ["Begumganj", "Chatkhil", "Companiganj", "Hatiya", "Kabirhat", "Noakhali Sadar", "Senbagh", "Sonaimuri", "Subarnachar"],
    Rangamati: ["Bagaichhari", "Barkal", "Belaichhari", "Juraichhari", "Kaptai", "Kawkhali", "Langadu", "Naniarchar", "Rajasthali", "Rangamati Sadar"],
    Bogura: ["Adamdighi", "Bogura Sadar", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Santahar", "Sariakandi", "Shajahanpur", "Sherpur", "Shibganj", "Sonatala"],
    Chapainawabganj: ["Bholahat", "Chapainawabganj Sadar", "Gomastapur", "Nachole", "Shibganj"],
    Joypurhat: ["Akkelpur", "Joypurhat Sadar", "Kalai", "Khetlal", "Panchbibi"],
    Naogaon: ["Atrai", "Badalgachhi", "Dhamoirhat", "Mahadebpur", "Manda", "Naogaon Sadar", "Niamatpur", "Patnitala", "Porsha", "Raninagar", "Sapahar"],
    Natore: ["Bagatipara", "Baraigram", "Gurudaspur", "Lalpur", "Naldanga", "Natore Sadar", "Singra"],
    Pabna: ["Atgharia", "Bera", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Pabna Sadar", "Santhia", "Sujanagar"],
    Rajshahi: ["Bagha", "Bagmara", "Charghat", "Durgapur", "Godagari", "Mohanpur", "Paba", "Puthia", "Tanore"],
    Sirajganj: ["Belkuchi", "Chauhali", "Kamarkhanda", "Kazipur", "Raiganj", "Shahjadpur", "Sirajganj Sadar", "Tarash", "Ullahpara"],
    Bagerhat: ["Bagerhat Sadar", "Chitalmari", "Fakirhat", "Kachua", "Mollahat", "Mongla", "Morrelganj", "Rampal", "Sharankhola"],
    Chuadanga: ["Alamdanga", "Chuadanga Sadar", "Damurhuda", "Jibannagar"],
    Jashore: ["Abhaynagar", "Bagherpara", "Chaugachha", "Jashore Sadar", "Jhikargachha", "Keshabpur", "Manirampur", "Sharsha"],
    Jhenaidah: ["Harinakundu", "Jhenaidah Sadar", "Kaliganj", "Kotchandpur", "Maheshpur", "Shailkupa"],
    Khulna: ["Batiaghata", "Dacope", "Dumuria", "Koyra", "Paikgachha", "Phultala", "Rupsha", "Terokhada"],
    Kushtia: ["Bheramara", "Daulatpur", "Khoksa", "Kumarkhali", "Kushtia Sadar", "Mirpur"],
    Magura: ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"],
    Meherpur: ["Gangni", "Meherpur Sadar", "Mujibnagar"],
    Narail: ["Kalia", "Lohagara", "Narail Sadar"],
    Satkhira: ["Assasuni", "Debhata", "Kalaroa", "Kaliganj", "Satkhira Sadar", "Shyamnagar", "Tala"],
    Habiganj: ["Ajmiriganj", "Bahubal", "Baniachong", "Chunarughat", "Habiganj Sadar", "Lakhai", "Madhabpur", "Nabiganj", "Shaistaganj"],
    Moulvibazar: ["Barlekha", "Juri", "Kamalganj", "Kulaura", "Moulvibazar Sadar", "Rajnagar", "Sreemangal"],
    Sunamganj: ["Bishwamvarpur", "Chhatak", "Derai", "Dharamapasha", "Dowarabazar", "Jagannathpur", "Jamalganj", "Madhyanagar", "Shalla", "Sunamganj Sadar", "Tahirpur"],
    Sylhet: ["Balaganj", "Beanibazar", "Bishwanath", "Companiganj", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat", "Osmani Nagar", "Sylhet Sadar", "Zakiganj"],
    Barguna: ["Amtali", "Bamna", "Barguna Sadar", "Betagi", "Patharghata", "Taltali"],
    Barishal: ["Agailjhara", "Babuganj", "Bakerganj", "Banaripara", "Barishal Sadar", "Gaurnadi", "Hizla", "Mehendiganj", "Muladi", "Wazirpur"],
    Bhola: ["Bhola Sadar", "Burhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"],
    Jhalokathi: ["Jhalokathi Sadar", "Kathalia", "Nalchity", "Rajapur"],
    Patuakhali: ["Bauphal", "Dashmina", "Dumki", "Galachipa", "Kalapara", "Mirzaganj", "Patuakhali Sadar", "Rangabali"],
    Pirojpur: ["Bhandaria", "Indurkani", "Kawkhali", "Mathbaria", "Nazirpur", "Nesarabad (Swarupkathi)", "Pirojpur Sadar"],
    Dinajpur: ["Birampur", "Birganj", "Biral", "Bochaganj", "Chirirbandar", "Dinajpur Sadar", "Fulbari", "Ghoraghat", "Hakimpur", "Kaharole", "Khansama", "Nawabganj", "Parbatipur"],
    Gaibandha: ["Fulchhari", "Gaibandha Sadar", "Gobindaganj", "Palashbari", "Sadullapur", "Saghata", "Sundarganj"],
    Kurigram: ["Bhurungamari", "Char Rajibpur", "Chilmari", "Fulbari", "Kurigram Sadar", "Nageshwari", "Rajarhat", "Raomari", "Ulipur"],
    Lalmonirhat: ["Aditmari", "Hatibandha", "Kaliganj", "Lalmonirhat Sadar", "Patgram"],
    Nilphamari: ["Dimla", "Domar", "Jaldhaka", "Kishoreganj", "Nilphamari Sadar", "Saidpur"],
    Panchagarh: ["Atwari", "Boda", "Debiganj", "Panchagarh Sadar", "Tetulia"],
    Rangpur: ["Badarganj", "Gangachara", "Kaunia", "Mithapukur", "Pirgachha", "Pirganj", "Rangpur Sadar", "Taraganj"],
    Thakurgaon: ["Baliadangi", "Haripur", "Pirganj", "Ranisankail", "Thakurgaon Sadar"],
    Jamalpur: ["Bakshiganj", "Dewanganj", "Islampur", "Jamalpur Sadar", "Madarganj", "Melandaha", "Sarishabari"],
    Mymensingh: ["Bhaluka", "Dhobaura", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Muktagachha", "Mymensingh Sadar", "Nandail", "Phulpur", "Tara Khanda", "Trishal"],
    Netrokona: ["Atpara", "Barhatta", "Durgapur", "Kalmakanda", "Kendua", "Khaliajuri", "Madan", "Mohanganj", "Netrokona Sadar", "Purbadhala"],
    Sherpur: ["Jhenaigati", "Nakla", "Nalitabari", "Sherpur Sadar", "Sreebardi"]
  };

  const BD_UNIONS = {
    "Rajshahi|Bagmara": ["Abhayashwar", "Auliapara", "Basupara", "Bhawaniganj", "Jogipara", "Madhnagar"],
    "Rajshahi|Paba": ["Baragachhi", "Damkura", "Harian", "Naohata", "Parila"],
    "Dhaka|Savar": ["Aminbazar", "Ashulia", "Birulia", "Dhamsona", "Pathalia", "Shimulia"],
    "Chattogram|Hathazari": ["Burishchar", "Fatehpur", "Madarsha", "Mirzapur"],
    "Sylhet|Sylhet Sadar": ["Jalalabad", "Khadimnagar", "Moglabazar", "Tukerbazar"]
  };

  const BD_MUNICIPALITIES = {
    Dhaka: ["Dhamrai", "Dohar", "Savar"],
    Faridpur: ["Alfadanga", "Bhanga", "Boalmari", "Faridpur", "Madhukhali", "Nagarkanda"],
    Gazipur: ["Kaliakair", "Kaliganj", "Sreepur"],
    Gopalganj: ["Gopalganj", "Kotalipara", "Muksudpur", "Tungipara"],
    Kishoreganj: ["Bajitpur", "Bhairab", "Hossainpur", "Karimganj", "Katiadi", "Kishoreganj", "Kuliarchar", "Pakundia"],
    Madaripur: ["Kalkini", "Madaripur", "Rajoir", "Shibchar"],
    Manikganj: ["Manikganj", "Singair"],
    Munshiganj: ["Mirkadim", "Munshiganj"],
    Narayanganj: ["Araihazar", "Gopaldi", "Kanchan", "Sonargaon", "Tarabo"],
    Narsingdi: ["Ghorashal", "Madhabdi", "Monohardi", "Narsingdi", "Raipura", "Shibpur"],
    Rajbari: ["Goalanda", "Pangsha", "Rajbari"],
    Shariatpur: ["Bhedarganj", "Damudya", "Gosairhat", "Naria", "Shariatpur", "Zajira"],
    Tangail: ["Basail", "Bhuapur", "Dhanbari", "Elenga", "Ghatail", "Gopalpur", "Kalihati", "Madhupur", "Mirzapur", "Sakhipur", "Tangail"],
    Bandarban: ["Bandarban", "Lama"],
    Brahmanbaria: ["Akhaura", "Bancharampur", "Brahmanbaria", "Kasba", "Nabinagar"],
    Chandpur: ["Chandpur", "Chengachar", "Faridganj", "Hajiganj", "Kachua", "Matlab", "Narayanpur", "Shahrasti"],
    Chattogram: ["Banshkhali", "Baraiyarhat", "Boalkhali", "Chandanaish", "Dohazari", "Fatikchhari", "Hathazari", "Mirsharai", "Nazirhat", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda"],
    "Cox's Bazar": ["Chakaria", "Cox's Bazar", "Maheshkhali", "Teknaf"],
    Cumilla: ["Barura", "Burichang", "Chandina", "Chauddagram", "Daudkandi", "Debidwar", "Homna", "Laksham", "Nangalkot"],
    Feni: ["Chhagalnaiya", "Daganbhuiyan", "Feni", "Parshuram", "Sonagazi"],
    Khagrachhari: ["Khagrachhari", "Matiranga", "Ramgarh"],
    Lakshmipur: ["Kamalnagar", "Lakshmipur", "Raipur", "Ramganj", "Ramgati"],
    Noakhali: ["Basurhat", "Chatkhil", "Chowmuhani", "Hatiya", "Kabirhat", "Noakhali", "Senbagh", "Sonaimuri"],
    Rangamati: ["Baghaichhari", "Rangamati"],
    Bogura: ["Adamdighi", "Bogura", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Santahar", "Sariakandi", "Sherpur", "Shibganj", "Sonatala", "Talora"],
    Chapainawabganj: ["Chapainawabganj", "Nachole", "Rohanpur", "Shibganj"],
    Joypurhat: ["Akkelpur", "Joypurhat", "Kalai", "Khetlal", "Panchbibi"],
    Naogaon: ["Dhamoirhat", "Naogaon", "Nazipur"],
    Natore: ["Bagatipara", "Baraigram", "Bonpara", "Gopalpur", "Gurudaspur", "Naldanga", "Natore", "Singra"],
    Pabna: ["Atgharia", "Bera", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Pabna", "Santhia", "Sujanagar"],
    Rajshahi: ["Bagha", "Bhabaniganj", "Charghat", "Durgapur", "Godagari", "Kakanhat", "Katakhali", "Keshorehat", "Mundumala", "Naohata", "Puthia", "Taherpur", "Tanore"],
    Sirajganj: ["Belkuchi", "Kazipur", "Raiganj", "Shahjadpur", "Sirajganj", "Tarash", "Ullahpara"],
    Bagerhat: ["Bagerhat", "Mongla Port", "Morrelganj"],
    Chuadanga: ["Alamdanga", "Chuadanga", "Darshana", "Jibannagar"],
    Jashore: ["Bagharpara", "Benapole", "Chaugachha", "Jashore", "Jhikargachha", "Keshabpur", "Manirampur", "Noapara"],
    Jhenaidah: ["Harinakundu", "Jhenaidah", "Kaliganj", "Kotchandpur", "Maheshpur", "Shailkupa"],
    Khulna: ["Chalna", "Paikgachha"],
    Kushtia: ["Bheramara", "Khoksa", "Kumarkhali", "Kushtia", "Mirpur"],
    Magura: ["Magura"],
    Meherpur: ["Gangni", "Meherpur"],
    Narail: ["Kalia", "Lohagara", "Narail"],
    Satkhira: ["Kalaroa", "Satkhira", "Shyamnagar"],
    Habiganj: ["Ajmiriganj", "Chunarughat", "Habiganj", "Madhabpur", "Nabiganj", "Shaistaganj"],
    Moulvibazar: ["Barlekha", "Juri", "Kamalganj", "Kulaura", "Moulvibazar", "Rajnagar", "Sreemangal"],
    Sunamganj: ["Chhatak", "Derai", "Jagannathpur", "Sunamganj"],
    Sylhet: ["Beanibazar", "Bishwanath", "Golapganj", "Kanaighat", "Zakiganj"],
    Barguna: ["Amtali", "Barguna", "Betagi", "Patharghata"],
    Barishal: ["Bakerganj", "Banaripara", "Gaurnadi", "Mehendiganj", "Muladi", "Wazirpur"],
    Bhola: ["Bhola", "Borhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan"],
    Jhalokathi: ["Jhalokathi", "Nalchity"],
    Patuakhali: ["Bauphal", "Galachipa", "Kalapara", "Kuakata", "Patuakhali"],
    Pirojpur: ["Bhandaria", "Mathbaria", "Pirojpur", "Swarupkathi"],
    Dinajpur: ["Birampur", "Birganj", "Biral", "Bochaganj", "Dinajpur", "Fulbari", "Ghoraghat", "Hakimpur", "Parbatipur", "Setabganj"],
    Gaibandha: ["Gaibandha", "Gobindaganj", "Palashbari", "Sundarganj"],
    Kurigram: ["Kurigram", "Nageshwari", "Ulipur"],
    Lalmonirhat: ["Lalmonirhat", "Patgram"],
    Nilphamari: ["Domar", "Jaldhaka", "Nilphamari", "Saidpur"],
    Panchagarh: ["Boda", "Debiganj", "Panchagarh"],
    Rangpur: ["Badarganj", "Haragachh", "Pirganj"],
    Thakurgaon: ["Pirganj", "Ranisankail", "Thakurgaon"],
    Jamalpur: ["Bakshiganj", "Dewanganj", "Islampur", "Jamalpur", "Madarganj", "Melandaha", "Sarishabari", "Hazrabari"],
    Mymensingh: ["Bhaluka", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Muktagachha", "Nandail", "Phulpur", "Tara Khanda", "Trishal"],
    Netrokona: ["Durgapur", "Kendua", "Madan", "Mohanganj", "Netrokona"],
    Sherpur: ["Jhenaigati", "Nakla", "Nalitabari", "Sherpur", "Sreebardi"]
  };

  const DHAKA_POLY_DEPTS = [
    "71 - Power Technology",
    "72 - Refrigeration & Air-Conditioning (RAC) Technology",
    "62 - Automobile Technology"
  ];
  const ALLIED_EXTRA_DEPTS = [...DHAKA_POLY_DEPTS, "92 - Mechatronics Technology"];
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const addressState = { present: { mode: null }, permanent: { mode: null } };
  const searchableInstances = [];
  let latestEntries = [];
  let latestPhotoDataUrl = "";
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeIdentifier(val) {
    return String(val ?? "").trim().toLowerCase();
  }

  function getLocalRegisteredRecord() {
    try {
      const raw = localStorage.getItem(REGISTERED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveLocalRegisteredRecord(email, nid, roll, reg, name) {
    try {
      localStorage.setItem(
        REGISTERED_STORAGE_KEY,
        JSON.stringify({
          email: normalizeIdentifier(email),
          nid: normalizeIdentifier(nid),
          roll: normalizeIdentifier(roll),
          reg: normalizeIdentifier(reg),
          name: String(name || "").trim()
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  function openStatusModal({ name, heading, badge, info, closing, icon }) {
    const overlay = document.getElementById("statusModalOverlay");
    if (!overlay) return false;

    const nameEl = document.getElementById("statusApplicantName");
    const headingEl = document.getElementById("statusModalHeading");
    const badgeEl = document.getElementById("statusModalBadgeText");
    const infoEl = document.getElementById("statusModalInfo");
    const closingEl = document.getElementById("statusModalClosing");
    const iconEl = document.getElementById("statusModalIcon");

    if (nameEl) nameEl.textContent = String(name || "").trim() || "Applicant";
    if (headingEl) headingEl.textContent = heading;
    if (badgeEl) badgeEl.textContent = badge;
    if (infoEl) infoEl.innerHTML = info;
    if (closingEl) closingEl.textContent = closing;
    if (iconEl) iconEl.textContent = icon || "✓";

    overlay.hidden = false;
    overlay.style.display = "flex";
    return true;
  }

  function bindStatusModalEvents() {
    const overlay = document.getElementById("statusModalOverlay");
    const closeBtn = document.getElementById("closeStatusModal");
    const contactBtn = document.getElementById("statusContactBtn");
    const contactOptions = document.getElementById("statusContactOptions");
    if (!overlay) return;

    const closeModal = () => {
      overlay.style.display = "none";
      overlay.hidden = true;
      if (contactOptions) contactOptions.classList.remove("show");
    };

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    if (contactBtn) {
      contactBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (contactOptions) contactOptions.classList.toggle("show");
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function renderNoticeBanner(title, text, tone) {
    const formWorkspace = document.getElementById("formWorkspace");
    const submittedSummaryView = document.getElementById("submittedSummaryView");
    const registerAnotherBtn = document.getElementById("registerAnotherBtn");

    if (registerAnotherBtn) registerAnotherBtn.remove();
    if (formWorkspace) formWorkspace.hidden = true;
    if (submittedSummaryView) submittedSummaryView.hidden = false;

    const palette =
      tone === "success"
        ? { bg: "#ecfdf5", border: "#059669", text: "#065f46" }
        : { bg: "#fffbeb", border: "#f59e0b", text: "#92400e" };

    let noticeEl = document.getElementById("registrationNoticeBanner");
    if (!noticeEl && submittedSummaryView) {
      noticeEl = document.createElement("div");
      noticeEl.id = "registrationNoticeBanner";
      submittedSummaryView.prepend(noticeEl);
    }

    if (noticeEl) {
      noticeEl.style.cssText = [
        `background:${palette.bg}`,
        `border-left:4px solid ${palette.border}`,
        `color:${palette.text}`,
        "padding:14px 16px",
        "margin-bottom:16px",
        "border-radius:8px",
        "line-height:1.5"
      ].join(";");

      noticeEl.innerHTML = `
        <div style="font-weight:700;font-size:15px;margin-bottom:4px;">${escapeHtml(title)}</div>
        <div style="font-size:13.5px;">${escapeHtml(text)}</div>
      `;
    }
  }

  function showThankYouPart(applicantName) {
    renderNoticeBanner(
      "Thank You",
      "আপনার আবেদন ফর্মটি সফলভাবে জমা হয়েছে। ধন্যবাদ!",
      "success"
    );
    openStatusModal({
      name: applicantName,
      heading: "Your Application Has Been Received Successfully.",
      badge: "Awaiting Verification",
      info: "Please contact your <strong>Divisional Administration</strong> for verification and approval.",
      closing: "Thank You!",
      icon: "✓"
    });
  }

  function showAlreadyAppliedPart(applicantName) {
    renderNoticeBanner(
      "You are already applied",
      "আপনি ইতিমধ্যে রেজিস্ট্রেশন করেছেন। পুনরায় ফর্ম ওপেন হবে না।",
      "warning"
    );
    openStatusModal({
      name: applicantName,
      heading: "You Have Already Applied — Form Access Is Locked.",
      badge: "Already Registered",
      info: "Your registration is already on file. For updates or verification, please contact <strong>Divisional Administration</strong>.",
      closing: "Application on File",
      icon: "!"
    });
  }

  function showToast(message) {
    const toastBanner = document.getElementById("toastBanner");
    if (!toastBanner) return;
    toastBanner.textContent = message;
    toastBanner.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.hidden = true;
    }, 5000);
  }

  async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`,
      {
        method: "POST",
        body: formData
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Cloudinary upload failed (${res.status}): ${errText}`);
    }

    const data = await res.json();
    if (!data.secure_url) {
      throw new Error("Cloudinary did not return a secure_url");
    }
    return data.secure_url;
  }

  async function checkDuplicateInSupabase(email, nidBrc, roll, reg) {
    const cleanEmail = normalizeIdentifier(email);
    const cleanNid = normalizeIdentifier(nidBrc);
    const cleanRoll = normalizeIdentifier(roll);
    const cleanReg = normalizeIdentifier(reg);

    const filters = [];
    if (cleanEmail) {
      filters.push(`form_data->>Email.ilike.${encodeURIComponent(cleanEmail)}`);
    }
    if (cleanNid) {
      filters.push(`form_data->>NID/BRC Number.eq.${encodeURIComponent(cleanNid)}`);
    }

    if (filters.length > 0) {
      const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?select=id&or=(${filters.join(",")})&limit=1`;
      const res = await fetch(url, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0) return true;
      }
    }

    if (cleanRoll && cleanReg) {
      const rollRegUrl = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?select=form_data&limit=500`;
      const res = await fetch(rollRegUrl, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) {
          return rows.some((row) => {
            const fd = row && row.form_data ? row.form_data : {};
            const dRoll = normalizeIdentifier(fd["Diploma Roll"]);
            const dReg = normalizeIdentifier(fd["Diploma Reg"]);
            const aRoll = normalizeIdentifier(fd["Diploma Board Roll"]);
            const aReg = normalizeIdentifier(fd["Diploma Board Reg"]);
            return (
              (dRoll && dReg && dRoll === cleanRoll && dReg === cleanReg) ||
              (aRoll && aReg && aRoll === cleanRoll && aReg === cleanReg)
            );
          });
        }
      }
    }

    return false;
  }

  async function saveToSupabase(payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Supabase insert failed (${res.status}): ${errText}`);
    }

    return true;
  }

  function bindTopNavFallback() {
    const navLinks = [
      { id: "homeNavLink", label: "Home" },
      { id: "directoryNavLink", label: "Alumni Directory" }
    ];

    const isStandalonePreview =
      window.location.protocol === "blob:" ||
      window.location.protocol === "data:" ||
      window.location.protocol === "about:" ||
      (window.frameElement && window.location.origin === "null");

    navLinks.forEach(({ id, label }) => {
      const link = document.getElementById(id);
      if (!link) return;

      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        if (!href) return;

        if (isStandalonePreview) {
          event.preventDefault();
          showToast(`Preview mode: "${label}" targets ${href}. Host the repo to navigate.`);
          return;
        }

        if (window.location.protocol === "file:") {
          return;
        }

        event.preventDefault();
        fetch(href, { method: "HEAD", cache: "no-store" })
          .then((res) => {
            if (res.ok) {
              window.location.assign(href);
            } else {
              showToast(`${label} is unavailable (${href} returned ${res.status}).`);
            }
          })
          .catch(() => {
            showToast(`Unable to reach ${href} in this preview environment.`);
          });
      });
    });
  }

  function getPrefixKey(prefix) {
    return prefix === "permanent" ? "perm" : "present";
  }

  function buildWardOptions(maxWard) {
    let html = "";
    for (let i = 1; i <= maxWard; i += 1) {
      html += `<option value="Ward ${i}">Ward ${i}</option>`;
    }
    return html;
  }

  function populateSelectOptions(selectEl, items, placeholderText) {
    if (!selectEl) return;
    const list = Array.isArray(items) ? items : [];
    selectEl.innerHTML = `<option value="">${placeholderText || "Select..."}</option>`;
    list.forEach((item) => selectEl.add(new Option(item, item)));
    selectEl.value = "";
    if (selectEl._ssInstance) {
      selectEl._ssInstance.setDisabled(list.length === 0);
      selectEl._ssInstance.reset();
    } else {
      selectEl.disabled = list.length === 0;
    }
  }

  function createSearchableSelect(selectEl, customPlaceholder) {
    if (!selectEl) return null;
    if (selectEl._ssInstance) {
      selectEl._ssInstance.refresh();
      return selectEl._ssInstance;
    }
    const placeholder = customPlaceholder || selectEl.dataset.placeholder || "Select...";
    selectEl.style.display = "none";

    const wrapper = document.createElement("div");
    wrapper.className = "ss-wrapper";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "ss-trigger";
    trigger.disabled = Boolean(selectEl.disabled);
    trigger.innerHTML =
      `<span class="ss-value is-placeholder">${escapeHtml(placeholder)}</span>` +
      `<svg class="ss-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7.5L10 12.5L15 7.5"></path></svg>`;

    const panel = document.createElement("div");
    panel.className = "ss-panel";
    panel.innerHTML =
      `<div class="ss-search-wrap">` +
        `<div class="ss-hint" hidden>If not in the list, select <strong>Others</strong> to enter manually.</div>` +
        `<input type="text" class="ss-search-input" placeholder="Search..." />` +
      `</div>` +
      `<div class="ss-options"></div>`;

    wrapper.appendChild(trigger);
    wrapper.appendChild(panel);
    selectEl.parentNode.insertBefore(wrapper, selectEl.nextSibling);

    const valueEl = trigger.querySelector(".ss-value");
    const searchInput = panel.querySelector(".ss-search-input");
    const optionsContainer = panel.querySelector(".ss-options");
    const hintEl = panel.querySelector(".ss-hint");

    function getManualTarget() {
      if (selectEl._manualController) return selectEl._manualController;
      if (!selectEl.id) return null;
      const existingManual = document.getElementById(`${selectEl.id}Manual`);
      const fallbackPlaceholder = `Enter ${
        selectEl.dataset.placeholder
          ? selectEl.dataset.placeholder.replace(/^Select\s+/i, "")
          : "value"
      } manually`;
      bindManualEntryToggle(selectEl, existingManual || null, fallbackPlaceholder);
      return selectEl._manualController || null;
    }

    function syncManualControls() {
      const id = selectEl.id || "";
      const showHint = id === "universitySelect" || id.endsWith("Municipality");
      hintEl.hidden = !showHint;
    }

    function updateTriggerText() {
      const val = selectEl.value;
      const opt = selectEl.options[selectEl.selectedIndex];
      if (val && val !== "__OTHERS_MANUAL__" && opt) {
        valueEl.textContent = opt.text;
        valueEl.classList.remove("is-placeholder");
      } else {
        valueEl.textContent = placeholder;
        valueEl.classList.add("is-placeholder");
      }
      syncManualControls();
    }

    function renderOptions(q = "") {
      optionsContainer.innerHTML = "";
      const query = q.trim().toLowerCase();
      let matchedCount = 0;
      Array.from(selectEl.options).forEach((opt) => {
        if (!opt.value || opt.value === "__OTHERS_MANUAL__") return;
        if (query && !opt.text.toLowerCase().includes(query)) return;
        matchedCount += 1;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ss-option" + (opt.value === selectEl.value ? " is-selected" : "");
        btn.textContent = opt.text;
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const ctrl = selectEl._manualController;
          if (ctrl) ctrl.setManualMode(false, false);
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          updateTriggerText();
          wrapper.classList.remove("open");
        });
        optionsContainer.appendChild(btn);
      });
      if (matchedCount === 0) {
        const emptyEl = document.createElement("div");
        emptyEl.className = "ss-empty";
        emptyEl.textContent = "No match found";
        optionsContainer.appendChild(emptyEl);
      }

      if (selectEl.dataset.allowOthers === "true") {
        const othersBtn = document.createElement("button");
        othersBtn.type = "button";
        const isManualActive = Boolean(selectEl._manualController && selectEl._manualController.isActive());
        othersBtn.className =
          "ss-option ss-option-others" + (selectEl.value === "__OTHERS_MANUAL__" || isManualActive ? " is-selected" : "");
        othersBtn.textContent = "Others (Manual Entry)";
        othersBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          selectEl.value = "__OTHERS_MANUAL__";
          wrapper.classList.remove("open");
          const ctrl = getManualTarget();
          if (ctrl) ctrl.setManualMode(true, false);
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          updateTriggerText();
        });
        optionsContainer.appendChild(othersBtn);
      }
      syncManualControls();
    }

    panel.addEventListener("click", (e) => e.stopPropagation());

    function openPanel() {
      if (trigger.disabled) return;
      document.querySelectorAll(".ss-wrapper.open").forEach((w) => w.classList.remove("open"));
      wrapper.classList.add("open");
      searchInput.value = "";
      renderOptions("");
      setTimeout(() => searchInput.focus(), 0);
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrapper.classList.contains("open");
      if (willOpen) openPanel();
      else wrapper.classList.remove("open");
    });

    searchInput.addEventListener("input", () => renderOptions(searchInput.value));
    selectEl.addEventListener("change", () => {
      if (selectEl.value === "__OTHERS_MANUAL__") {
        const ctrl = getManualTarget();
        if (ctrl && !ctrl.isActive()) ctrl.setManualMode(true, false);
      }
      updateTriggerText();
    });

    const inst = {
      wrapper,
      trigger,
      setDisabled: (disabled) => {
        selectEl.disabled = Boolean(disabled);
        trigger.disabled = Boolean(disabled);
        if (disabled) wrapper.classList.remove("open");
      },
      setValue: (val) => {
        selectEl.value = val || "";
        updateTriggerText();
      },
      refresh: () => {
        updateTriggerText();
        renderOptions(searchInput.value);
      },
      reset: () => {
        selectEl.value = "";
        wrapper.hidden = false;
        wrapper.style.display = "";
        wrapper.classList.remove("open");
        if (selectEl._manualController) selectEl._manualController.setManualMode(false, false);
        updateTriggerText();
      }
    };
    selectEl._ssInstance = inst;
    searchableInstances.push(inst);
    updateTriggerText();
    return inst;
  }

  document.addEventListener("click", () => {
    document.querySelectorAll(".ss-wrapper.open").forEach((w) => w.classList.remove("open"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".ss-wrapper.open").forEach((w) => w.classList.remove("open"));
    }
  });

  function bindManualEntryToggle(selectEl, manualInputEl, placeholderText) {
    if (!selectEl) return null;
    if (selectEl._manualController) return selectEl._manualController;

    const ssWrapper = selectEl._ssInstance ? selectEl._ssInstance.wrapper : null;
    if (selectEl.dataset.allowOthers === undefined) selectEl.dataset.allowOthers = "true";

    let inputEl = manualInputEl;
    if (!inputEl) {
      inputEl = document.createElement("input");
      inputEl.type = "text";
      inputEl.id = selectEl.id ? `${selectEl.id}Manual` : "";
      inputEl.className = "nested-input";
      const anchor = ssWrapper || selectEl;
      anchor.parentNode.insertBefore(inputEl, anchor.nextSibling);
    }

    let rowEl = inputEl.closest(".manual-row");
    if (!rowEl) {
      rowEl = document.createElement("div");
      rowEl.className = "manual-row";
      inputEl.parentNode.insertBefore(rowEl, inputEl);
      rowEl.appendChild(inputEl);

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "manual-back-btn";
      backBtn.textContent = "← Back to List";
      backBtn.addEventListener("click", () => setManualMode(false, false));
      rowEl.appendChild(backBtn);
    }

    rowEl.hidden = true;
    inputEl.hidden = true;
    inputEl.disabled = true;
    inputEl.style.display = "none";

    let active = false;

    function setManualMode(isManual, preserveValue) {
      active = Boolean(isManual);
      rowEl.hidden = !active;
      inputEl.hidden = !active;
      inputEl.disabled = !active;
      inputEl.style.display = active ? "block" : "none";

      if (ssWrapper) {
        ssWrapper.hidden = active;
        ssWrapper.style.display = active ? "none" : "";
        ssWrapper.classList.remove("open");
      } else {
        selectEl.hidden = active;
        selectEl.style.display = active ? "none" : "";
      }

      if (active) {
        inputEl.placeholder = placeholderText || "Enter manually";
        if (!preserveValue) setTimeout(() => inputEl.focus(), 0);
      } else {
        if (selectEl.value === "__OTHERS_MANUAL__") {
          selectEl.value = "";
          if (selectEl._ssInstance) selectEl._ssInstance.reset();
        }
        if (!preserveValue) inputEl.value = "";
      }
    }

    selectEl.addEventListener("change", () => {
      if (selectEl.value === "__OTHERS_MANUAL__") setManualMode(true, false);
    });

    const controller = { inputEl, setManualMode, isActive: () => active };
    selectEl._manualController = controller;
    return controller;
  }

  function resetManualForSelect(selectId) {
    const sel = document.getElementById(selectId);
    if (sel && sel._manualController) sel._manualController.setManualMode(false, false);
  }

  function initForm() {
    bindStatusModalEvents();

    const dobDay = document.getElementById("dobDay");
    const dobMonth = document.getElementById("dobMonth");
    const dobYear = document.getElementById("dobYear");
    for (let d = 1; d <= 31; d += 1) dobDay.add(new Option(String(d), String(d)));
    MONTHS.forEach((m, i) => dobMonth.add(new Option(m, String(i + 1))));
    for (let y = CURRENT_YEAR - 14; y >= 1930; y -= 1) dobYear.add(new Option(String(y), String(y)));

    const diplomaSession = document.getElementById("diplomaSession");
    for (let y = CURRENT_YEAR; y >= 1954; y -= 1) {
      const label = `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
      diplomaSession.add(new Option(label, label));
    }
    diplomaSession.add(new Option("Other", "Other"));

    ["diplomaPassingYear", "alliedPassingYear", "makeupPassingYear"].forEach((id) => {
      const sel = document.getElementById(id);
      for (let y = CURRENT_YEAR + 1; y >= 1955; y -= 1) sel.add(new Option(String(y), String(y)));
    });

    const higherStudyPassingYear = document.getElementById("higherStudyPassingYear");
    for (let y = CURRENT_YEAR; y >= 1960; y -= 1) {
      higherStudyPassingYear.add(new Option(String(y), String(y)));
    }

    document.querySelectorAll("select.searchable-target").forEach((sel) => createSearchableSelect(sel));

    const emergencyRelationship = document.getElementById("emergencyRelationship");
    const emergencyRelationshipOtherWrap = document.getElementById("emergencyRelationshipOtherWrap");
    const emergencyRelationshipOther = document.getElementById("emergencyRelationshipOther");
    emergencyRelationship.addEventListener("change", () => {
      const isOther = emergencyRelationship.value === "Other";
      emergencyRelationshipOtherWrap.hidden = !isOther;
      if (!isOther) emergencyRelationshipOther.value = "";
    });

    const photoInput = document.getElementById("photoInput");
    const photoPreviewImg = document.getElementById("photoPreviewImg");
    const photoPlaceholder = document.getElementById("photoPlaceholder");
    const fileNameLabel = document.getElementById("fileNameLabel");
    const removePhotoBtn = document.getElementById("removePhotoBtn");

    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        photoPreviewImg.src = ev.target.result;
        photoPreviewImg.hidden = false;
        photoPlaceholder.hidden = true;
        fileNameLabel.textContent = file.name;
        removePhotoBtn.hidden = false;
      };
      reader.readAsDataURL(file);
    });

    removePhotoBtn.addEventListener("click", () => {
      photoInput.value = "";
      photoPreviewImg.src = "";
      photoPreviewImg.hidden = true;
      photoPlaceholder.hidden = false;
      fileNameLabel.textContent = "No file chosen";
      removePhotoBtn.hidden = true;
    });

    function renderAddressForm(prefix, mode) {
      const key = getPrefixKey(prefix);
      const box = document.getElementById(`${prefix}AddressDynamic`);
      addressState[prefix].mode = mode;
      box.hidden = false;

      if (mode === "city") {
        box.innerHTML = `
          <div class="city-stack">
            <div class="field">
              <label for="${key}CityCorp">City Corporation <span class="req">*</span></label>
              <select id="${key}CityCorp" class="searchable-target" data-placeholder="Select City Corporation" data-allow-others="true">
                <option value="">Select City Corporation</option>
                ${Object.keys(ALL_CITY_CORPS).map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
              </select>
              <input type="text" id="${key}CityCorpManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
            <div class="field">
              <label for="${key}CityCorpThana">Thana <span class="req">*</span></label>
              <select id="${key}CityCorpThana" class="searchable-target" data-placeholder="Select Thana" data-allow-others="true" disabled>
                <option value="">Select Thana</option>
              </select>
              <input type="text" id="${key}CityCorpThanaManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
            <div class="field">
              <label for="${key}Ward">Ward <span class="req">*</span></label>
              <select id="${key}Ward" class="searchable-target" data-placeholder="Select Ward" data-allow-others="true">
                <option value="">Select Ward</option>
                ${buildWardOptions(99)}
              </select>
              <input type="text" id="${key}WardManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
            <div class="field">
              <label for="${key}PostOffice">Post Office <span class="req">*</span></label>
              <input type="text" id="${key}PostOffice" placeholder="Enter post office" />
            </div>
            <div class="field">
              <label for="${key}PostCode">Post Code <span class="req">*</span></label>
              <input type="text" id="${key}PostCode" placeholder="Enter post code" />
            </div>
            <div class="field">
              <label for="${key}Details">Address (House, Road, Block) <span class="req">*</span></label>
              <input type="text" id="${key}Details" placeholder="House, Road, Block" />
            </div>
          </div>
        `;
        const citySel = document.getElementById(`${key}CityCorp`);
        const thanaSel = document.getElementById(`${key}CityCorpThana`);
        const wardSel = document.getElementById(`${key}Ward`);

        createSearchableSelect(citySel);
        createSearchableSelect(thanaSel);
        createSearchableSelect(wardSel);
        bindManualEntryToggle(citySel, document.getElementById(`${key}CityCorpManual`), "Enter City Corporation manually");
        bindManualEntryToggle(thanaSel, document.getElementById(`${key}CityCorpThanaManual`), "Enter Thana manually");
        bindManualEntryToggle(wardSel, document.getElementById(`${key}WardManual`), "Enter Ward manually");

        citySel.addEventListener("change", () => {
          resetManualForSelect(`${key}CityCorpThana`);
          resetManualForSelect(`${key}Ward`);
          const selectedCity = citySel.value;
          if (selectedCity === "__OTHERS_MANUAL__") {
            populateSelectOptions(thanaSel, [], "Select Thana");
            thanaSel._ssInstance.setDisabled(false);
            populateSelectOptions(wardSel, Array.from({ length: 99 }, (_, i) => `Ward ${i + 1}`), "Select Ward");
            return;
          }
          populateSelectOptions(thanaSel, ALL_CITY_CORPS[selectedCity] || [], "Select Thana");
          const maxWard = CITY_CORP_WARD_MAX[selectedCity] || 99;
          populateSelectOptions(wardSel, Array.from({ length: maxWard }, (_, i) => `Ward ${i + 1}`), "Select Ward");
        });
      } else if (mode === "upazila") {
        box.innerHTML = `
          <div class="grid-2">
            <div class="field">
              <label for="${key}Division">Division <span class="req">*</span></label>
              <select id="${key}Division" class="searchable-target" data-placeholder="Select Division" data-allow-others="false">
                <option value="">Select Division</option>
                ${Object.keys(BD_DIVISIONS_DISTRICTS).map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="${key}District">District <span class="req">*</span></label>
              <select id="${key}District" class="searchable-target" data-placeholder="Select District" data-allow-others="false" disabled>
                <option value="">Select District</option>
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="${key}Upazila">Upazila <span class="req">*</span></label>
              <select id="${key}Upazila" class="searchable-target" data-placeholder="Select Upazila" data-allow-others="true" disabled>
                <option value="">Select Upazila</option>
              </select>
              <input type="text" id="${key}UpazilaManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
            <div class="field">
              <label for="${key}Union">Union <span class="req">*</span></label>
              <select id="${key}Union" class="searchable-target" data-placeholder="Select Union" data-allow-others="true">
                <option value="">Select Union</option>
              </select>
              <input type="text" id="${key}UnionManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="${key}Ward">Ward <span class="req">*</span></label>
              <select id="${key}Ward" class="searchable-target" data-placeholder="Select Ward" data-allow-others="true">
                <option value="">Select Ward</option>
                ${buildWardOptions(9)}
              </select>
              <input type="text" id="${key}WardManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
            <div class="field">
              <label for="${key}PostOffice">Post Office <span class="req">*</span></label>
              <input type="text" id="${key}PostOffice" placeholder="Enter post office" />
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="${key}PostCode">Post Code <span class="req">*</span></label>
              <input type="text" id="${key}PostCode" placeholder="Enter post code" />
            </div>
            <div class="field">
              <label for="${key}Details">Address (Village, Area, House No) <span class="req">*</span></label>
              <input type="text" id="${key}Details" placeholder="Village, Area, House No" />
            </div>
          </div>
        `;
        const divSel = document.getElementById(`${key}Division`);
        const distSel = document.getElementById(`${key}District`);
        const upaSel = document.getElementById(`${key}Upazila`);
        const unionSel = document.getElementById(`${key}Union`);
        const wardSel = document.getElementById(`${key}Ward`);
        createSearchableSelect(divSel); createSearchableSelect(distSel); createSearchableSelect(upaSel); createSearchableSelect(unionSel); createSearchableSelect(wardSel);
        bindManualEntryToggle(upaSel, document.getElementById(`${key}UpazilaManual`), "Enter Upazila manually");
        bindManualEntryToggle(unionSel, document.getElementById(`${key}UnionManual`), "Enter Union manually");
        bindManualEntryToggle(wardSel, document.getElementById(`${key}WardManual`), "Enter Ward manually");

        divSel.addEventListener("change", () => {
          populateSelectOptions(distSel, BD_DIVISIONS_DISTRICTS[divSel.value] || [], "Select District");
          populateSelectOptions(upaSel, [], "Select Upazila");
          populateSelectOptions(unionSel, [], "Select Union");
        });
        distSel.addEventListener("change", () => {
          populateSelectOptions(upaSel, BD_UPAZILAS[distSel.value] || [], "Select Upazila");
          populateSelectOptions(unionSel, [], "Select Union");
        });
        upaSel.addEventListener("change", () => {
          const unions = BD_UNIONS[`${distSel.value}|${upaSel.value}`] || [];
          populateSelectOptions(unionSel, unions, "Select Union");
          if (unions.length === 0 && unionSel._ssInstance) unionSel._ssInstance.setDisabled(false);
        });
      } else {
        box.innerHTML = `
          <div class="grid-2">
            <div class="field">
              <label for="${key}MuniDivision">Division <span class="req">*</span></label>
              <select id="${key}MuniDivision" class="searchable-target" data-placeholder="Select Division" data-allow-others="false">
                <option value="">Select Division</option>
                ${Object.keys(BD_DIVISIONS_DISTRICTS).map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="${key}MuniDistrict">District <span class="req">*</span></label>
              <select id="${key}MuniDistrict" class="searchable-target" data-placeholder="Select District" data-allow-others="false" disabled>
                <option value="">Select District</option>
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="${key}Municipality">Municipality <span class="req">*</span></label>
              <select id="${key}Municipality" class="searchable-target" data-placeholder="Select Municipality" data-allow-others="true" disabled>
                <option value="">Select Municipality</option>
              </select>
              <input type="text" id="${key}MunicipalityManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
            <div class="field">
              <label for="${key}Ward">Ward <span class="req">*</span></label>
              <select id="${key}Ward" class="searchable-target" data-placeholder="Select Ward" data-allow-others="true">
                <option value="">Select Ward</option>
                ${buildWardOptions(21)}
              </select>
              <input type="text" id="${key}WardManual" class="nested-input" hidden disabled style="display:none;" />
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="${key}PostOffice">Post Office <span class="req">*</span></label>
              <input type="text" id="${key}PostOffice" placeholder="Enter post office" />
            </div>
            <div class="field">
              <label for="${key}PostCode">Post Code <span class="req">*</span></label>
              <input type="text" id="${key}PostCode" placeholder="Enter post code" />
            </div>
          </div>
          <div class="field">
            <label for="${key}Details">Address (House, Road, Area) <span class="req">*</span></label>
            <input type="text" id="${key}Details" placeholder="Enter detailed address" />
          </div>
        `;
        const divSel = document.getElementById(`${key}MuniDivision`);
        const distSel = document.getElementById(`${key}MuniDistrict`);
        const muniSel = document.getElementById(`${key}Municipality`);
        const wardSel = document.getElementById(`${key}Ward`);
        createSearchableSelect(divSel); createSearchableSelect(distSel); createSearchableSelect(muniSel); createSearchableSelect(wardSel);
        bindManualEntryToggle(muniSel, document.getElementById(`${key}MunicipalityManual`), "Enter Municipality manually");
        bindManualEntryToggle(wardSel, document.getElementById(`${key}WardManual`), "Enter Ward manually");

        divSel.addEventListener("change", () => {
          populateSelectOptions(distSel, BD_DIVISIONS_DISTRICTS[divSel.value] || [], "Select District");
          populateSelectOptions(muniSel, [], "Select Municipality");
        });
        distSel.addEventListener("change", () => {
          populateSelectOptions(muniSel, BD_MUNICIPALITIES[distSel.value] || [], "Select Municipality");
        });
      }
    }

    document.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.target;
        document.querySelectorAll(`#${target}Pills .pill-btn`).forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderAddressForm(target, btn.dataset.type);
      });
    });

    const sameAsPresent = document.getElementById("sameAsPresent");
    const permanentPills = document.getElementById("permanentPills");
    const permanentDynamic = document.getElementById("permanentAddressDynamic");

    function copyPresentToPermanent() {
      const mode = addressState.present.mode;
      if (!mode) return;
      renderAddressForm("permanent", mode);
      document.querySelectorAll("#permanentPills .pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.type === mode);
      });
      const copyVal = (fromId, toId) => {
        const src = document.getElementById(fromId);
        const dst = document.getElementById(toId);
        if (!src || !dst) return;
        dst.value = src.value;
        if (dst._ssInstance) {
          dst._ssInstance.setDisabled(src.disabled);
          dst._ssInstance.setValue(src.value);
        }
      };
      if (mode === "city") {
        copyVal("presentCityCorp", "permCityCorp");
        const c = document.getElementById("presentCityCorp").value;
        populateSelectOptions(document.getElementById("permCityCorpThana"), ALL_CITY_CORPS[c] || [], "Select Thana");
        populateSelectOptions(document.getElementById("permWard"), Array.from({ length: CITY_CORP_WARD_MAX[c] || 99 }, (_, i) => `Ward ${i + 1}`), "Select Ward");
        copyVal("presentCityCorpThana", "permCityCorpThana");
        copyVal("presentWard", "permWard");
        copyVal("presentDetails", "permDetails");
        copyVal("presentPostOffice", "permPostOffice");
        copyVal("presentPostCode", "permPostCode");
      } else if (mode === "upazila") {
        copyVal("presentDivision", "permDivision");
        const d = document.getElementById("presentDivision").value;
        populateSelectOptions(document.getElementById("permDistrict"), BD_DIVISIONS_DISTRICTS[d] || [], "Select District");
        copyVal("presentDistrict", "permDistrict");
        const dist = document.getElementById("presentDistrict").value;
        populateSelectOptions(document.getElementById("permUpazila"), BD_UPAZILAS[dist] || [], "Select Upazila");
        copyVal("presentUpazila", "permUpazila");
        const upa = document.getElementById("presentUpazila").value;
        populateSelectOptions(document.getElementById("permUnion"), BD_UNIONS[`${dist}|${upa}`] || [], "Select Union");
        copyVal("presentUnion", "permUnion");
        copyVal("presentWard", "permWard");
        copyVal("presentPostOffice", "permPostOffice");
        copyVal("presentPostCode", "permPostCode");
        copyVal("presentDetails", "permDetails");
      } else {
        copyVal("presentMuniDivision", "permMuniDivision");
        const d = document.getElementById("presentMuniDivision").value;
        populateSelectOptions(document.getElementById("permMuniDistrict"), BD_DIVISIONS_DISTRICTS[d] || [], "Select District");
        copyVal("presentMuniDistrict", "permMuniDistrict");
        const dist = document.getElementById("presentMuniDistrict").value;
        populateSelectOptions(document.getElementById("permMunicipality"), BD_MUNICIPALITIES[dist] || [], "Select Municipality");
        copyVal("presentMunicipality", "permMunicipality");
        copyVal("presentWard", "permWard");
        copyVal("presentPostOffice", "permPostOffice");
        copyVal("presentPostCode", "permPostCode");
        copyVal("presentDetails", "permDetails");
      }
    }

    sameAsPresent.addEventListener("change", () => {
      if (sameAsPresent.checked) {
        permanentPills.classList.add("is-disabled");
        copyPresentToPermanent();
      } else {
        permanentPills.classList.remove("is-disabled");
        permanentDynamic.hidden = true;
        permanentDynamic.innerHTML = "";
        addressState.permanent.mode = null;
        document.querySelectorAll("#permanentPills .pill-btn").forEach((b) => b.classList.remove("active"));
      }
    });

    function resolveSelectOrManual(selectId, manualId) {
      const sel = document.getElementById(selectId);
      if (sel && sel._manualController && sel._manualController.isActive()) {
        return (sel._manualController.inputEl.value || "").trim();
      }
      const manualEl = manualId ? document.getElementById(manualId) : null;
      if (manualEl && !manualEl.hidden && manualEl.value.trim()) return manualEl.value.trim();
      const val = (sel?.value || "").trim();
      return val === "__OTHERS_MANUAL__" ? "" : val;
    }

    function formatAddressSummary(prefix) {
      const mode = addressState[prefix].mode;
      if (!mode) return "";
      const key = getPrefixKey(prefix);
      const val = (id) => (document.getElementById(id)?.value || "").trim();
      const ward = resolveSelectOrManual(`${key}Ward`, `${key}WardManual`);
      if (mode === "city") {
        const city = resolveSelectOrManual(`${key}CityCorp`, `${key}CityCorpManual`);
        const thana = resolveSelectOrManual(`${key}CityCorpThana`, `${key}CityCorpThanaManual`);
        return [city, thana, ward, val(`${key}Details`), val(`${key}PostOffice`), val(`${key}PostCode`)].filter(Boolean).join(", ");
      }
      if (mode === "upazila") {
        const upazila = resolveSelectOrManual(`${key}Upazila`, `${key}UpazilaManual`);
        const unionVal = resolveSelectOrManual(`${key}Union`, `${key}UnionManual`);
        return [val(`${key}Division`), val(`${key}District`), upazila, unionVal ? `Union: ${unionVal}` : "", ward, val(`${key}Details`), val(`${key}PostOffice`), val(`${key}PostCode`)].filter(Boolean).join(", ");
      }
      const muni = resolveSelectOrManual(`${key}Municipality`, `${key}MunicipalityManual`);
      return [val(`${key}MuniDivision`), val(`${key}MuniDistrict`), muni, ward, val(`${key}Details`), val(`${key}PostOffice`), val(`${key}PostCode`)].filter(Boolean).join(", ");
    }

    const examDiploma = document.getElementById("examDiploma");
    const examAllied = document.getElementById("examAllied");
    const diplomaSection = document.getElementById("diplomaSection");
    const alliedSection = document.getElementById("alliedSection");
    const examSelectionError = document.getElementById("examSelectionError");

    examDiploma.addEventListener("change", () => {
      diplomaSection.hidden = !examDiploma.checked;
      examSelectionError.hidden = examDiploma.checked || examAllied.checked;
    });
    examAllied.addEventListener("change", () => {
      alliedSection.hidden = !examAllied.checked;
      examSelectionError.hidden = examDiploma.checked || examAllied.checked;
    });

    const diplomaDept = document.getElementById("diplomaDept");
    const diplomaDeptOtherWrap = document.getElementById("diplomaDeptOtherWrap");
    const diplomaDeptOther = document.getElementById("diplomaDeptOther");
    const diplomaDeptNotice = document.getElementById("diplomaDeptNotice");
    let deptResetTimer = null;

    diplomaDept.addEventListener("change", () => {
      const val = diplomaDept.value;
      clearTimeout(deptResetTimer);
      const isOther = val === "Other";
      diplomaDeptOtherWrap.hidden = !isOther;

      if (!val || val === "70 - Mechanical Technology") {
        diplomaDeptNotice.hidden = true;
        if (!isOther) diplomaDeptOther.value = "";
        return;
      }

      if (isOther) {
        diplomaDeptNotice.textContent = "Note: Please specify your department name manually below.";
        diplomaDeptNotice.hidden = false;
        return;
      }

      diplomaDeptNotice.textContent = "Notice: Non-Mechanical departments are flagged for review; resetting selection...";
      diplomaDeptNotice.hidden = false;
      deptResetTimer = setTimeout(() => {
        diplomaDept.value = "";
        if (diplomaDept._ssInstance) diplomaDept._ssInstance.reset();
        diplomaDeptNotice.textContent = "Selection reset. Please select 70 - Mechanical Technology or Other.";
      }, 1000);
    });

    diplomaSession.addEventListener("change", () => {
      document.getElementById("diplomaSessionOtherWrap").hidden = diplomaSession.value !== "Other";
    });

    const alliedPolytechnic = document.getElementById("alliedPolytechnic");
    const alliedDepartment = document.getElementById("alliedDepartment");
    alliedPolytechnic.addEventListener("change", () => {
      const v = alliedPolytechnic.value;
      document.getElementById("alliedPolytechnicOtherWrap").hidden = v !== "Others";
      populateSelectOptions(
        alliedDepartment,
        v === "Dhaka Polytechnic Institute" ? DHAKA_POLY_DEPTS : (v === "Others" ? ALLIED_EXTRA_DEPTS : []),
        "Select Department"
      );
    });

    const statusChecks = document.querySelectorAll(".status-check");
    function syncCurrentStatus() {
      const selected = Array.from(statusChecks).filter((c) => c.checked).map((c) => c.value);
      document.getElementById("employmentBox").hidden = !selected.includes("Employment / Job");
      document.getElementById("higherStudyBox").hidden = !selected.includes("Higher Study");
      document.getElementById("businessBox").hidden = !selected.includes("Business / Entrepreneurship");
      document.getElementById("seekingBox").hidden = !selected.includes("Seeking Opportunity");
    }
    statusChecks.forEach((chk) => chk.addEventListener("change", syncCurrentStatus));

    document.getElementById("universitySelect").addEventListener("change", (e) => {
      const isOthers = e.target.value === "Others (Manual Entry)";
      document.getElementById("universityOtherWrap").hidden = !isOthers;
      if (!isOthers) document.getElementById("universityOther").value = "";
    });

    const studyProgramSelect = document.getElementById("studyProgram");
    const studyProgramOtherWrap = document.getElementById("studyProgramOtherWrap");
    const studyProgramOther = document.getElementById("studyProgramOther");
    studyProgramSelect.addEventListener("change", () => {
      const isOthers = studyProgramSelect.value === "Others";
      studyProgramOtherWrap.hidden = !isOthers;
      if (!isOthers) studyProgramOther.value = "";
    });

    const studyDepartmentSelect = document.getElementById("studyDepartment");
    const studyDepartmentOtherWrap = document.getElementById("studyDepartmentOtherWrap");
    const studyDepartmentOther = document.getElementById("studyDepartmentOther");
    studyDepartmentSelect.addEventListener("change", () => {
      const isOther = studyDepartmentSelect.value === "Other";
      studyDepartmentOtherWrap.hidden = !isOther;
      if (!isOther) studyDepartmentOther.value = "";
    });

    const higherStudyGraduate = document.getElementById("higherStudyGraduate");
    const higherStudyPassingYearWrap = document.getElementById("higherStudyPassingYearWrap");
    higherStudyGraduate.addEventListener("change", () => {
      const isGrad = higherStudyGraduate.checked;
      higherStudyPassingYearWrap.hidden = !isGrad;
      if (!isGrad) {
        higherStudyPassingYear.value = "";
        if (higherStudyPassingYear._ssInstance) higherStudyPassingYear._ssInstance.reset();
      }
    });

    document.getElementById("jobSector").addEventListener("change", (e) => {
      document.getElementById("govJobFields").hidden = e.target.value !== "Government Service";
      document.getElementById("privateJobFields").hidden = e.target.value !== "Private";
    });

    document.querySelectorAll('input[name="showContact"]').forEach((r) => {
      r.addEventListener("change", () => {
        document.getElementById("contactDisplayFields").hidden = r.value !== "yes";
      });
    });

    function clearValidationErrors() {
      document.querySelectorAll(".field-error-msg").forEach((el) => el.remove());
      document.querySelectorAll(".is-invalid-control").forEach((el) => el.classList.remove("is-invalid-control"));
    }

    function markInvalid(el, msg) {
      if (!el) return null;
      const target = el._ssInstance ? el._ssInstance.wrapper.querySelector(".ss-trigger") : el;
      target.classList.add("is-invalid-control");
      const err = document.createElement("div");
      err.className = "field-error-msg";
      err.textContent = msg;
      const container = el._ssInstance ? el._ssInstance.wrapper.parentNode : el.parentNode;
      container.appendChild(err);
      return target;
    }

    function validateForm() {
      clearValidationErrors();
      const invalid = [];
      [
        ["fullName", "Name is required."],
        ["fatherName", "Father Name is required."],
        ["motherName", "Mother Name is required."],
        ["nidBrcNumber", "NID/BRC Number is required."],
        ["dobDay", "Day is required."],
        ["dobMonth", "Month is required."],
        ["dobYear", "Year is required."],
        ["gender", "Gender is required."],
        ["bloodGroup", "Blood Group is required."],
        ["contactNumber", "Contact Number is required."],
        ["emailAddress", "Email is required."],
        ["emergencyContact", "Emergency Contact is required."],
        ["emergencyRelationship", "Relationship is required."],
        ["suggestions", "Suggestions are required."]
      ].forEach(([id, msg]) => {
        const el = document.getElementById(id);
        if (!el.value.trim()) invalid.push(markInvalid(el, msg));
      });

      if (emergencyRelationship.value === "Other" && !emergencyRelationshipOther.value.trim()) {
        invalid.push(markInvalid(emergencyRelationshipOther, "Please specify the relationship."));
      }

      if (!examDiploma.checked && !examAllied.checked) {
        examSelectionError.hidden = false;
        invalid.push(examSelectionError);
      }

      if (examDiploma.checked) {
        [
          ["diplomaDept", "Department is required."],
          ["diplomaSession", "Session is required."],
          ["diplomaShift", "Shift is required."],
          ["diplomaRoll", "Diploma Roll is required."],
          ["diplomaReg", "Diploma Reg is required."],
          ["diplomaCgpa", "CGPA is required."],
          ["diplomaPassingYear", "Passing Year is required."]
        ].forEach(([id, msg]) => {
          const el = document.getElementById(id);
          if (!el.value.trim()) invalid.push(markInvalid(el, msg));
        });
        if (diplomaDept.value === "Other" && !diplomaDeptOther.value.trim()) {
          invalid.push(markInvalid(diplomaDeptOther, "Please enter your department name."));
        }
        if (diplomaSession.value === "Other" && !document.getElementById("diplomaSessionOther").value.trim()) {
          invalid.push(markInvalid(document.getElementById("diplomaSessionOther"), "Please enter your session."));
        }
      }

      const selectedStatuses = Array.from(statusChecks).filter((c) => c.checked).map((c) => c.value);
      if (selectedStatuses.includes("Higher Study")) {
        const uniEl = document.getElementById("universitySelect");
        if (!studyProgramSelect.value.trim()) invalid.push(markInvalid(studyProgramSelect, "Program / Course Name is required."));
        if (studyProgramSelect.value === "Others" && !studyProgramOther.value.trim()) {
          invalid.push(markInvalid(studyProgramOther, "Please enter program / course name."));
        }
        if (!studyDepartmentSelect.value.trim()) invalid.push(markInvalid(studyDepartmentSelect, "Department is required."));
        if (studyDepartmentSelect.value === "Other" && !studyDepartmentOther.value.trim()) {
          invalid.push(markInvalid(studyDepartmentOther, "Please enter department name."));
        }
        const uniResolved = resolveSelectOrManual("universitySelect", "universitySelectManual") || uniEl.value.trim();
        if (!uniResolved) invalid.push(markInvalid(uniEl, "University / Institute is required."));
        if (uniEl.value === "Others (Manual Entry)" && !document.getElementById("universityOther").value.trim()) {
          invalid.push(markInvalid(document.getElementById("universityOther"), "Please enter university name."));
        }
        if (higherStudyGraduate.checked && !higherStudyPassingYear.value.trim()) {
          invalid.push(markInvalid(higherStudyPassingYear, "Passing Year is required."));
        }
      }

      const showContactRadio = document.querySelector('input[name="showContact"]:checked');
      if (!showContactRadio) {
        const group = document.querySelector(".privacy-block");
        const err = document.createElement("div");
        err.className = "field-error-msg";
        err.textContent = "Please choose whether to display your contact details.";
        group.appendChild(err);
        invalid.push(err);
      }

      if (invalid.length > 0) {
        invalid[0].scrollIntoView({ behavior: "smooth", block: "center" });
        showToast("Please complete the highlighted required fields.");
        return false;
      }
      return true;
    }

    function collectEntries() {
      const out = [];
      const add = (label, value) => {
        const v = String(value ?? "").trim();
        if (v) out.push({ label, value: v });
      };
      add("Name (as per Certificate)", document.getElementById("fullName").value);
      add("Father Name", document.getElementById("fatherName").value);
      add("Mother Name", document.getElementById("motherName").value);
      add("NID/BRC Number", document.getElementById("nidBrcNumber").value);
      add("Date of Birth", [dobDay.value, dobMonth.options[dobMonth.selectedIndex]?.text, dobYear.value].filter(Boolean).join(" - "));
      add("Gender", document.getElementById("gender").value);
      add("Blood Group", document.getElementById("bloodGroup").value);
      add("Contact Number", document.getElementById("contactNumber").value);
      add("Email", document.getElementById("emailAddress").value);
      add("Emergency Contact", document.getElementById("emergencyContact").value);
      const rel = emergencyRelationship.value === "Other"
        ? (emergencyRelationshipOther.value.trim() ? `Other (${emergencyRelationshipOther.value.trim()})` : "Other")
        : emergencyRelationship.value;
      add("Emergency Relationship", rel);
      add("Present Address", formatAddressSummary("present"));
      add("Permanent Address", sameAsPresent.checked ? `${formatAddressSummary("present")} (Same as Present)` : formatAddressSummary("permanent"));
      const exams = [examDiploma.checked ? examDiploma.value : "", examAllied.checked ? examAllied.value : ""].filter(Boolean);
      if (exams.length) add("Last Exam at DPI", exams.join(", "));
      if (examDiploma.checked) {
        const deptVal = diplomaDept.value === "Other"
          ? (diplomaDeptOther.value.trim() ? `Other (${diplomaDeptOther.value.trim()})` : "Other")
          : diplomaDept.value;
        add("Diploma Department", deptVal);
        const sess = diplomaSession.value === "Other" ? document.getElementById("diplomaSessionOther").value : diplomaSession.value;
        add("Diploma Session", sess);
        add("Diploma Shift", document.getElementById("diplomaShift").value);
        add("Diploma Roll", document.getElementById("diplomaRoll").value);
        add("Diploma Reg", document.getElementById("diplomaReg").value);
        add("Diploma CGPA", document.getElementById("diplomaCgpa").value);
        add("Diploma Passing Year", document.getElementById("diplomaPassingYear").value);
      }
      if (examAllied.checked) {
        const poly = alliedPolytechnic.value === "Others" ? document.getElementById("alliedPolytechnicOther").value : alliedPolytechnic.value;
        add("Allied Polytechnic", poly);
        add("Allied Department", alliedDepartment.value);
        add("Diploma Board Roll", document.getElementById("alliedBoardRoll").value);
        add("Diploma Board Reg", document.getElementById("alliedBoardReg").value);
        add("Allied CGPA", document.getElementById("alliedCgpa").value);
        add("Allied Passing Year", document.getElementById("alliedPassingYear").value);
        add("Make-up Roll No", document.getElementById("makeupRoll").value);
        add("Make-up Registration No", document.getElementById("makeupReg").value);
        add("Make-up Passing Year", document.getElementById("makeupPassingYear").value);
        add("Make-up Course", document.getElementById("makeupCourse").value);
        add("Make-up Remarks", document.getElementById("makeupRemarks").value);
      }
      const statuses = Array.from(statusChecks).filter((c) => c.checked).map((c) => c.value);
      if (statuses.length) add("Current Status", statuses.join(", "));
      if (statuses.includes("Employment / Job")) {
        add("Job Sector", document.getElementById("jobSector").value);
        add("Designation / Role", document.getElementById("jobDesignation").value);
        add("Ministry / Division", document.getElementById("govMinistry").value);
        add("Organization / Department", document.getElementById("govOrg").value);
        add("Company Name", document.getElementById("companyName").value);
        add("Work Location", document.getElementById("companyLocation").value);
      }
      if (statuses.includes("Higher Study")) {
        const progVal = studyProgramSelect.value;
        const prog = progVal === "Others"
          ? (studyProgramOther.value.trim() ? `Others (${studyProgramOther.value.trim()})` : "Others")
          : progVal;
        add("Program / Course Name", prog);

        const deptVal = studyDepartmentSelect.value;
        const dept = deptVal === "Other"
          ? (studyDepartmentOther.value.trim() ? `Other (${studyDepartmentOther.value.trim()})` : "Other")
          : deptVal;
        add("Higher Study Department", dept);

        const uniVal = resolveSelectOrManual("universitySelect", "universitySelectManual") || document.getElementById("universitySelect").value;
        const uni = uniVal === "Others (Manual Entry)"
          ? (document.getElementById("universityOther").value.trim() || "Others (Manual Entry)")
          : uniVal;
        add("University / Institute", uni);
        if (higherStudyGraduate.checked) {
          add("Higher Study Status", "Graduate");
          add("Higher Study Passing Year", higherStudyPassingYear.value);
        }
      }
      if (statuses.includes("Business / Entrepreneurship")) {
        add("Business / Venture Name", document.getElementById("businessName").value);
        add("Business Location", document.getElementById("businessLocation").value);
      }
      if (statuses.includes("Seeking Opportunity")) {
        add("Preferred Role / Area of Interest", document.getElementById("seekingNote").value);
      }
      add("Suggestions", document.getElementById("suggestions").value);
      const sc = document.querySelector('input[name="showContact"]:checked')?.value;
      if (sc) add("Display Contact Details", sc === "yes" ? "Yes" : "No");
      if (sc === "yes") {
        add("WhatsApp", document.getElementById("whatsappNumber").value);
        add("Public Email", document.getElementById("publicEmail").value);
        add("Facebook", document.getElementById("facebookUrl").value);
        add("LinkedIn", document.getElementById("linkedinUrl").value);
      }
      return out;
    }

    function renderRows(entries, photoUrl) {
      const photoRow = photoUrl
        ? `<div class="preview-item"><strong>Photo</strong><span><img src="${escapeHtml(photoUrl)}" alt="Applicant Photo" class="preview-photo-thumb" /></span></div>`
        : "";
      return photoRow + entries.map((e) => `<div class="preview-item"><strong>${escapeHtml(e.label)}</strong><span>${escapeHtml(e.value)}</span></div>`).join("");
    }

    const previewModal = document.getElementById("previewModal");
    const previewContent = document.getElementById("previewContent");

    document.getElementById("membershipForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (sameAsPresent.checked) copyPresentToPermanent();
      if (!validateForm()) return;
      latestEntries = collectEntries();
      latestPhotoDataUrl = !photoPreviewImg.hidden && photoPreviewImg.src ? photoPreviewImg.src : "";
      previewContent.innerHTML = renderRows(latestEntries, latestPhotoDataUrl);
      previewModal.hidden = false;
    });

    document.getElementById("closeModalBtn").onclick = () => { previewModal.hidden = true; };
    document.getElementById("backToEditBtn").onclick = () => { previewModal.hidden = true; };

    document.getElementById("confirmBtn").onclick = async () => {
      const confirmBtn = document.getElementById("confirmBtn");
      const originalText = confirmBtn.textContent;
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Submitting...";
      showToast("Checking registration & saving...");

      try {
        const nameVal = (document.getElementById("fullName")?.value || "").trim();
        const emailVal = document.getElementById("emailAddress").value;
        const nidVal = document.getElementById("nidBrcNumber").value;
        const rollVal =
          document.getElementById("diplomaRoll")?.value ||
          document.getElementById("alliedBoardRoll")?.value ||
          "";
        const regVal =
          document.getElementById("diplomaReg")?.value ||
          document.getElementById("alliedBoardReg")?.value ||
          "";

        const duplicate = await checkDuplicateInSupabase(emailVal, nidVal, rollVal, regVal);
        if (duplicate) {
          saveLocalRegisteredRecord(emailVal, nidVal, rollVal, regVal, nameVal);
          previewModal.hidden = true;
          showAlreadyAppliedPart(nameVal);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        let uploadedPhotoUrl = "";
        const photoFile = photoInput.files && photoInput.files[0];
        if (photoFile) {
          uploadedPhotoUrl = await uploadToCloudinary(photoFile);
        }

        const formMap = Object.fromEntries(latestEntries.map((e) => [e.label, e.value]));
        const payload = {
          photo_url: uploadedPhotoUrl,
          form_data: formMap,
          submitted_at: new Date().toISOString()
        };

        await saveToSupabase(payload);
        saveLocalRegisteredRecord(emailVal, nidVal, rollVal, regVal, nameVal);

        previewModal.hidden = true;
        document.getElementById("submittedSummaryBody").innerHTML = renderRows(
          latestEntries,
          uploadedPhotoUrl || latestPhotoDataUrl
        );
        showThankYouPart(nameVal);
        showToast("Registration confirmed & saved.");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        console.error(err);
        showToast(err.message || "Submit failed. Check table/RLS or API key.");
      } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = originalText;
      }
    };

    const registerAnotherBtn = document.getElementById("registerAnotherBtn");
    if (registerAnotherBtn) registerAnotherBtn.remove();

    const localRec = getLocalRegisteredRecord();
    if (localRec && (localRec.email || localRec.nid || (localRec.roll && localRec.reg))) {
      showAlreadyAppliedPart(localRec.name);
    }

    bindTopNavFallback();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initForm);
  } else {
    initForm();
  }
})();
