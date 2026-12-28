// Capture static interface labels before account and service data arrives.
// Never translate arbitrary messages, names, form values, service data or IDs.
(() => {
  const labels = {
    'Referrals':'रेफरल','Share invite link':'लिंक शेयर करें','Invite a friend.':'दोस्त को बुलाएँ।',
    'Earn':'कमाएँ','Copy referral link':'रेफरल लिंक कॉपी करें',
    'Get ₹25 for every eligible ₹500 your friends add to their wallets.':'दोस्तों के हर ₹500 के योग्य वॉलेट टॉप-अप पर ₹25 पाएँ।',
    'top-up':'टॉप-अप','Awaiting first top-up':'पहले टॉप-अप का इंतज़ार है',
    'Invite link copied.':'लिंक कॉपी हो गया।','Select and copy your invite link.':'अपना लिंक चुनकर कॉपी करें।',
    'Claim':'इनाम लें','Claimed':'मिल गया','Earned':'कमाया',
    'more to reach the ₹100 payout minimum':'और मिलने पर ₹100 की न्यूनतम निकासी राशि पूरी होगी',
    'Minimum payout reached · ₹100':'न्यूनतम निकासी राशि पूरी हुई · ₹100',
    'Rate updated. Check the total before ordering.':'रेट बदला है। ऑर्डर करने से पहले कुल राशि जाँचें।',
    'Service unavailable. Choose another service.':'यह सर्विस उपलब्ध नहीं है। दूसरी सर्विस चुनें।',
    'Select a service':'सर्विस चुनें','Select a category':'कैटेगरी चुनें',
    'No orders yet':'अभी कोई ऑर्डर नहीं है','Your recent orders will appear here instantly.':'आपके हाल के ऑर्डर यहाँ दिखेंगे।',
    'Show less':'कम दिखाएँ','Show fewer':'कम दिखाएँ','Change':'बदलें','Change profile photo':'प्रोफ़ाइल फ़ोटो बदलें',
    'Choose profile photo':'प्रोफ़ाइल फ़ोटो चुनें','Wallet, balance hidden':'वॉलेट, बैलेंस छिपा है','Hide balance':'बैलेंस छिपाएँ','Show balance':'बैलेंस दिखाएँ',
    'UPI requires a 10-digit Indian mobile number.':'UPI के लिए 10 अंकों का भारतीय मोबाइल नंबर चाहिए।',
    'Enter a 10-digit Indian number starting with 6–9. For other countries, select Payoneer above.':'6 से 9 के बीच के अंक से शुरू होने वाला 10 अंकों का भारतीय नंबर डालें। दूसरे देशों के लिए ऊपर Payoneer चुनें।',
    'Enter a whole amount from ₹5 to ₹20,000.':'₹5 से ₹20,000 तक की राशि पूरे रुपये में डालें।',
    'Creating QR…':'QR बन रहा है…','Starting the server… please wait':'सर्वर शुरू हो रहा है… कृपया रुकें',
    'Loading top-ups…':'टॉप-अप लोड हो रहे हैं…','No top-ups recorded yet.':'अभी कोई टॉप-अप नहीं है।',
    'Couldn’t load your top-ups. Check your connection and try again.':'टॉप-अप लोड नहीं हुए। कनेक्शन जाँचें और फिर कोशिश करें।',
    'Top-up':'टॉप-अप','Expired':'समय खत्म','Failed':'असफल','Paid':'भुगतान हुआ','Credited':'पैसे जुड़ गए',

    'Filter notifications':'सूचनाएँ फ़िल्टर करें','Today':'आज','Yesterday':'कल','Earlier':'पहले',
    'Services':'सर्विस','Updates':'अपडेट','new notification':'नई सूचना','new notifications':'नई सूचनाएँ','New':'नई','Update':'अपडेट',
    'Special offer':'खास ऑफ़र','New service':'नई सर्विस','Service update':'सर्विस अपडेट',
    'Funds added':'पैसे जुड़ गए','Funds deducted':'पैसे कटे','Important':'ज़रूरी','Done':'पूरा हुआ',
    'New offer':'नया ऑफ़र','Offer ended':'ऑफ़र समाप्त','Welcome bonus':'वेलकम बोनस',
    'Close notification':'सूचना बंद करें','View wallet':'वॉलेट देखें','View services':'सर्विस देखें',
    'Could not load notifications.':'सूचनाएँ लोड नहीं हुईं।','Some updates are unavailable.':'कुछ अपडेट उपलब्ध नहीं हैं।',
    'Check your connection and try again.':'कनेक्शन जाँचें और फिर कोशिश करें।',
    'Wallet and service updates will appear here.':'वॉलेट और सर्विस के अपडेट यहाँ दिखेंगे।',
    'No notifications in this category':'इस श्रेणी में कोई सूचना नहीं है','Select All to see your other updates.':'बाकी अपडेट देखने के लिए सभी चुनें।',
    'All':'सभी', 'Filter categories by platform':'प्लैटफ़ॉर्म के हिसाब से कैटेगरी चुनें',
    'Loading tickets…':'टिकट लोड हो रहे हैं…','Loading your referrals…':'रेफरल लोड हो रहे हैं…','Loading your link…':'लिंक लोड हो रहा है…',
    'Your friend creates an account through your invite.':'आपका दोस्त आपके लिंक से अकाउंट बनाता है।',
    'A verified ₹500 top-up earns you ₹25.':'₹500 का टॉप-अप सत्यापित होने पर आपको ₹25 मिलते हैं।',
    'Open Rewards to claim. Minimum payout ₹100.':'इनाम लेने के लिए इनाम खोलें। कम से कम ₹100 निकाल सकते हैं।',
    'Minimum payout ₹100':'न्यूनतम निकासी ₹100','Referral rewards':'रेफरल इनाम','Friends who joined through your invite':'आपके लिंक से जुड़े दोस्त',
    'Load more referrals':'और रेफरल देखें','and':'और','Instant':'तुरंत','Selected for you':'आपके लिए चुना गया',
    '01 · Referral commission':'01 · रेफरल कमीशन','02 · Claiming rewards':'02 · इनाम कैसे लें','03 · Minimum payout':'03 · न्यूनतम निकासी',
    '04 · Pending rewards':'04 · लंबित इनाम','05 · Eligible referrals':'05 · योग्य रेफरल',
    'Earn 5% on eligible funds added by a friend who joins through your referral link. An eligible ₹500 top-up gives you ₹25.':'आपके लिंक से जुड़े दोस्त के योग्य टॉप-अप पर 5% मिलते हैं। ₹500 के योग्य टॉप-अप पर आपको ₹25 मिलते हैं।',
    'When a reward is ready, open Rewards and tap Claim beside that referral. The amount moves into your available balance. A reward can only be claimed once.':'इनाम तैयार होने पर इनाम सेक्शन खोलें और उस रेफरल के पास Claim दबाएँ। राशि आपके उपलब्ध बैलेंस में जुड़ जाएगी। हर इनाम सिर्फ़ एक बार लिया जा सकता है।',
    'Your available balance must reach ₹100 before you can request a payout. Individual rewards can be claimed before you reach this amount.':'निकासी के लिए उपलब्ध बैलेंस कम से कम ₹100 होना चाहिए। उससे पहले भी आप अलग-अलग इनाम ले सकते हैं।',
    'Joining alone does not earn a commission. A reward remains pending until an eligible top-up has been confirmed.':'सिर्फ़ अकाउंट बनाने पर कमीशन नहीं मिलता। योग्य टॉप-अप की पुष्टि होने तक इनाम लंबित रहता है।',
    'Your friend must create a new account using your invite. The invite must be recorded within 24 hours of signup and before their first payment or order. An account can have only one referrer. You cannot refer yourself. Free credits and promotional bonuses do not earn commission.':'दोस्त को आपके लिंक से नया अकाउंट बनाना होगा। साइनअप के 24 घंटे के भीतर और पहले भुगतान या ऑर्डर से पहले लिंक दर्ज होना चाहिए। हर अकाउंट का एक ही रेफरर हो सकता है। आप खुद को रेफर नहीं कर सकते। मुफ़्त क्रेडिट और प्रमोशनल बोनस पर कमीशन नहीं मिलता।',
    'Google Pay, PhonePe, Paytm and any UPI app':'Google Pay, PhonePe, Paytm या कोई भी UPI ऐप',
    'Chat on WhatsApp':'WhatsApp पर बात करें','Your balance is added after support confirms the payment.':'सहायता टीम के भुगतान की पुष्टि करने पर बैलेंस जुड़ जाएगा।',
    'You must accept the Terms & Conditions and Privacy Policy before paying.':'भुगतान से पहले नियम व शर्तें और गोपनीयता नीति स्वीकार करें।',
    'Verifying your payment...':'भुगतान की जाँच हो रही है…','Please wait a moment':'कृपया रुकें','Funds Added':'पैसे जुड़ गए',
    'Verification Failed':'सत्यापन नहीं हुआ','Check your UTR & amount, then try again.':'UTR और राशि जाँचकर दोबारा कोशिश करें।','Try Again':'फिर से कोशिश करें',
    'View details':'विवरण देखें','No notifications yet':'अभी कोई सूचना नहीं है','No matching orders':'कोई ऑर्डर मेल नहीं खाता','No orders found':'कोई ऑर्डर नहीं मिला',
    'No tickets yet. Choose New ticket to get help.':'अभी कोई टिकट नहीं है। मदद के लिए नया टिकट चुनें।',
    'Order details':'ऑर्डर की जानकारी','Qty':'मात्रा','Total quantity':'कुल मात्रा','Price':'कीमत','Delivered':'डिलीवर हुए',
    'Ordered':'ऑर्डर का समय','Per run':'हर राउंड','Interval':'अंतराल','Start count':'शुरुआती संख्या','Remaining':'बाकी',
    'No rewards yet. Invite a friend to get started.':'अभी कोई इनाम नहीं है। शुरुआत के लिए दोस्त को बुलाएँ।',
    'Your invited friends will appear here.':'आपके लिंक से जुड़े दोस्त यहाँ दिखेंगे।',
    'New Order':'नया ऑर्डर','Orders':'ऑर्डर','Support':'सहायता','Account':'अकाउंट','Menu':'मेन्यू',
    'Back':'वापस','Close':'बंद करें','Dashboard':'डैशबोर्ड','Notifications':'सूचनाएँ','Admin Panel':'एडमिन पैनल',
    'Privacy Policy':'गोपनीयता नीति','Terms':'शर्तें','Refund Policy':'रिफंड नीति','Cancellation':'रद्द करने की नीति',
    'About':'हमारे बारे में','Contact':'संपर्क','Add funds':'पैसे जोड़ें','Add Funds':'पैसे जोड़ें',
    'Wallet':'वॉलेट','Wallet balance':'वॉलेट बैलेंस','Mass Order':'बल्क ऑर्डर','Search services or ID':'सर्विस या आईडी खोजें',
    'Category':'कैटेगरी','Service':'सर्विस','Delivery details':'डिलीवरी की जानकारी','Start Time':'शुरुआत',
    'Speed':'स्पीड','Refill':'रिफिल','Cancel':'रद्द करें','Drop':'ड्रॉप','Quality':'क्वालिटी','Link requirements':'लिंक के लिए ज़रूरी बातें',
    'Link':'लिंक','Paste your link':'अपना लिंक पेस्ट करें','Quantity':'मात्रा','Custom Comments':'अपने कमेंट',
    'Runs':'राउंड','Number of Runs':'राउंड की संख्या','Interval (minutes)':'अंतराल (मिनट)','Total Quantity':'कुल मात्रा',
    'Delivery Time':'डिलीवरी का समय','I have read and agree to the':'मैंने पढ़कर स्वीकार की हैं','Terms & Conditions':'नियम व शर्तें',
    'TOTAL AMOUNT':'कुल राशि','Order':'ऑर्डर','PLACE ORDER':'ऑर्डर करें','Import from sheet':'शीट से जोड़ें',
    'Order placed':'ऑर्डर हो गया','Order ID':'ऑर्डर आईडी','Amount':'राशि','Status':'स्थिति','View Orders':'ऑर्डर देखें',
    'Continue Ordering':'अगला ऑर्डर करें','Insufficient Balance':'बैलेंस कम है','Please add funds to continue.':'आगे बढ़ने के लिए पैसे जोड़ें।',
    'Recent orders':'हाल के ऑर्डर','View all':'सभी देखें','Logout':'लॉग आउट','Sign Out':'लॉग आउट',
    'Are you sure you want to end this session?':'क्या आप लॉग आउट करना चाहते हैं?',
    'My Account':'मेरा अकाउंट','Profile photo':'प्रोफ़ाइल फ़ोटो','Add photo':'फ़ोटो जोड़ें','Date of birth':'जन्मतिथि',
    'Add date':'तारीख जोड़ें','Language':'भाषा','Colour':'रंग','Choose a new photo':'नई फ़ोटो चुनें',
    'We’ll surprise you on your birthday.':'आपके जन्मदिन पर हम आपको एक सरप्राइज़ देंगे।',
    'Remove photo':'फ़ोटो हटाएँ','Crop photo':'फ़ोटो काटें','Rotate':'घुमाएँ','Reset':'रीसेट करें','Save photo':'फ़ोटो सेव करें',
    'Drag to move · Pinch or slide to zoom':'खिसकाने के लिए ड्रैग करें · ज़ूम के लिए पिंच करें या स्लाइडर चलाएँ',
    'Choose your date of birth':'जन्मतिथि चुनें','Save date':'तारीख सेव करें','Remove date':'तारीख हटाएँ',
    'Change password':'पासवर्ड बदलें',"You'll be logged out after updating it.":'पासवर्ड बदलने पर आप लॉग आउट हो जाएँगे।',
    'Current password':'मौजूदा पासवर्ड','New password':'नया पासवर्ड','Confirm new password':'नया पासवर्ड दोहराएँ',
    'Update password':'पासवर्ड बदलें','At least 6 characters':'कम से कम 6 अक्षर',
    'Track your':'अपने ऑर्डर','orders':'ट्रैक करें','Search by order ID, service or link':'ऑर्डर आईडी, सर्विस या लिंक खोजें',
    'Order history':'पिछले ऑर्डर','All Orders':'सभी ऑर्डर','Processing':'जारी','Completed':'पूरे हुए','Cancelled':'रद्द',
    'Pending':'लंबित','Loading orders...':'ऑर्डर लोड हो रहे हैं…','Search orders':'ऑर्डर खोजें','Clear search':'खोज हटाएँ',
    'How can we':'हम कैसे','help you?':'मदद करें?','Quick help':'तुरंत मदद','New ticket':'नया टिकट',
    'Refill, cancel or refund':'रिफिल, रद्द या रिफंड','Payments':'भुगतान','Payment not added':'पैसे नहीं जुड़े',
    'Search help or enter an order ID':'मदद खोजें या ऑर्डर आईडी डालें','My tickets':'मेरे टिकट','Common questions':'आम सवाल',
    'How do I track my order?':'अपना ऑर्डर कैसे ट्रैक करूँ?', 'Open':'खोलें',
    ', search by order ID and select View details to check the latest status and remaining quantity.':', आईडी से ऑर्डर खोजें और स्थिति व बाकी मात्रा देखने के लिए View details चुनें।',
    'Why hasn’t my wallet balance updated?':'मेरा वॉलेट बैलेंस अपडेट क्यों नहीं हुआ?',
    'If you paid but the balance is missing, do not pay again. Choose Payments above and include your transaction reference and amount.':'अगर भुगतान हो चुका है तो दोबारा भुगतान न करें। ऊपर भुगतान चुनें और ट्रांज़ैक्शन रेफ़रेंस व राशि बताएं।',
    'How do I request a refill?':'रिफिल के लिए कैसे अनुरोध करूँ?', 'Open the order in':'अपना ऑर्डर खोलें',
    '. If Refill is available, select it there. Otherwise, choose Orders above and include your order ID so support can check eligibility.': '। रिफिल उपलब्ध हो तो उसे चुनें। वरना ऊपर ऑर्डर चुनें और जाँच के लिए ऑर्डर आईडी भेजें।',
    'Select category':'कैटेगरी चुनें','Issue':'समस्या','Select issue':'समस्या चुनें','Message':'मैसेज',
    'Describe your issue clearly':'समस्या विस्तार से लिखें','Create ticket':'टिकट बनाएँ','Reply':'जवाब दें','Type a message...':'मैसेज लिखें…',
    'Close ticket':'टिकट बंद करें','This ticket is closed.':'यह टिकट बंद है।','Conversation':'बातचीत','Send message':'मैसेज भेजें',
    'How to pay':'भुगतान कैसे करें','Available Balance':'उपलब्ध बैलेंस','Statement':'स्टेटमेंट','Select payment method':'भुगतान का तरीका चुनें',
    'Quick amount':'राशि चुनें','Show all':'सभी देखें','Amount (₹)':'राशि (₹)','Mobile number':'मोबाइल नंबर','10-digit mobile number':'10 अंकों का मोबाइल नंबर',
    'Scan the QR with any UPI app after you tap Pay.':'भुगतान बटन दबाने के बाद किसी भी UPI ऐप से QR स्कैन करें।',
    'Pay':'भुगतान करें','Paid but balance not added? Verify with UTR':'बैलेंस नहीं बढ़ा? UTR से जाँचें',
    'UTR Number':'UTR नंबर','Enter your UTR number':'UTR नंबर डालें','Amount Paid (₹)':'भुगतान की राशि (₹)',
    'Enter amount you paid':'भुगतान की राशि डालें','Verify Payment':'भुगतान जाँचें','Wallet top-ups':'वॉलेट में जोड़े गए पैसे',
    'Show more':'और देखें','Paid but not credited?':'भुगतान के बाद भी पैसे नहीं जुड़े?',
    'Don’t pay again. Share your payment reference with support.':'दोबारा भुगतान न करें। सहायता टीम को पेमेंट रेफ़रेंस भेजें।',
    'Contact support →':'सहायता लें →','Get help':'मदद लें','Payment summary':'भुगतान की जानकारी','Wallet top-up':'वॉलेट में पैसे जोड़ें',
    'Payment method':'भुगतान का तरीका','Checking payment status…':'भुगतान की जाँच हो रही है…','Scan to pay':'स्कैन करके भुगतान करें',
    'Time left to pay':'भुगतान के लिए बचा समय','Use any UPI app to pay the exact amount shown. Return here after paying.':'किसी भी UPI ऐप से दिखाई गई पूरी राशि का भुगतान करें और यहाँ वापस आएँ।',
    'Waiting for payment. We’ll update this page.':'भुगतान का इंतज़ार है। यह पेज खुद अपडेट होगा।',
    'Check payment status':'भुगतान जाँचें','Cancel payment':'भुगतान रद्द करें','Cancel this payment?':'यह भुगतान रद्द करें?',
    'If you already paid, keep waiting while we check the payment. Only cancel if you haven’t paid.':'भुगतान कर चुके हैं तो जाँच होने तक रुकें। केवल भुगतान न करने पर रद्द करें।',
    'Leave wallet?':'वॉलेट से बाहर जाएँ?', 'Go back to your dashboard?':'अपने डैशबोर्ड पर वापस जाएँ?',
    'Stay here':'यहीं रहें', 'Go to dashboard':'डैशबोर्ड पर जाएँ',
    'Keep waiting':'इंतज़ार करें','Yes, cancel payment':'हाँ, भुगतान रद्द करें','Try again':'फिर से कोशिश करें','Continue':'आगे बढ़ें',
    'Refer & Earn':'रेफर करें और कमाएँ','Refer & earn':'रेफर करें और कमाएँ','Rewards':'इनाम','Invite your friends':'दोस्तों को बुलाएँ',
    'Your referral link':'आपका रेफरल लिंक','Copy invite link':'लिंक कॉपी करें','How it works':'कैसे काम करता है',
    'Track rewards from eligible wallet top-ups.':'योग्य वॉलेट टॉप-अप से मिले इनाम देखें।',
    'Share your link':'लिंक शेयर करें','They add funds':'दोस्त पैसे जोड़ें','Claim your reward':'इनाम लें','Your rewards':'आपके इनाम',
    'Total earned':'कुल कमाई','Available balance':'उपलब्ध बैलेंस','Your referrals':'आपके रेफरल','Terms & conditions':'नियम और शर्तें',
    'Invites':'निमंत्रण','Referral':'रेफरल','FAQ':'सवाल','Recent notifications':'हाल की सूचनाएँ','Loading notifications…':'सूचनाएँ लोड हो रही हैं…',
    'Back to dashboard':'डैशबोर्ड पर वापस जाएँ'
  };
  window.gxLabel = text => document.documentElement.lang === 'hi' && Object.hasOwn(labels, text) ? labels[text] : text;
  const entries = [];
  function record(node, key) {
    const original = node[key];
    const text = original.trim();
    if (Object.hasOwn(labels, text)) entries.push({ node, key, original, hi:original.replace(text, labels[text]) });
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement && !node.parentElement.closest('script,style,textarea,option,svg,#userName,#popupUsername,#menuUsername,#maUsername,#maEmailDetail,#menuEmail,#catLabel,#svcLabel,.material-symbols-outlined,[contenteditable]')) record(node, 'data');
  }
  for (const el of document.querySelectorAll('[placeholder],[aria-label]')) {
    for (const name of ['placeholder','aria-label']) {
      const attr = el.getAttributeNode(name);
      if (attr) record(attr, 'value');
    }
  }
  window.gxHindi = enabled => {
    for (const { node, key, original, hi } of entries) {
      if (node[key] === (enabled ? original : hi)) node[key] = enabled ? hi : original;
    }
    // Only translate explicitly marked UI labels, never customer or service content.
    for (const el of document.querySelectorAll('[data-gx-label]')) el.textContent = gxLabel(el.dataset.gxLabel);
    window.dispatchEvent(new Event('gx-language'));
  };
})();
