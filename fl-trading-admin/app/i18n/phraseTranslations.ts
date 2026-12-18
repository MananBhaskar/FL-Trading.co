export const PHRASE_TRANSLATIONS: Record<string, { hi: string; pa: string }> = {
  // Common / Status / Actions
  'Active': { hi: 'सक्रिय', pa: 'ਸਰਗਰਮ' },
  'Inactive': { hi: 'निष्क्रिय', pa: 'ਨਿਸ਼ਕਿਰਿਆ' },
  'Pending': { hi: 'लंबित', pa: 'ਬਕਾਇਆ' },
  'Approved': { hi: 'स्वीकृत', pa: 'ਮਨਜ਼ੂਰ' },
  'Rejected': { hi: 'अस्वीकृत', pa: 'ਰੱਦ ਕੀਤਾ' },
  'Verified': { hi: 'सत्यापित', pa: 'ਤਸਦੀਕਸ਼ੁਦਾ' },
  'Paid': { hi: 'भुगतान किया गया', pa: 'ਭੁਗਤਾਨ ਹੋਇਆ' },
  'Confirmed': { hi: 'पुष्ट', pa: 'ਪੁਸ਼ਟੀ ਹੋਈ' },
  'Shipped': { hi: 'भेजा गया', pa: 'ਭੇਜਿਆ ਗਿਆ' },
  'Delivered': { hi: 'डिलीवर किया गया', pa: 'ਡਿਲੀਵਰ ਹੋਇਆ' },
  'Cancelled': { hi: 'रद्द', pa: 'ਰੱਦ' },
  'Failed': { hi: 'विफल', pa: 'ਅਸਫਲ' },
  'Refunded': { hi: 'रिफंड किया गया', pa: 'ਰਿਫੰਡ ਕੀਤਾ' },
  'Processing': { hi: 'प्रक्रियाधीन', pa: 'ਪ੍ਰਕਿਰਿਆ ਅਧੀਨ' },
  'Dispatched': { hi: 'भेजा गया', pa: 'ਭੇਜਿਆ ਗਿਆ' },
  'View All': { hi: 'सभी देखें', pa: 'ਸਭ ਦੇਖੋ' },
  'View': { hi: 'देखें', pa: 'ਦੇਖੋ' },
  'Edit': { hi: 'संपादित करें', pa: 'ਸੋਧੋ' },
  'Delete': { hi: 'हटाएं', pa: 'ਮਿਟਾਓ' },
  'Manage': { hi: 'प्रबंधित करें', pa: 'ਪ੍ਰਬੰਧਿਤ ਕਰੋ' },
  'Approve': { hi: 'स्वीकृत करें', pa: 'ਮਨਜ਼ੂਰ ਕਰੋ' },
  'Reject': { hi: 'अस्वीकार करें', pa: 'ਰੱਦ ਕਰੋ' },
  'Cancel': { hi: 'रद्द करें', pa: 'ਰੱਦ ਕਰੋ' },
  'Close': { hi: 'बंद करें', pa: 'ਬੰਦ ਕਰੋ' },
  'Save Changes': { hi: 'परिवर्तन सहेजें', pa: 'ਬਦਲਾਅ ਸੁਰੱਖਿਅਤ ਕਰੋ' },
  'Saving...': { hi: 'सहेजा जा रहा है...', pa: 'ਸੁਰੱਖਿਅਤ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ...' },
  'Sync Live': { hi: 'लाइव सिंक', pa: 'ਲਾਈਵ ਸਿੰਕ' },
  'Syncing...': { hi: 'सिंक हो रहा है...', pa: 'ਸਿੰਕ ਹੋ ਰਿਹਾ ਹੈ...' },
  'Live API Synced': { hi: 'लाइव API सिंक', pa: 'ਲਾਈਵ API ਸਿੰਕ' },
  'Invoice': { hi: 'इनवॉइस', pa: 'ਇਨਵੌਇਸ' },
  'Print Invoice': { hi: 'इनवॉइस प्रिंट करें', pa: 'ਇਨਵੌਇਸ ਪ੍ਰਿੰਟ ਕਰੋ' },
  'Process & Invoice': { hi: 'प्रोसेस और इनवॉइस', pa: 'ਪ੍ਰੋਸੈਸ ਅਤੇ ਇਨਵੌਇਸ' },
  'All': { hi: 'सभी', pa: 'ਸਭ' },
  'Actions': { hi: 'कार्रवाई', pa: 'ਕਾਰਵਾਈਆਂ' },
  'ACTIONS': { hi: 'कार्रवाई', pa: 'ਕਾਰਵਾਈਆਂ' },
  'Status': { hi: 'स्थिति', pa: 'ਸਥਿਤੀ' },
  'STATUS': { hi: 'स्थिति', pa: 'ਸਥਿਤੀ' },
  'Members': { hi: 'सदस्य', pa: 'ਮੈਂਬਰ' },
  'Reason': { hi: 'कारण', pa: 'ਕਾਰਨ' },
  'Optional': { hi: 'वैकल्पिक', pa: 'ਵਿਕਲਪਿਕ' },

  // Dashboard
  'Operations Overview': { hi: 'संचालन अवलोकन', pa: 'ਓਪਰੇਸ਼ਨ ਸੰਖੇਪ' },
  'Live summary of registrations, orders, approvals & payouts': {
    hi: 'पंजीकरण, ऑर्डर, स्वीकृति और भुगतान का लाइव सारांश',
    pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ, ਆਰਡਰ, ਮਨਜ਼ੂਰੀਆਂ ਅਤੇ ਭੁਗਤਾਨਾਂ ਦਾ ਲਾਈਵ ਸਾਰ'
  },
  'Approvals': { hi: 'स्वीकृतियाँ', pa: 'ਮਨਜ਼ੂਰੀਆਂ' },
  'Orders': { hi: 'ऑर्डर', pa: 'ਆਰਡਰ' },
  'Total Revenue': { hi: 'कुल राजस्व', pa: 'ਕੁੱਲ ਆਮਦਨ' },
  'Network Users': { hi: 'नेटवर्क उपयोगकर्ता', pa: 'ਨੈੱਟਵਰਕ ਉਪਭੋਗਤਾ' },
  'Business Volume': { hi: 'बिज़नेस वॉल्यूम', pa: 'ਬਿਜ਼ਨਸ ਵਾਲੀਅਮ' },
  'Pending Payouts': { hi: 'लंबित भुगतान', pa: 'ਬਕਾਇਆ ਭੁਗਤਾਨ' },
  '5×5 Matrix Leadership': { hi: '5×5 मैट्रिक्स लीडरशिप', pa: '5×5 ਮੈਟ੍ਰਿਕਸ ਲੀਡਰਸ਼ਿਪ' },
  'Ranked': { hi: 'रैंक प्राप्त', pa: 'ਰੈਂਕ ਪ੍ਰਾਪਤ' },
  'Profile Edit Approvals': { hi: 'प्रोफ़ाइल संपादन स्वीकृतियाँ', pa: 'ਪ੍ਰੋਫਾਈਲ ਸੋਧ ਮਨਜ਼ੂਰੀਆਂ' },
  'Verify member profile edits from the website.': {
    hi: 'वेबसाइट से सदस्य प्रोफ़ाइल संपादन सत्यापित करें।',
    pa: 'ਵੈੱਬਸਾਈਟ ਤੋਂ ਮੈਂਬਰ ਪ੍ਰੋਫਾਈਲ ਸੋਧਾਂ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।'
  },
  'No pending profile edit requests': {
    hi: 'कोई लंबित प्रोफ़ाइल संपादन अनुरोध नहीं',
    pa: 'ਕੋਈ ਬਕਾਇਆ ਪ੍ਰੋਫਾਈਲ ਸੋਧ ਬੇਨਤੀ ਨਹੀਂ'
  },
  'Orders Pending Dispatch': { hi: 'डिस्पैच के लिए लंबित ऑर्डर', pa: 'ਡਿਸਪੈਚ ਲਈ ਬਕਾਇਆ ਆਰਡਰ' },
  'Activation kits & repurchase orders from member website.': {
    hi: 'सदस्य वेबसाइट से एक्टिवेशन किट और रीपरचेज़ ऑर्डर।',
    pa: 'ਮੈਂਬਰ ਵੈੱਬਸਾਈਟ ਤੋਂ ਐਕਟੀਵੇਸ਼ਨ ਕਿੱਟਾਂ ਅਤੇ ਰੀਪਰਚੇਜ਼ ਆਰਡਰ।'
  },
  'All Orders': { hi: 'सभी ऑर्डर', pa: 'ਸਭ ਆਰਡਰ' },
  'No orders pending dispatch': { hi: 'डिस्पैच के लिए कोई ऑर्डर लंबित नहीं', pa: 'ਡਿਸਪੈਚ ਲਈ ਕੋਈ ਆਰਡਰ ਬਕਾਇਆ ਨਹੀਂ' },
  '5×5 Leadership Rank Distribution': { hi: '5×5 लीडरशिप रैंक वितरण', pa: '5×5 ਲੀਡਰਸ਼ਿਪ ਰੈਂਕ ਵੰਡ' },
  'Qualified leaders across 8 matrix tiers': {
    hi: '8 मैट्रिक्स स्तरों में योग्य लीडर',
    pa: '8 ਮੈਟ੍ਰਿਕਸ ਪੱਧਰਾਂ ਵਿੱਚ ਯੋਗ ਲੀਡਰ'
  },
  'Unranked / Registered': { hi: 'अन-रैंक / पंजीकृत', pa: 'ਬਿਨਾਂ ਰੈਂਕ / ਰਜਿਸਟਰਡ' },
  'Unranked': { hi: 'अन-रैंक', pa: 'ਬਿਨਾਂ ਰੈਂਕ' },
  'Reject Profile Edit Request': { hi: 'प्रोफ़ाइल संपादन अनुरोध अस्वीकार करें', pa: 'ਪ੍ਰੋਫਾਈਲ ਸੋਧ ਬੇਨਤੀ ਰੱਦ ਕਰੋ' },
  'Rejection Reason (Optional)': { hi: 'अस्वीकृति कारण (वैकल्पिक)', pa: 'ਰੱਦ ਕਰਨ ਦਾ ਕਾਰਨ (ਵਿਕਲਪਿਕ)' },
  'Confirm Reject': { hi: 'अस्वीकार पुष्टि करें', pa: 'ਰੱਦ ਕਰਨ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ' },

  // Orders View
  'Customer Orders & Invoicing Ledger': { hi: 'ग्राहक ऑर्डर और इनवॉइसिंग खाता', pa: 'ਗਾਹਕ ਆਰਡਰ ਅਤੇ ਇਨਵੌਇਸਿੰਗ ਲੇਜ਼ਰ' },
  'Ordered Products': { hi: 'ऑर्डर किए गए उत्पाद', pa: 'ਆਰਡਰ ਕੀਤੇ ਉਤਪਾਦ' },
  'Name': { hi: 'नाम', pa: 'ਨਾਮ' },
  'Direct Customer': { hi: 'डायरेक्ट ग्राहक', pa: 'ਡਾਇਰੈਕਟ ਗਾਹਕ' },
  'Today': { hi: 'आज', pa: 'ਅੱਜ' },
  'Reset Filter': { hi: 'फ़िल्टर रीसेट करें', pa: 'ਫਿਲਟਰ ਰੀਸੈਟ ਕਰੋ' },
  'Try clearing search or filter options': {
    hi: 'खोज या फ़िल्टर विकल्प साफ़ करने का प्रयास करें',
    pa: 'ਖੋਜ ਜਾਂ ਫਿਲਟਰ ਵਿਕਲਪ ਸਾਫ਼ ਕਰਨ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰੋ'
  },
  'Order ID': { hi: 'ऑर्डर आईडी', pa: 'ਆਰਡਰ ਆਈਡੀ' },
  'Date': { hi: 'तारीख', pa: 'ਤਾਰੀਖ਼' },
  'Customer': { hi: 'ग्राहक', pa: 'ਗਾਹਕ' },
  'Items / Products': { hi: 'आइटम / उत्पाद', pa: 'ਆਈਟਮਾਂ / ਉਤਪਾਦ' },
  'Amount': { hi: 'राशि', pa: 'ਰਕਮ' },
  'Payment Status': { hi: 'भुगतान स्थिति', pa: 'ਭੁਗਤਾਨ ਸਥਿਤੀ' },
  'Order Status': { hi: 'ऑर्डर स्थिति', pa: 'ਆਰਡਰ ਸਥਿਤੀ' },
  'Action': { hi: 'कार्रवाई', pa: 'ਕਾਰਵਾਈ' },
  'Search orders, invoice, customer, tracking...': {
    hi: 'ऑर्डर, इनवॉइस, ग्राहक, ट्रैकिंग खोजें...',
    pa: 'ਆਰਡਰ, ਇਨਵੌਇਸ, ਗਾਹਕ, ਟਰੈਕਿੰਗ ਖੋਜੋ...'
  },
  'Confirmed (Pending Dispatch)': { hi: 'पुष्ट (डिस्पैच लंबित)', pa: 'ਪੁਸ਼ਟ (ਡਿਸਪੈਚ ਬਕਾਇਆ)' },
  'Shipped in Transit': { hi: 'ट्रांज़िट में भेजा गया', pa: 'ਟਰਾਂਜ਼ਿਟ ਵਿੱਚ ਭੇਜਿਆ' },
  'Connecting to Backend Orders API...': {
    hi: 'बैकएंड ऑर्डर API से कनेक्ट हो रहा है...',
    pa: 'ਬੈਕਐਂਡ ਆਰਡਰ API ਨਾਲ ਜੁੜ ਰਿਹਾ ਹੈ...'
  },
  'No orders found matching criteria': {
    hi: 'मानदंड से मेल खाने वाले कोई ऑर्डर नहीं मिले',
    pa: 'ਮਿਆਰਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਕੋਈ ਆਰਡਰ ਨਹੀਂ ਮਿਲੇ'
  },
  'Try clearing your search or status filters': {
    hi: 'अपनी खोज या स्थिति फ़िल्टर साफ़ करने का प्रयास करें',
    pa: 'ਆਪਣੀ ਖੋਜ ਜਾਂ ਸਥਿਤੀ ਫਿਲਟਰ ਸਾਫ਼ ਕਰਨ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰੋ'
  },
  'Update Order': { hi: 'ऑर्डर अपडेट करें', pa: 'ਆਰਡਰ ਅੱਪਡੇਟ ਕਰੋ' },
  'Order Payment Status:': { hi: 'ऑर्डर भुगतान स्थिति:', pa: 'ਆਰਡਰ ਭੁਗਤਾਨ ਸਥਿਤੀ:' },
  'Dispatch Status:': { hi: 'डिस्पैच स्थिति:', pa: 'ਡਿਸਪੈਚ ਸਥਿਤੀ:' },
  'Tracking Number:': { hi: 'ट्रैकिंग नंबर:', pa: 'ਟਰੈਕਿੰਗ ਨੰਬਰ:' },
  'Courier / Dispatch Notes:': { hi: 'कूरियर / डिस्पैच नोट्स:', pa: 'ਕੁਰੀਅਰ / ਡਿਸਪੈਚ ਨੋਟਸ:' },
  'Delete Order Confirmation': { hi: 'ऑर्डर हटाने की पुष्टि', pa: 'ਆਰਡਰ ਮਿਟਾਉਣ ਦੀ ਪੁਸ਼ਟੀ' },
  'Deleting...': { hi: 'हटाया जा रहा है...', pa: 'ਮਿਟਾਇਆ ਜਾ ਰਿਹਾ ਹੈ...' },
  'Delete Order': { hi: 'ऑर्डर हटाएं', pa: 'ਆਰਡਰ ਮਿਟਾਓ' },

  // Users / Associates View
  'Users & Associate Network': { hi: 'उपयोगकर्ता और एसोसिएट नेटवर्क', pa: 'ਉਪਭੋਗਤਾ ਅਤੇ ਐਸੋਸੀਏਟ ਨੈੱਟਵਰਕ' },
  'Search users, ID, phone, city...': {
    hi: 'उपयोगकर्ता, आईडी, फ़ोन, शहर खोजें...',
    pa: 'ਉਪਭੋਗਤਾ, ਆਈਡੀ, ਫ਼ੋਨ, ਸ਼ਹਿਰ ਖੋਜੋ...'
  },
  'All Associates': { hi: 'सभी एसोसिएट्स', pa: 'ਸਭ ਐਸੋਸੀਏਟ' },
  'Account & KYC Status': { hi: 'खाता और KYC स्थिति', pa: 'ਖਾਤਾ ਅਤੇ KYC ਸਥਿਤੀ' },
  'Active Members': { hi: 'सक्रिय सदस्य', pa: 'ਸਰਗਰਮ ਮੈਂਬਰ' },
  'Inactive Members': { hi: 'निष्क्रिय सदस्य', pa: 'ਨਿਸ਼ਕਿਰਿਆ ਮੈਂਬਰ' },
  'KYC Verified': { hi: 'KYC सत्यापित', pa: 'KYC ਤਸਦੀਕਸ਼ੁਦਾ' },
  'KYC Pending': { hi: 'KYC लंबित', pa: 'KYC ਬਕਾਇਆ' },
  '5×5 Leadership Ranks': { hi: '5×5 लीडरशिप रैंक', pa: '5×5 ਲੀਡਰਸ਼ਿਪ ਰੈਂਕ' },
  'Register User': { hi: 'उपयोगकर्ता पंजीकृत करें', pa: 'ਉਪਭੋਗਤਾ ਰਜਿਸਟਰ ਕਰੋ' },
  'User ID': { hi: 'यूज़र आईडी', pa: 'ਯੂਜ਼ਰ ਆਈਡੀ' },
  'Associate': { hi: 'एसोसिएट', pa: 'ਐਸੋਸੀਏਟ' },
  'Password': { hi: 'पासवर्ड', pa: 'ਪਾਸਵਰਡ' },
  'Rank / Level': { hi: 'रैंक / स्तर', pa: 'ਰੈਂਕ / ਪੱਧਰ' },
  'Sponsor Details': { hi: 'स्पॉन्सर विवरण', pa: 'ਸਪਾਂਸਰ ਵੇਰਵੇ' },
  'Directs / Team': { hi: 'डायरेक्ट्स / टीम', pa: 'ਡਾਇਰੈਕਟਸ / ਟੀਮ' },
  'Directs': { hi: 'डायरेक्ट्स', pa: 'ਡਾਇਰੈਕਟਸ' },
  'Team': { hi: 'टीम', pa: 'ਟੀਮ' },
  'Delete User Confirmation': { hi: 'उपयोगकर्ता हटाने की पुष्टि', pa: 'ਉਪਭੋਗਤਾ ਮਿਟਾਉਣ ਦੀ ਪੁਸ਼ਟੀ' },
  'Delete User': { hi: 'उपयोगकर्ता हटाएं', pa: 'ਉਪਭੋਗਤਾ ਮਿਟਾਓ' },
  'No users found matching criteria': {
    hi: 'मानदंड से मेल खाने वाले कोई उपयोगकर्ता नहीं मिले',
    pa: 'ਮਿਆਰਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਕੋਈ ਉਪਭੋਗਤਾ ਨਹੀਂ ਮਿਲੇ'
  },

  // Products View
  'Product Catalog & Inventory': { hi: 'उत्पाद कैटलॉग और इन्वेंटरी', pa: 'ਉਤਪਾਦ ਕੈਟਾਲਾਗ ਅਤੇ ਇਨਵੈਂਟਰੀ' },
  'Add New Product': { hi: 'नया उत्पाद जोड़ें', pa: 'ਨਵਾਂ ਉਤਪਾਦ ਸ਼ਾਮਲ ਕਰੋ' },
  'Total SKUs': { hi: 'कुल SKUs', pa: 'ਕੁੱਲ SKUs' },
  'Products': { hi: 'उत्पाद', pa: 'ਉਤਪਾਦ' },
  'In Stock': { hi: 'स्टॉक में', pa: 'ਸਟਾਕ ਵਿੱਚ' },
  'Inventory Units': { hi: 'इन्वेंटरी यूनिट्स', pa: 'ਇਨਵੈਂਟਰੀ ਯੂਨਿਟ' },
  'Search products, category, price...': {
    hi: 'उत्पाद, श्रेणी, कीमत खोजें...',
    pa: 'ਉਤਪਾਦ, ਸ਼੍ਰੇਣੀ, ਕੀਮਤ ਖੋਜੋ...'
  },
  'Product Details': { hi: 'उत्पाद विवरण', pa: 'ਉਤਪਾਦ ਵੇਰਵੇ' },
  'Category': { hi: 'श्रेणी', pa: 'ਸ਼੍ਰੇਣੀ' },
  'DP Price': { hi: 'DP कीमत', pa: 'DP ਕੀਮਤ' },
  'MRP': { hi: 'MRP', pa: 'MRP' },
  'Pack & Specs': { hi: 'पैक और विवरण', pa: 'ਪੈਕ ਅਤੇ ਵੇਰਵੇ' },
  'No products found matching criteria': {
    hi: 'मानदंड से मेल खाने वाले कोई उत्पाद नहीं मिले',
    pa: 'ਮਿਆਰਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਕੋਈ ਉਤਪਾਦ ਨਹੀਂ ਮਿਲੇ'
  },
  'Delete Product Confirmation': { hi: 'उत्पाद हटाने की पुष्टि', pa: 'ਉਤਪਾਦ ਮਿਟਾਉਣ ਦੀ ਪੁਸ਼ਟੀ' },
  'Delete Product': { hi: 'उत्पाद हटाएं', pa: 'ਉਤਪਾਦ ਮਿਟਾਓ' },

  // Approvals View
  'Profile & Bank Detail Approvals': { hi: 'प्रोफ़ाइल और बैंक विवरण स्वीकृतियाँ', pa: 'ਪ੍ਰੋਫਾਈਲ ਅਤੇ ਬੈਂਕ ਵੇਰਵੇ ਮਨਜ਼ੂਰੀਆਂ' },
  'Review member change requests and verify KYC documents.': {
    hi: 'सदस्य परिवर्तन अनुरोधों की समीक्षा करें और KYC दस्तावेज़ सत्यापित करें।',
    pa: 'ਮੈਂਬਰ ਬਦਲਾਅ ਬੇਨਤੀਆਂ ਦੀ ਸਮੀਖਿਆ ਕਰੋ ਅਤੇ KYC ਦਸਤਾਵੇਜ਼ ਤਸਦੀਕ ਕਰੋ।'
  },
  'Profile Requests': { hi: 'प्रोफ़ाइल अनुरोध', pa: 'ਪ੍ਰੋਫਾਈਲ ਬੇਨਤੀਆਂ' },
  'KYC Verifications': { hi: 'KYC सत्यापन', pa: 'KYC ਤਸਦੀਕ' },
  'Search member name, code, phone...': {
    hi: 'सदस्य का नाम, कोड, फ़ोन खोजें...',
    pa: 'ਮੈਂਬਰ ਦਾ ਨਾਮ, ਕੋਡ, ਫ਼ੋਨ ਖੋਜੋ...'
  },
  'No profile requests found': { hi: 'कोई प्रोफ़ाइल अनुरोध नहीं मिला', pa: 'ਕੋਈ ਪ੍ਰੋਫਾਈਲ ਬੇਨਤੀ ਨਹੀਂ ਮਿਲੀ' },
  'No KYC records found': { hi: 'कोई KYC रिकॉर्ड नहीं मिला', pa: 'ਕੋਈ KYC ਰਿਕਾਰਡ ਨਹੀਂ ਮਿਲਿਆ' },
  'Pending Requests': { hi: 'लंबित अनुरोध', pa: 'ਬਕਾਇਆ ਬੇਨਤੀਆਂ' },
  'Awaiting admin review & approval': { hi: 'एडमिन समीक्षा और स्वीकृति की प्रतीक्षा', pa: 'ਐਡਮਿਨ ਸਮੀਖਿਆ ਅਤੇ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ' },
  'Approved Edits': { hi: 'स्वीकृत संपादन', pa: 'ਮਨਜ਼ੂਰ ਸੋਧਾਂ' },
  'Synced to user profiles': { hi: 'उपयोगकर्ता प्रोफ़ाइल में सिंक', pa: 'ਉਪਭੋਗਤਾ ਪ੍ਰੋਫਾਈਲਾਂ ਨਾਲ ਸਿੰਕ' },
  'Rejected Edits': { hi: 'अस्वीकृत संपादन', pa: 'ਰੱਦ ਕੀਤੀਆਂ ਸੋਧਾਂ' },
  'Returned with admin remarks': { hi: 'एडमिन टिप्पणियों के साथ लौटाया गया', pa: 'ਐਡਮਿਨ ਟਿੱਪਣੀਆਂ ਸਮੇਤ ਵਾਪਸ' },
  'Profile Edit Approval Queue': { hi: 'प्रोफ़ाइल संपादन स्वीकृति कतार', pa: 'ਪ੍ਰੋਫਾਈਲ ਸੋਧ ਮਨਜ਼ੂਰੀ ਕਤਾਰ' },
  'Review profile correction requests submitted by users from the member website before updating live records.': {
    hi: 'लाइव रिकॉर्ड अपडेट करने से पहले सदस्य वेबसाइट से उपयोगकर्ताओं द्वारा सबमिट किए गए प्रोफ़ाइल सुधार अनुरोधों की समीक्षा करें।',
    pa: 'ਲਾਈਵ ਰਿਕਾਰਡ ਅੱਪਡੇਟ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਮੈਂਬਰ ਵੈੱਬਸਾਈਟ ਤੋਂ ਭੇਜੀਆਂ ਪ੍ਰੋਫਾਈਲ ਸੁਧਾਰ ਬੇਨਤੀਆਂ ਦੀ ਸਮੀਖਿਆ ਕਰੋ।'
  },
  'Search user, ID, reason...': { hi: 'उपयोगकर्ता, आईडी, कारण खोजें...', pa: 'ਉਪਭੋਗਤਾ, ਆਈਡੀ, ਕਾਰਨ ਖੋਜੋ...' },
  'All Requests': { hi: 'सभी अनुरोध', pa: 'ਸਭ ਬੇਨਤੀਆਂ' },
  'No profile edit requests found': { hi: 'कोई प्रोफ़ाइल संपादन अनुरोध नहीं मिला', pa: 'ਕੋਈ ਪ੍ਰੋਫਾਈਲ ਸੋਧ ਬੇਨਤੀ ਨਹੀਂ ਮਿਲੀ' },
  'Clear Filters & View All': { hi: 'फ़िल्टर साफ़ करें और सभी देखें', pa: 'ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ ਅਤੇ ਸਭ ਦੇਖੋ' },

  // Tours View
  'Total Tour Packages': { hi: 'कुल टूर पैकेज', pa: 'ਕੁੱਲ ਟੂਰ ਪੈਕੇਜ' },
  'Lifetime Catalog': { hi: 'लाइफटाइम कैटलॉग', pa: 'ਲਾਈਫਟਾਈਮ ਕੈਟਾਲਾਗ' },
  'Total Qualified Winners': { hi: 'कुल योग्य विजेता', pa: 'ਕੁੱਲ ਯੋਗ ਜੇਤੂ' },
  'Achieved Leaders': { hi: 'उपलब्धि प्राप्त लीडर', pa: 'ਪ੍ਰਾਪਤ ਲੀਡਰ' },
  'Travel Vouchers Issued': { hi: 'जारी किए गए ट्रैवल वाउचर', pa: 'ਜਾਰੀ ਕੀਤੇ ਟਰੈਵਲ ਵਾਊਚਰ' },
  'Confirmed Trips': { hi: 'पुष्ट यात्राएं', pa: 'ਪੁਸ਼ਟ ਯਾਤਰਾਵਾਂ' },
  'Pending Vouchers': { hi: 'लंबित वाउचर', pa: 'ਬਕਾਇਆ ਵਾਊਚਰ' },
  'Awaiting Issue': { hi: 'जारी होने की प्रतीक्षा', pa: 'ਜਾਰੀ ਹੋਣ ਦੀ ਉਡੀਕ' },
  'Leadership Tours & Travel Packages': { hi: 'लीडरशिप टूर और ट्रैवल पैकेज', pa: 'ਲੀਡਰਸ਼ਿਪ ਟੂਰ ਅਤੇ ਟਰੈਵਲ ਪੈਕੇਜ' },
  'Zero time pressure lifetime validity on all national & international luxury leadership tours.': {
    hi: 'सभी राष्ट्रीय और अंतर्राष्ट्रीय लक्ज़री लीडरशिप टूर पर बिना समय सीमा की आजीवन वैधता।',
    pa: 'ਸਾਰੇ ਰਾਸ਼ਟਰੀ ਅਤੇ ਅੰਤਰਰਾਸ਼ਟਰੀ ਲਗਜ਼ਰੀ ਲੀਡਰਸ਼ਿਪ ਟੂਰਾਂ ਤੇ ਬਿਨਾਂ ਸਮੇਂ ਦੇ ਦਬਾਅ ਦੇ ਜੀਵਨ ਭਰ ਦੀ ਵੈਧਤਾ।'
  },
  'Tour Packages': { hi: 'टूर पैकेज', pa: 'ਟੂਰ ਪੈਕੇਜ' },
  'Winners List': { hi: 'विजेता सूची', pa: 'ਜੇਤੂ ਸੂਚੀ' },
  'Create Tour': { hi: 'टूर बनाएं', pa: 'ਟੂਰ ਬਣਾਓ' },
  'Search tours by destination, category, or rank...': {
    hi: 'गंतव्य, श्रेणी या रैंक द्वारा टूर खोजें...',
    pa: 'ਮੰਜ਼ਿਲ, ਸ਼੍ਰੇਣੀ ਜਾਂ ਰੈਂਕ ਦੁਆਰਾ ਟੂਰ ਖੋਜੋ...'
  },
  'All Ranks': { hi: 'सभी रैंक', pa: 'ਸਭ ਰੈਂਕ' },
  'Package & Destination': { hi: 'पैकेज और गंतव्य', pa: 'ਪੈਕੇਜ ਅਤੇ ਮੰਜ਼ਿਲ' },
  'Rank Perk': { hi: 'रैंक लाभ', pa: 'ਰੈਂਕ ਲਾਭ' },
  'Duration': { hi: 'अवधि', pa: 'ਮਿਆਦ' },
  'Qualification Criteria': { hi: 'योग्यता मानदंड', pa: 'ਯੋਗਤਾ ਮਾਪਦੰਡ' },

  // Physical Rewards View
  'Total Reward Tiers': { hi: 'कुल इनाम स्तर', pa: 'ਕੁੱਲ ਇਨਾਮ ਪੱਧਰ' },
  'Qualified Achievers': { hi: 'योग्य विजेता', pa: 'ਯੋਗ ਜੇਤੂ' },
  'Rewards Dispatched': { hi: 'भेजे गए इनाम', pa: 'ਭੇਜੇ ਗਏ ਇਨਾਮ' },
  'Pending Dispatch': { hi: 'डिस्पैच लंबित', pa: 'ਡਿਸਪੈਚ ਬਕਾਇਆ' },
  'Physical Milestone Rewards': { hi: 'भौतिक माइलस्टोन पुरस्कार', pa: 'ਭੌਤਿਕ ਮੀਲ-ਪੱਥਰ ਇਨਾਮ' },
  'Physical Milestone Rewards & Winners Ledger': {
    hi: 'भौतिक माइलस्टोन पुरस्कार और विजेता खाता',
    pa: 'ਭੌਤਿਕ ਮੀਲ-ਪੱਥਰ ਇਨਾਮ ਅਤੇ ਜੇਤੂ ਸੂਚੀ'
  },
  'Manage 8-month accelerated physical rewards and associate claim dispatch tracking.': {
    hi: '8-माह के त्वरित भौतिक पुरस्कार और एसोसिएट क्लेम डिस्पैच ट्रैकिंग प्रबंधित करें।',
    pa: '8-ਮਹੀਨਿਆਂ ਦੇ ਭੌਤਿਕ ਇਨਾਮ ਅਤੇ ਐਸੋਸੀਏਟ ਕਲੇਮ ਡਿਸਪੈਚ ਟਰੈਕਿੰਗ ਪ੍ਰਬੰਧਿਤ ਕਰੋ।'
  },
  'Delivered Successfully': { hi: 'सफलतापूर्वक डिलीवर', pa: 'ਸਫਲਤਾਪੂਰਵਕ ਡਿਲੀਵਰ' },
  'Fulfilled Gifts': { hi: 'पूर्ण उपहार', pa: 'ਪੂਰੇ ਕੀਤੇ ਤੋਹਫ਼ੇ' },
  'Pending Dispatches': { hi: 'लंबित डिस्पैच', pa: 'ਬਕਾਇਆ ਡਿਸਪੈਚ' },
  'Action Required': { hi: 'कार्रवाई आवश्यक', pa: 'ਕਾਰਵਾਈ ਲੋੜੀਂਦੀ' },
  'Reward List': { hi: 'इनाम सूची', pa: 'ਇਨਾਮ ਸੂਚੀ' },
  'Search reward by title, category, or month...': {
    hi: 'शीर्षक, श्रेणी या माह द्वारा इनाम खोजें...',
    pa: 'ਸਿਰਲੇਖ, ਸ਼੍ਰੇਣੀ ਜਾਂ ਮਹੀਨੇ ਦੁਆਰਾ ਇਨਾਮ ਖੋਜੋ...'
  },
  'Milestone': { hi: 'माइलस्टोन', pa: 'ਮੀਲ-ਪੱਥਰ' },
  'Reward Title & Category': { hi: 'इनाम शीर्षक और श्रेणी', pa: 'ਇਨਾਮ ਸਿਰਲੇਖ ਅਤੇ ਸ਼੍ਰੇਣੀ' },
  'Bonus / Perk': { hi: 'बोनस / लाभ', pa: 'ਬੋਨਸ / ਲਾਭ' },
  'No tour packages found': { hi: 'कोई टूर पैकेज नहीं मिला', pa: 'ਕੋਈ ਟੂਰ ਪੈਕੇਜ ਨਹੀਂ ਮਿਲਿਆ' },
  'Create Reward': { hi: 'इनाम बनाएं', pa: 'ਇਨਾਮ ਬਣਾਓ' },
  'Reward Tiers': { hi: 'इनाम स्तर', pa: 'ਇਨਾਮ ਪੱਧਰ' },
  'Claim Winners': { hi: 'दावा विजेता', pa: 'ਦਾਅਵਾ ਜੇਤੂ' },

  // Modals (Register User, Edit User, etc.)
  'Register New User': { hi: 'नया उपयोगकर्ता पंजीकृत करें', pa: 'ਨਵਾਂ ਉਪਭੋਗਤਾ ਰਜਿਸਟਰ ਕਰੋ' },
  '1. Sponsor Details': { hi: '1. स्पॉन्सर विवरण', pa: '1. ਸਪਾਂਸਰ ਵੇਰਵੇ' },
  'Leave blank for Direct Company': { hi: 'डायरेक्ट कंपनी के लिए खाली छोड़ें', pa: 'ਡਾਇਰੈਕਟ ਕੰਪਨੀ ਲਈ ਖਾਲੀ ਛੱਡੋ' },
  'Sponsor Associate ID': { hi: 'स्पॉन्सर एसोसिएट आईडी', pa: 'ਸਪਾਂਸਰ ਐਸੋਸੀਏਟ ਆਈਡੀ' },
  'Sponsor Name (Auto-verified)': { hi: 'स्पॉन्सर नाम (स्वतः सत्यापित)', pa: 'ਸਪਾਂਸਰ ਨਾਮ (ਆਪਣੇ ਆਪ ਤਸਦੀਕ)' },
  '2. Fresher Personal Details': { hi: '2. व्यक्तिगत विवरण', pa: '2. ਨਿੱਜੀ ਵੇਰਵੇ' },
  'Full Legal Name *': { hi: 'पूरा कानूनी नाम *', pa: 'ਪੂਰਾ ਕਾਨੂੰਨੀ ਨਾਮ *' },
  'Mobile Phone Number *': { hi: 'मोबाइल फ़ोन नंबर *', pa: 'ਮੋਬਾਈਲ ਫ਼ੋਨ ਨੰਬਰ *' },
  'Email Address *': { hi: 'ईमेल पता *', pa: 'ਈਮੇਲ ਪਤਾ *' },
  'Gender': { hi: 'लिंग', pa: 'ਲਿੰਗ' },
  'Female': { hi: 'महिला', pa: 'ਔਰਤ' },
  'Male': { hi: 'पुरुष', pa: 'ਮਰਦ' },
  'Other': { hi: 'अन्य', pa: 'ਹੋਰ' },
  'City / Town': { hi: 'शहर / कस्बा', pa: 'ਸ਼ਹਿਰ / ਕਸਬਾ' },
  'State / Province': { hi: 'राज्य / प्रांत', pa: 'ਰਾਜ / ਸੂਬਾ' },
  '3. Account Security (Create Password)': { hi: '3. खाता सुरक्षा (पासवर्ड बनाएं)', pa: '3. ਖਾਤਾ ਸੁਰੱਖਿਆ (ਪਾਸਵਰਡ ਬਣਾਓ)' },
  'Enter Password *': { hi: 'पासवर्ड दर्ज करें *', pa: 'ਪਾਸਵਰਡ ਦਰਜ ਕਰੋ *' },
  'Confirm Password *': { hi: 'पासवर्ड की पुष्टि करें *', pa: 'ਪਾਸਵਰਡ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ *' },
  '4. PAN Card Details *': { hi: '4. पैन कार्ड विवरण *', pa: '4. ਪੈਨ ਕਾਰਡ ਵੇਰਵੇ *' },
  'PAN Card Number *': { hi: 'पैन कार्ड नंबर *', pa: 'ਪੈਨ ਕਾਰਡ ਨੰਬਰ *' },
  '5. Offline Order': { hi: '5. ऑफ़लाइन ऑर्डर', pa: '5. ਆਫ਼ਲਾਈਨ ਆਰਡਰ' },
  'Cash or UPI Scan & Pay': { hi: 'नकद या UPI स्कैन और भुगतान', pa: 'ਨਕਦ ਜਾਂ UPI ਸਕੈਨ ਅਤੇ ਭੁਗਤਾਨ' },
  'Cash': { hi: 'नकद', pa: 'ਨਕਦ' },
  'UPI Scanner': { hi: 'UPI स्कैनर', pa: 'UPI ਸਕੈਨਰ' },
  'Select Product / Kit *': { hi: 'उत्पाद / किट चुनें *', pa: 'ਉਤਪਾਦ / ਕਿੱਟ ਚੁਣੋ *' },
  'Quantity': { hi: 'मात्रा', pa: 'ਮਾਤਰਾ' },
  'Payable Amount (₹) *': { hi: 'देय राशि (₹) *', pa: 'ਦੇਣਯੋਗ ਰਕਮ (₹) *' },
  'Pay via Razorpay': { hi: 'Razorpay से भुगतान करें', pa: 'Razorpay ਰਾਹੀਂ ਭੁਗਤਾਨ ਕਰੋ' },
  'Opening Razorpay...': { hi: 'Razorpay खुल रहा है...', pa: 'Razorpay ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ...' },
  'Order Total:': { hi: 'ऑर्डर कुल:', pa: 'ਆਰਡਰ ਕੁੱਲ:' },
  'BV Credited:': { hi: 'क्रेडिट BV:', pa: 'ਕ੍ਰੈਡਿਟ BV:' },
  'Complete Registration': { hi: 'पंजीकरण पूरा करें', pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਪੂਰੀ ਕਰੋ' },
  'Registering...': { hi: 'पंजीकरण हो रहा है...', pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਹੋ ਰਹੀ ਹੈ...' },
  'Directs / Indirects': { hi: 'डायरेक्ट्स / इनडायरेक्ट्स', pa: 'ਡਾਇਰੈਕਟਸ / ਇਨਡਾਇਰੈਕਟਸ' },
  'Passwords match': { hi: 'पासवर्ड मेल खाते हैं', pa: 'ਪਾਸਵਰਡ ਮੇਲ ਖਾਂਦੇ ਹਨ' },
  'Sponsor ID not found': { hi: 'स्पॉन्सर आईडी नहीं मिली', pa: 'ਸਪਾਂਸਰ ਆਈਡੀ ਨਹੀਂ ਮਿਲੀ' },
  'No products available': { hi: 'कोई उत्पाद उपलब्ध नहीं', pa: 'ਕੋਈ ਉਤਪਾਦ ਉਪਲਬਧ ਨਹੀਂ' },
  'Paid & Verified': { hi: 'भुगतान और सत्यापित', pa: 'ਭੁਗਤਾਨ ਅਤੇ ਤਸਦੀਕ' },
  'Awaiting Payment': { hi: 'भुगतान की प्रतीक्षा', pa: 'ਭੁਗਤਾਨ ਦੀ ਉਡੀਕ' },
  'Re-open Razorpay': { hi: 'Razorpay फिर से खोलें', pa: 'Razorpay ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ' },
  'Razorpay Order:': { hi: 'Razorpay ऑर्डर:', pa: 'Razorpay ਆਰਡਰ:' },
  'Payment ID:': { hi: 'भुगतान आईडी:', pa: 'ਭੁਗਤਾਨ ਆਈਡੀ:' },
  'Razorpay Payment ID / UTR Reference (Optional)': {
    hi: 'Razorpay भुगतान आईडी / UTR संदर्भ (वैकल्पिक)',
    pa: 'Razorpay ਭੁਗਤਾਨ ਆਈਡੀ / UTR ਹਵਾਲਾ (ਵਿਕਲਪਿਕ)'
  },

  // Placeholders (Register User, Orders, Products, Tours, Rewards, Settings)
  'e.g. FLT-10001': { hi: 'जैसे FLT-10001', pa: 'ਜਿਵੇਂ FLT-10001' },
  'e.g. Ananya Sen': { hi: 'जैसे अनन्या सेन', pa: 'ਜਿਵੇਂ ਅਨਨਿਆ ਸੇਨ' },
  'e.g. 9876543210': { hi: 'जैसे 9876543210', pa: 'ਜਿਵੇਂ 9876543210' },
  'associate@example.com': { hi: 'associate@example.com', pa: 'associate@example.com' },
  'e.g. Pune, Jaipur, Lucknow': { hi: 'जैसे पुणे, जयपुर, लखनऊ', pa: 'ਜਿਵੇਂ ਪੁਣੇ, ਜੈਪੁਰ, ਲਖਨਊ' },
  'Delhi NCR': { hi: 'दिल्ली एनसीआर', pa: 'ਦਿੱਲੀ ਐਨਸੀਆਰ' },
  'Minimum 6 characters': { hi: 'न्यूनतम 6 अक्षर', pa: 'ਘੱਟੋ-ਘੱਟ 6 ਅੱਖਰ' },
  'Re-enter your password': { hi: 'अपना पासवर्ड दोबारा दर्ज करें', pa: 'ਆਪਣਾ ਪਾਸਵਰਡ ਦੁਬਾਰਾ ਦਰਜ ਕਰੋ' },
  'E.G. ABCDE1234F': { hi: 'जैसे ABCDE1234F', pa: 'ਜਿਵੇਂ ABCDE1234F' },
  'Enter amount (₹)': { hi: 'राशि दर्ज करें (₹)', pa: 'ਰਕਮ ਦਰਜ ਕਰੋ (₹)' },
  'e.g. pay_... or UTR reference': { hi: 'जैसे pay_... या UTR संदर्भ', pa: 'ਜਿਵੇਂ pay_... ਜਾਂ UTR ਹਵਾਲਾ' },
  'Optional tracking number': { hi: 'वैकल्पिक ट्रैकिंग नंबर', pa: 'ਵਿਕਲਪਿਕ ਟਰੈਕਿੰਗ ਨੰਬਰ' },
  'e.g., DTDC Express or special handling notes': {
    hi: 'जैसे DTDC एक्सप्रेस या विशेष निर्देश',
    pa: 'ਜਿਵੇਂ DTDC ਐਕਸਪ੍ਰੈਸ ਜਾਂ ਖਾਸ ਹਦਾਇਤਾਂ'
  },
  'Are you sure you want to permanently delete this order?': {
    hi: 'क्या आप वाकई इस ऑर्डर को स्थायी रूप से हटाना चाहते हैं?',
    pa: 'ਕੀ ਤੁਸੀਂ ਵਾਕਈ ਇਸ ਆਰਡਰ ਨੂੰ ਪੱਕੇ ਤੌਰ ਤੇ ਮਿਟਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ?'
  },

  // Create Product / Tour / Reward / Settings
  'Create New Product': { hi: 'नया उत्पाद बनाएं', pa: 'ਨਵਾਂ ਉਤਪਾਦ ਬਣਾਓ' },
  'Back to Products': { hi: 'उत्पादों पर वापस जाएं', pa: 'ਉਤਪਾਦਾਂ ਤੇ ਵਾਪਸ ਜਾਓ' },
  'Save & Publish Product': { hi: 'उत्पाद सहेजें और प्रकाशित करें', pa: 'ਉਤਪਾਦ ਸੁਰੱਖਿਅਤ ਅਤੇ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰੋ' },
  '1. Core Product Identity': { hi: '1. मुख्य उत्पाद पहचान', pa: '1. ਮੁੱਖ ਉਤਪਾਦ ਪਛਾਣ' },
  '2. Product Image & Media': { hi: '2. उत्पाद छवि और मीडिया', pa: '2. ਉਤਪਾਦ ਤਸਵੀਰ ਅਤੇ ਮੀਡੀਆ' },
  '3. Pricing & Business Volume (BV Engine)': { hi: '3. मूल्य और बिज़नेस वॉल्यूम', pa: '3. ਕੀਮਤ ਅਤੇ ਬਿਜ਼ਨਸ ਵਾਲੀਅਮ' },
  '4. Packaging & Warehouse Inventory': { hi: '4. पैकेजिंग और वेयरहाउस इन्वेंटरी', pa: '4. ਪੈਕੇਜਿੰਗ ਅਤੇ ਵੇਅਰਹਾਊਸ ਇਨਵੈਂਟਰੀ' },
  'Product Title *': { hi: 'उत्पाद का नाम *', pa: 'ਉਤਪਾਦ ਦਾ ਨਾਮ *' },
  'Product Category *': { hi: 'उत्पाद श्रेणी *', pa: 'ਉਤਪਾਦ ਸ਼੍ਰੇਣੀ *' },
  'Short Tagline': { hi: 'संक्षिप्त टैगलाइन', pa: 'ਛੋਟੀ ਟੈਗਲਾਈਨ' },
  'Distributor Price (DP ₹) *': { hi: 'वितरक मूल्य (DP ₹) *', pa: 'ਡਿਸਟ੍ਰੀਬਿਊਟਰ ਕੀਮਤ (DP ₹) *' },
  'Customer MRP (₹) *': { hi: 'ग्राहक MRP (₹) *', pa: 'ਗਾਹਕ MRP (₹) *' },
  'Pack Count': { hi: 'पैक संख्या', pa: 'ਪੈਕ ਗਿਣਤੀ' },
  'Total Pad Count': { hi: 'कुल पैड संख्या', pa: 'ਕੁੱਲ ਪੈਡ ਗਿਣਤੀ' },
  'Pad Size & Variant': { hi: 'पैड आकार और प्रकार', pa: 'ਪੈਡ ਆਕਾਰ ਅਤੇ ਕਿਸਮ' },
  'Warehouse Stock Quantity': { hi: 'वेयरहाउस स्टॉक मात्रा', pa: 'ਵੇਅਰਹਾਊਸ ਸਟਾਕ ਮਾਤਰਾ' },
  'Create Tour Package': { hi: 'टूर पैकेज बनाएं', pa: 'ਟੂਰ ਪੈਕੇਜ ਬਣਾਓ' },
  'Back to Tours': { hi: 'टूर पर वापस जाएं', pa: 'ਟੂਰਾਂ ਤੇ ਵਾਪਸ ਜਾਓ' },
  'Publish Tour Package': { hi: 'टूर पैकेज प्रकाशित करें', pa: 'ਟੂਰ ਪੈਕੇਜ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰੋ' },
  'Create Milestone Reward': { hi: 'माइलस्टोन इनाम बनाएं', pa: 'ਮੀਲ-ਪੱਥਰ ਇਨਾਮ ਬਣਾਓ' },
  'Back to Rewards': { hi: 'इनाम पर वापस जाएं', pa: 'ਇਨਾਮਾਂ ਤੇ ਵਾਪਸ ਜਾਓ' },
  'Publish Reward': { hi: 'इनाम प्रकाशित करें', pa: 'ਇਨਾਮ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰੋ' },
  'Company Name *': { hi: 'कंपनी का नाम *', pa: 'ਕੰਪਨੀ ਦਾ ਨਾਮ *' },
  'Tagline': { hi: 'टैगलाइन', pa: 'ਟੈਗਲਾਈਨ' },
  'Product Brand': { hi: 'उत्पाद ब्रांड', pa: 'ਉਤਪਾਦ ਬ੍ਰਾਂਡ' },
  'GST Number': { hi: 'GST नंबर', pa: 'GST ਨੰਬਰ' },
  'CIN Number': { hi: 'CIN नंबर', pa: 'CIN ਨੰਬਰ' },
  'Support Email': { hi: 'सहायता ईमेल', pa: 'ਸਹਾਇਤਾ ਈਮੇਲ' },
  'Support Phone': { hi: 'सहायता फ़ोन', pa: 'ਸਹਾਇਤਾ ਫ਼ੋਨ' },
  'Headquarters Address': { hi: 'मुख्यालय पता', pa: 'ਮੁੱਖ ਦਫ਼ਤਰ ਪਤਾ' },
  'Save Configuration': { hi: 'कॉन्फ़िगरेशन सहेजें', pa: 'ਸੰਰਚਨਾ ਸੁਰੱਖਿਅਤ ਕਰੋ' },

  // Create Tour View
  'Create Lifetime Tour Package': { hi: 'लाइफटाइम टूर पैकेज बनाएं', pa: 'ਲਾਈਫਟਾਈਮ ਟੂਰ ਪੈਕੇਜ ਬਣਾਓ' },
  'Edit Tour Package': { hi: 'टूर पैकेज संपादित करें', pa: 'ਟੂਰ ਪੈਕੇਜ ਸੋਧੋ' },
  'Configure new leadership tour packages manually with custom specifications and drag & drop image.': {
    hi: 'कस्टम विवरण और ड्रैग-एंड-ड्रॉप छवि के साथ नए लीडरशिप टूर पैकेज मैन्युअल रूप से कॉन्फ़िगर करें।',
    pa: 'ਕਸਟਮ ਵੇਰਵਿਆਂ ਅਤੇ ਡਰੈਗ-ਐਂਡ-ਡ੍ਰੌਪ ਤਸਵੀਰ ਨਾਲ ਨਵੇਂ ਲੀਡਰਸ਼ਿਪ ਟੂਰ ਪੈਕੇਜ ਮੈਨੂਅਲ ਤੌਰ ਤੇ ਸੈੱਟ ਕਰੋ।'
  },
  'Save & Update Package': { hi: 'पैकेज सहेजें और अपडेट करें', pa: 'ਪੈਕੇਜ ਸੁਰੱਖਿਅਤ ਅਤੇ ਅੱਪਡੇਟ ਕਰੋ' },
  'Tour Specifications & Inclusions': { hi: 'टूर विवरण और समावेशन', pa: 'ਟੂਰ ਵੇਰਵੇ ਅਤੇ ਸ਼ਾਮਲ ਸਹੂਲਤਾਂ' },
  'Edit Tour Specifications': { hi: 'टूर विवरण संपादित करें', pa: 'ਟूर ਵੇਰਵੇ ਸੋਧੋ' },
  'Manual Entry Only': { hi: 'केवल मैन्युअल प्रविष्टि', pa: 'ਸਿਰਫ਼ ਮੈਨੂਅਲ ਐਂਟਰੀ' },
  'Rank / Level Badge: *': { hi: 'रैंक / स्तर बैज: *', pa: 'ਰੈਂਕ / ਪੱਧਰ ਬੈਜ: *' },
  'Select Rank / Level *': { hi: 'रैंक / स्तर चुनें *', pa: 'ਰੈਂਕ / ਪੱਧਰ ਚੁਣੋ *' },
  'Appears on top-left of website tour card': { hi: 'वेबसाइट टूर कार्ड के ऊपर-बाएँ दिखाई देता है', pa: 'ਵੈੱਬਸਾਈਟ ਟੂਰ ਕਾਰਡ ਦੇ ਉੱਪਰ-ਖੱਬੇ ਦਿਖਾਈ ਦਿੰਦਾ ਹੈ' },
  'Duration of Stay Badge: *': { hi: 'ठहरने की अवधि बैज: *', pa: 'ਠਹਿਰਨ ਦੀ ਮਿਆਦ ਬੈਜ: *' },
  'e.g. 2 Nights / 3 Days': { hi: 'जैसे 2 रातें / 3 दिन', pa: 'ਜਿਵੇਂ 2 ਰਾਤਾਂ / 3 ਦਿਨ' },
  'Shown on top-right teal pill': { hi: 'ऊपर-दाएँ टील पिल पर दिखाया जाता है', pa: 'ਉੱਪਰ-ਸੱਜੇ ਟੀਲ ਪਿੱਲ ਤੇ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ' },
  'Tour Type / Subheading Category: *': { hi: 'टूर प्रकार / उपशीर्षक श्रेणी: *', pa: 'ਟੂਰ ਕਿਸਮ / ਉਪ-ਸਿਰਲੇਖ ਸ਼੍ਰੇਣੀ: *' },
  'e.g. NATIONAL HILL RETREAT or TROPICAL BEACH RESORT': {
    hi: 'जैसे नेशनल हिल रिट्रीट या ट्रॉपिकल बीच रिसॉर्ट',
    pa: 'ਜਿਵੇਂ ਨੈਸ਼ਨਲ ਹਿੱਲ ਰੀਟਰੀਟ ਜਾਂ ਟਰੌਪੀਕਲ ਬੀਚ ਰਿਜ਼ੋਰਟ'
  },
  'Displayed in cyan/teal uppercase above destination name': {
    hi: 'गंतव्य नाम के ऊपर सियान/टील अपरकेस में प्रदर्शित',
    pa: 'ਮੰਜ਼ਿਲ ਦੇ ਨਾਮ ਦੇ ਉੱਪਰ ਸਿਆਨ/ਟੀਲ ਵੱਡੇ ਅੱਖਰਾਂ ਵਿੱਚ ਦਿਖਾਇਆ'
  },
  'Destination Title: *': { hi: 'गंतव्य शीर्षक: *', pa: 'ਮੰਜ਼ਿਲ ਸਿਰਲੇਖ: *' },
  'e.g. Kasauli & Shimla or Goa Beachfront': {
    hi: 'जैसे कसौली और शिमला या गोवा बीचफ्रंट',
    pa: 'ਜਿਵੇਂ ਕਸੌਲੀ ਅਤੇ ਸ਼ਿਮਲਾ ਜਾਂ ਗੋਆ ਬੀਚਫਰੰਟ'
  },
  'Main heading shown in bold white on the card': {
    hi: 'कार्ड पर बोल्ड सफेद रंग में मुख्य शीर्षक',
    pa: 'ਕਾਰਡ ਤੇ ਬੋਲਡ ਚਿੱਟੇ ਰੰਗ ਵਿੱਚ ਮੁੱਖ ਸਿਰਲੇਖ'
  },
  'Destination Image (Drag & Drop or Browse)': {
    hi: 'गंतव्य छवि (ड्रैग-एंड-ड्रॉप या ब्राउज़ करें)',
    pa: 'ਮੰਜ਼ਿਲ ਤਸਵੀਰ (ਡਰੈਗ-ਐਂਡ-ਡ੍ਰੌਪ ਜਾਂ ਬ੍ਰਾਊਜ਼ ਕਰੋ)'
  },
  'Drag & Drop destination image here, or': {
    hi: 'गंतव्य छवि यहाँ ड्रैग-एंड-ड्रॉप करें, या',
    pa: 'ਮੰਜ਼ਿਲ ਤਸਵੀਰ ਇੱਥੇ ਡਰੈਗ-ਐਂਡ-ਡ੍ਰੌਪ ਕਰੋ, ਜਾਂ'
  },
  'browse files': { hi: 'फ़ाइलें चुनें', pa: 'ਫਾਈਲਾਂ ਚੁਣੋ' },
  'Supports PNG, JPG, JPEG, WEBP up to 5MB': {
    hi: '5MB तक PNG, JPG, JPEG, WEBP समर्थित',
    pa: '5MB ਤੱਕ PNG, JPG, JPEG, WEBP ਸਹਾਇਕ'
  },
  'Image Uploaded Successfully': { hi: 'छवि सफलतापूर्वक अपलोड हो गई', pa: 'ਤਸਵੀਰ ਸਫਲਤਾਪੂਰਵਕ ਅੱਪਲੋਡ ਹੋ ਗਈ' },
  'Change Image': { hi: 'छवि बदलें', pa: 'ਤਸਵੀਰ ਬਦਲੋ' },
  'Remove': { hi: 'हटाएं', pa: 'ਹਟਾਓ' },
  'Qualification Criteria (Team Volume / Rank Requirement): *': {
    hi: 'योग्यता मानदंड (टीम वॉल्यूम / रैंक आवश्यकता): *',
    pa: 'ਯੋਗਤਾ ਮਾਪਦੰਡ (ਟੀਮ ਵਾਲੀਅਮ / ਰੈਂਕ ਲੋੜ): *'
  },
  'e.g. 5 Gold Leaders or 5 Ruby Leaders or 5 Platinum Leaders': {
    hi: 'जैसे 5 गोल्ड लीडर या 5 रूबी लीडर या 5 प्लैटिनम लीडर',
    pa: 'ਜਿਵੇਂ 5 ਗੋਲਡ ਲੀਡਰ ਜਾਂ 5 ਰੂਬੀ ਲੀਡਰ ਜਾਂ 5 ਪਲੈਟੀਨਮ ਲੀਡਰ'
  },
  'Rendered in the gray criteria box on the tour card': {
    hi: 'टूर कार्ड पर ग्रे मानदंड बॉक्स में दिखाया जाता है',
    pa: 'ਟੂਰ ਕਾਰਡ ਤੇ ਸਲੇਟੀ ਮਾਪਦੰਡ ਬਾਕਸ ਵਿੱਚ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ'
  },
  'Tour Highlights Included (One item per line):': {
    hi: 'शामिल टूर मुख्य आकर्षण (प्रति पंक्ति एक आइटम):',
    pa: 'ਸ਼ਾਮਲ ਟੂਰ ਮੁੱਖ ਆਕਰਸ਼ਣ (ਪ੍ਰਤੀ ਲਾਈਨ ਇੱਕ ਆਈਟਮ):'
  },
  "4-Star Luxury Resort Stay\nPrivate Sunset Yacht Cruise\nAll Inclusive Gourmet Dining\nGrand Leadership Felicitation": {
    hi: "4-स्टार लक्ज़री रिसॉर्ट ठहराव\nप्राइवेट सनसेट यॉट क्रूज़\nऑल इनक्लूसिव गॉरमेट डाइनिंग\nभव्य लीडरशिप सम्मान समारोह",
    pa: "4-ਸਟਾਰ ਲਗਜ਼ਰੀ ਰਿਜ਼ੋਰਟ ਠਹਿਰਾਅ\nਪ੍ਰਾਈਵੇਟ ਸਨਸੈੱਟ ਯਾਟ ਕਰੂਜ਼\nਆਲ ਇਨਕਲੂਸਿਵ ਗੌਰਮੈਟ ਡਾਇਨਿੰਗ\nਸ਼ਾਨਦਾਰ ਲੀਡਰਸ਼ਿਪ ਸਨਮਾਨ ਸਮਾਰੋਹ"
  },
  'Each line is rendered with a green checkmark on the card': {
    hi: 'प्रत्येक पंक्ति कार्ड पर हरे टिक चिह्न के साथ दिखाई जाती है',
    pa: 'ਹਰ ਲਾਈਨ ਕਾਰਡ ਤੇ ਹਰੇ ਟਿੱਕ ਨਿਸ਼ਾਨ ਨਾਲ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ'
  },
  'Live Website Trip Card Preview': {
    hi: 'लाइव वेबसाइट ट्रिप कार्ड पूर्वावलोकन',
    pa: 'ਲਾਈਵ ਵੈੱਬਸਾਈਟ ਟ੍ਰਿਪ ਕਾਰਡ ਝਲਕ'
  },

  // Create Product View Placeholders
  'e.g. Skyfee™ Overnight Heavy Flow Sanitary Pads (10 Packs)': {
    hi: 'जैसे Skyfee™ ओवरनाइट हेवी फ्लो सैनिटरी पैड (10 पैक)',
    pa: 'ਜਿਵੇਂ Skyfee™ ਓਵਰਨਾਈਟ ਹੈਵੀ ਫਲੋ ਸੈਨੇਟਰੀ ਪੈਡ (10 ਪੈਕ)'
  },
  'e.g. Popular, Best Value, New Launch': {
    hi: 'जैसे लोकप्रिय, सर्वोत्तम मूल्य, नया लॉन्च',
    pa: 'ਜਿਵੇਂ ਪ੍ਰਸਿੱਧ, ਵਧੀਆ ਮੁੱਲ, ਨਵਾਂ ਲਾਂਚ'
  },
  'e.g. 200 Total XL Pads • Anion Sub-layer': {
    hi: 'जैसे 200 कुल XL पैड • एनियन सब-लेयर',
    pa: 'ਜਿਵੇਂ 200 ਕੁੱਲ XL ਪੈਡ • ਐਨੀਅਨ ਸਬ-ਲੇਅਰ'
  },
  'Detailed benefits, technology specs, and usage instructions...': {
    hi: 'विस्तृत लाभ, तकनीकी विवरण और उपयोग निर्देश...',
    pa: 'ਵਿਸਤ੍ਰਿਤ ਲਾਭ, ਤਕਨੀਕੀ ਵੇਰਵੇ ਅਤੇ ਵਰਤੋਂ ਦੀਆਂ ਹਦਾਇਤਾਂ...'
  },
  'Badge / Promo Ribbon': { hi: 'बैज / प्रोमो रिबन', pa: 'ਬੈਜ / ਪ੍ਰੋਮੋ ਰਿਬਨ' },
  'Tagline / Brief Subtitle': { hi: 'टैगलाइन / संक्षिप्त उपशीर्षक', pa: 'ਟੈਗਲਾਈਨ / ਛੋਟਾ ਉਪ-ਸਿਰਲੇਖ' },
  'Full Product Description': { hi: 'पूर्ण उत्पाद विवरण', pa: 'ਪੂਰਾ ਉਤਪਾਦ ਵੇਰਵਾ' },

  // Admin Profile View
  'Go Back': { hi: 'वापस जाएं', pa: 'ਵਾਪਸ ਜਾਓ' },
  'Active Since:': { hi: 'सक्रिय तिथि:', pa: 'ਸਰਗਰਮ ਮਿਤੀ:' },
  'Profile Information': { hi: 'प्रोफ़ाइल जानकारी', pa: 'ਪ੍ਰੋਫਾਈਲ ਜਾਣਕਾਰੀ' },
  'Full Name': { hi: 'पूरा नाम', pa: 'ਪੂਰਾ ਨਾਮ' },
  'Enter full name': { hi: 'पूरा नाम दर्ज करें', pa: 'ਪੂਰਾ ਨਾਮ ਦਰਜ ਕਰੋ' },
  'Mobile Number': { hi: 'मोबाइल नंबर', pa: 'ਮੋਬਾਈਲ ਨੰਬਰ' },
  'Enter 10-digit mobile number': { hi: '10-अंकीय मोबाइल नंबर दर्ज करें', pa: '10-ਅੰਕਾਂ ਦਾ ਮੋਬਾਈਲ ਨੰਬਰ ਦਰਜ ਕਰੋ' },
  'Email Address': { hi: 'ईमेल पता', pa: 'ਈਮੇਲ ਪਤਾ' },
  'Enter official email': { hi: 'आधिकारिक ईमेल दर्ज करें', pa: 'ਅਧਿਕਾਰਤ ਈਮੇਲ ਦਰਜ ਕਰੋ' },
  'Enter password (min 6 characters to update)': {
    hi: 'पासवर्ड दर्ज करें (अपडेट करने के लिए न्यूनतम 6 अक्षर)',
    pa: 'ਪਾਸਵਰਡ ਦਰਜ ਕਰੋ (ਅੱਪਡੇਟ ਕਰਨ ਲਈ ਘੱਟੋ-ਘੱਟ 6 ਅੱਖਰ)'
  },
  'Website & Company Details': { hi: 'वेबसाइट और कंपनी विवरण', pa: 'ਵੈੱਬਸਾਈਟ ਅਤੇ ਕੰਪਨੀ ਵੇਰਵੇ' },
  'Organization': { hi: 'संगठन', pa: 'ਸੰਗਠਨ' },
  'Company Name': { hi: 'कंपनी का नाम', pa: 'ਕੰਪਨੀ ਦਾ ਨਾਮ' },
  'Access Level / Role': { hi: 'पहुंच स्तर / भूमिका', pa: 'ਪਹੁੰਚ ਪੱਧਰ / ਭੂਮਿਕਾ' },
  'e.g. Super Admin • Founder Desk': { hi: 'जैसे सुपर एडमिन • फाउंडर डेस्क', pa: 'ਜਿਵੇਂ ਸੁਪਰ ਐਡਮਿਨ • ਫਾਊਂਡਰ ਡੈਸਕ' },
  'Website Support Phone': { hi: 'वेबसाइट सहायता फ़ोन', pa: 'ਵੈੱਬਸਾਈਟ ਸਹਾਇਤਾ ਫ਼ੋਨ' },
  'Primary Website Support Phone': { hi: 'प्राथमिक वेबसाइट सहायता फ़ोन', pa: 'ਪ੍ਰਾਇਮਰੀ ਵੈੱਬਸਾਈਟ ਸਹਾਇਤਾ ਫ਼ੋਨ' },
  'Secondary Support Phone': { hi: 'द्वितीयक सहायता फ़ोन', pa: 'ਸੈਕੰਡਰੀ ਸਹਾਇਤਾ ਫ਼ੋਨ' },
  'Enter secondary support phone': { hi: 'द्वितीयक सहायता फ़ोन दर्ज करें', pa: 'ਸੈਕੰਡਰੀ ਸਹਾਇਤਾ ਫ਼ੋਨ ਦਰਜ ਕਰੋ' },
  'Website Support Email': { hi: 'वेबसाइट सहायता ईमेल', pa: 'ਵੈੱਬਸਾਈਟ ਸਹਾਇਤਾ ਈਮੇਲ' },
  'Corporate Office Address (Website)': { hi: 'कॉर्पोरेट कार्यालय पता (वेबसाइट)', pa: 'ਕਾਰਪੋਰੇਟ ਦਫ਼ਤਰ ਪਤਾ (ਵੈੱਬਸਾਈਟ)' },
  'Enter corporate office address': { hi: 'कॉर्पोरेट कार्यालय पता दर्ज करें', pa: 'ਕਾਰਪੋਰੇਟ ਦਫ਼ਤਰ ਪਤਾ ਦਰਜ ਕਰੋ' },
  'Brand Tagline': { hi: 'ब्रांड टैगलाइन', pa: 'ਬ੍ਰਾਂਡ ਟੈਗਲਾਈਨ' },
  'Enter brand tagline': { hi: 'ब्रांड टैगलाइन दर्ज करें', pa: 'ਬ्रांड ਟੈਗਲਾਈਨ ਦਰਜ ਕਰੋ' },
  // Tours, Tour Claims, Rewards Winners & Associate Withdrawals Tables
  'Tour Claim Requests': { hi: 'टूर क्लेम अनुरोध', pa: 'ਟੂਰ ਕਲੇਮ ਬੇਨਤੀਆਂ' },
  'Qualified Leader': { hi: 'योग्य लीडर', pa: 'ਯੋਗ ਲੀਡਰ' },
  'Perk / Rank': { hi: 'लाभ / रैंक', pa: 'ਲਾਭ / ਰੈਂਕ' },
  'Destination & Stay': { hi: 'गंतव्य और ठहराव', pa: 'ਮੰਜ਼ਿਲ ਅਤੇ ਠਹਿਰਾਅ' },
  'Qualification Date': { hi: 'योग्यता तिथि', pa: 'ਯੋਗਤਾ ਮਿਤੀ' },
  'Voucher / Status': { hi: 'वाउचर / स्थिति', pa: 'ਵਾਊਚਰ / ਸਥਿਤੀ' },
  'Voucher': { hi: 'वाउचर', pa: 'ਵਾਊਚਰ' },
  'Issued': { hi: 'जारी किया गया', pa: 'ਜਾਰੀ ਕੀਤਾ' },
  'No qualified leaders found': { hi: 'कोई योग्य लीडर नहीं मिला', pa: 'ਕੋਈ ਯੋਗ ਲੀਡਰ ਨਹੀਂ ਮਿਲਿਆ' },
  'Member': { hi: 'सदस्य', pa: 'ਮੈਂਬਰ' },
  'Tour & Required Rank': { hi: 'टूर और आवश्यक रैंक', pa: 'ਟੂਰ ਅਤੇ ਲੋੜੀਂਦਾ ਰੈਂਕ' },
  'Travel Notes & Claimed': { hi: 'यात्रा नोट्स और दावा तिथि', pa: 'ਯਾਤਰਾ ਨੋਟਸ ਅਤੇ ਦਾਅਵਾ ਮਿਤੀ' },
  'Status & Voucher': { hi: 'स्थिति और वाउचर', pa: 'ਸਥਿਤੀ ਅਤੇ ਵਾਊਚਰ' },
  'Approve & Grant Access': { hi: 'स्वीकृत करें और एक्सेस दें', pa: 'ਮਨਜ਼ੂਰ ਕਰੋ ਅਤੇ ਪਹੁੰਚ ਦਿਓ' },
  'Edit Voucher': { hi: 'वाउचर संपादित करें', pa: 'ਵਾਊਚਰ ਸੋਧੋ' },
  'Pending Approval': { hi: 'स्वीकृति लंबित', pa: 'ਮਨਜ਼ੂਰੀ ਬਕਾਇਆ' },
  'All Claims': { hi: 'सभी दावे', pa: 'ਸਾਰੇ ਦਾਅਵੇ' },
  'Approved / Dispatched': { hi: 'स्वीकृत / भेजा गया', pa: 'ਮਨਜ਼ੂਰ / ਭੇਜਿਆ ਗਿਆ' },
  'Refresh': { hi: 'रिफ्रेश करें', pa: 'ਰਿਫ੍ਰੈਸ਼ ਕਰੋ' },
  'No tour claim requests found': { hi: 'कोई टूर क्लेम अनुरोध नहीं मिला', pa: 'ਕੋਈ ਟੂਰ ਕਲੇਮ ਬੇਨਤੀ ਨਹੀਂ ਮਿਲੀ' },
  'Search by member, code, destination, or voucher...': { hi: 'सदस्य, कोड, गंतव्य या वाउचर से खोजें...', pa: 'ਮੈਂਬਰ, ਕੋਡ, ਮੰਜ਼ਿਲ ਜਾਂ ਵਾਊਚਰ ਨਾਲ ਖੋਜੋ...' },
  'Claim ID': { hi: 'क्लेम आईडी', pa: 'ਕਲੇਮ ਆਈਡੀ' },
  'Winner Associate': { hi: 'विजेता सहयोगी', pa: 'ਜੇਤੂ ਸਹਿਯੋਗੀ' },
  'Milestone Won': { hi: 'जीता गया माइलस्टोन', pa: 'ਜਿੱਤਿਆ ਮੀਲਪੱਥਰ' },
  'Reward Item': { hi: 'पुरस्कार आइटम', pa: 'ਇਨਾਮ ਆਈਟਮ' },
  'All Winners': { hi: 'सभी विजेता', pa: 'ਸਾਰੇ ਜੇਤੂ' },
  'Approving...': { hi: 'स्वीकृत हो रहा है...', pa: 'ਮਨਜ਼ੂਰ ਹੋ ਰਿਹਾ ਹੈ...' },
  'No winners found': { hi: 'कोई विजेता नहीं मिला', pa: 'ਕੋਈ ਜੇਤੂ ਨਹੀਂ ਮਿਲਿਆ' },
  'Search winner by associate name, ID, or claim ID...': { hi: 'सहयोगी नाम, आईडी या क्लेम आईडी से खोजें...', pa: 'ਸਹਿਯੋਗੀ ਨਾਮ, ਆਈਡੀ ਜਾਂ ਕਲੇਮ ਆਈਡੀ ਨਾਲ ਖੋਜੋ...' },
  'S.No': { hi: 'क्र.सं.', pa: 'ਲੜੀ ਨੰ.' },
  'Username': { hi: 'उपयोगकर्ता नाम', pa: 'ਵਰਤੋਂਕਾਰ ਨਾਮ' },
  'Payment Method': { hi: 'भुगतान विधि', pa: 'ਭੁਗਤਾਨ ਵਿਧੀ' },
  'Total Payout': { hi: 'कुल भुगतान', pa: 'ਕੁੱਲ ਭੁਗਤਾਨ' },
  'Withdrawal': { hi: 'निकासी', pa: 'ਨਿਕਾਸੀ' },
  'Balance Left': { hi: 'शेष राशि', pa: 'ਬਾਕੀ ਰਕਮ' },
  'TDS Cutout (5%)': { hi: 'टीडीएस कटौती (5%)', pa: 'ਟੀਡੀਐਸ ਕਟੌਤੀ (5%)' },
  'Processed': { hi: 'प्रोसेस किया गया', pa: 'ਪ੍ਰੋਸੈਸ ਕੀਤਾ' },
  'Pay': { hi: 'भुगतान करें', pa: 'ਭੁਗਤਾਨ ਕਰੋ' },
  'Website Contact & Support Queries': { hi: 'वेबसाइट संपर्क और सहायता पूछताछ', pa: 'ਵੈੱਬਸਾਈਟ ਸੰਪਰਕ ਅਤੇ ਸਹਾਇਤਾ ਪੁੱਛਗਿੱਛ' },
  'Inquiries submitted from the public Contact Us page (/contact).': { hi: 'सार्वजनिक संपर्क पृष्ठ (/contact) से सबमिट की गई पूछताछ।', pa: 'ਜਨਤਕ ਸੰਪਰਕ ਪੰਨੇ (/contact) ਤੋਂ ਭੇਜੀਆਂ ਗਈਆਂ ਪੁੱਛਗਿੱਛਾਂ।' },
  'Search by name, phone, email, category, or message...': { hi: 'नाम, फ़ोन, ईमेल, श्रेणी या संदेश से खोजें...', pa: 'ਨਾਮ, ਫ਼ੋਨ, ਈਮੇਲ, ਸ਼੍ਰੇਣੀ ਜਾਂ ਸੁਨੇਹੇ ਨਾਲ ਖੋਜੋ...' },
  'All Queries': { hi: 'सभी पूछताछ', pa: 'ਸਾਰੀਆਂ ਪੁੱਛਗਿੱਛਾਂ' },
  'In Progress': { hi: 'प्रगति पर', pa: 'ਪ੍ਰਗਤੀ ਅਧੀਨ' },
  'Resolved': { hi: 'हल हो गया', pa: 'ਹੱਲ ਹੋ ਗਿਆ' },
  'Sender': { hi: 'प्रेषक', pa: 'ਭੇਜਣ ਵਾਲਾ' },
  'Contact Details': { hi: 'संपर्क विवरण', pa: 'ਸੰਪਰਕ ਵੇਰਵੇ' },
  'Message': { hi: 'संदेश', pa: 'ਸੁਨੇਹਾ' },
  'No contact queries found': { hi: 'कोई संपर्क पूछताछ नहीं मिली', pa: 'ਕੋਈ ਸੰਪਰਕ ਪੁੱਛਗਿੱਛ ਨਹੀਂ ਮਿਲੀ' },
  'Queries submitted via the Contact Us form on the website will appear here.': { hi: 'वेबसाइट पर संपर्क फ़ॉर्म के माध्यम से सबमिट की गई पूछताछ यहाँ दिखाई देगी।', pa: 'ਵੈੱਬਸਾਈਟ ਦੇ ਸੰਪਰਕ ਫਾਰਮ ਰਾਹੀਂ ਭੇਜੀਆਂ ਗਈਆਂ ਪੁੱਛਗਿੱਛਾਂ ਇੱਥੇ ਦਿਖਾਈ ਦੇਣਗੀਆਂ।' },
  'SR. NO': { hi: 'क्र.सं.', pa: 'ਲੜੀ ਨੰ.' },
  'Ref ID': { hi: 'रेफ़रल आईडी', pa: 'ਰੈਫਰਲ ਆਈਡੀ' },
  'Start Tree from Super Administrator': { hi: 'सुपर एडमिन से ट्री शुरू करें', pa: 'ਸੁਪਰ ਐਡਮਿਨ ਤੋਂ ਟ੍ਰੀ ਸ਼ੁਰੂ ਕਰੋ' },
  'Start Tree from Super Admin': { hi: 'सुपर एडमिन से ट्री शुरू करें', pa: 'ਸੁਪਰ ਐਡਮਿਨ ਤੋਂ ਟ੍ਰੀ ਸ਼ੁਰੂ ਕਰੋ' },
  'Optional Starter Kit': { hi: 'वैकल्पिक स्टार्टर किट', pa: 'ਵਿਕਲਪਿਕ ਸਟਾਰਟਰ ਕਿੱਟ' },
  'Buy Product': { hi: 'प्रोडक्ट खरीदें', pa: 'ਪ੍ਰੋਡਕਟ ਖਰੀਦੋ' },
  'Selected': { hi: 'चयनित', pa: 'ਚੁਣਿਆ ਗਿਆ' },
  'Razorpay UPI': { hi: 'रेज़रपे यूपीआई', pa: 'ਰੇਜ਼ਰਪੇ ਯੂਪੀਆਈ' },
  'User account will remain Inactive until the Starter Kit is purchased. Check "Buy Product" above to buy and activate now.': {
    hi: 'जब तक स्टार्टर किट खरीदी नहीं जाती, यूज़र अकाउंट निष्क्रिय (Inactive) रहेगा। अभी खरीदने और सक्रिय करने के लिए ऊपर "प्रोडक्ट खरीदें" पर टिक करें।',
    pa: 'ਜਦੋਂ ਤੱਕ ਸਟਾਰਟਰ ਕਿੱਟ ਨਹੀਂ ਖਰੀਦੀ ਜਾਂਦੀ, ਯੂਜ਼ਰ ਖਾਤਾ ਅਕਿਰਿਆਸ਼ੀਲ (Inactive) ਰਹੇਗਾ। ਹੁਣੇ ਖਰੀਦਣ ਅਤੇ ਸਰਗਰਮ ਕਰਨ ਲਈ ਉੱਪਰ "ਪ੍ਰੋਡਕਟ ਖਰੀਦੋ" ਤੇ ਟਿੱਕ ਕਰੋ।'
  }
};
