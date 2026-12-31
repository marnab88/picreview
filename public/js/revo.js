/* Revo, the Picreview website assistant.
 * Talks to /api/revo (Claude) when it is set up, and answers from the built-in
 * guide below when it is not, so the chat always works.
 */
(function () {
  'use strict';
  var CFG = window.PICREVIEW_CONFIG || {};
  var WA = CFG.whatsapp || '';
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  var T = {
    en: { ask: 'Ask Revo', sub: 'Picreview assistant · online', hello: 'Namaste! I’m Revo 👋', helloSub: 'Want more Google reviews? I can show you how in 1 minute.',
      welcome: 'Namaste! I’m Revo, Picreview’s assistant. I can explain how we get you more Google reviews and followers, show you a live demo, or check your website’s SEO. What would you like to know?',
      chips: ['How does it work?', 'Plans & pricing', 'Which languages?', 'Free website SEO check', 'Book a demo'], placeholder: 'Type in any language…', send: 'Send', close: 'Close chat',
      a: { demo: '▶ Try the demo', seo: '✦ Check my website', lead: 'Book a free demo', whatsapp: 'Chat on WhatsApp', pricing: 'See plans', contact: 'Contact page' },
      leadTitle: 'Book a free 15-minute demo', leadName: 'Your name', leadPhone: 'Phone / WhatsApp', leadBiz: 'Business name', leadCity: 'City', leadType: 'Type of business', leadSend: 'Request a call', leadErr: 'Please enter your name and a 10-digit phone number.',
      leadOk: 'Thank you, {n}! Our team will call you soon. Meanwhile, you can try the demo.', leadWa: 'Opening WhatsApp so you can send this to our team…', types: ['Restaurant / cafe', 'Salon / spa', 'Clinic / doctor', 'Retail shop', 'Gym', 'Hotel / homestay', 'Other'],
      oops: 'Sorry, I couldn’t answer just now. You can chat with our team on WhatsApp.', foot: 'Revo is an AI assistant and can make mistakes. Don’t share passwords or card details.' },
    hi: { ask: 'Revo से पूछें', sub: 'Picreview असिस्टेंट · ऑनलाइन', hello: 'नमस्ते! मैं Revo हूँ 👋', helloSub: 'ज़्यादा Google रिव्यू चाहिए? मैं 1 मिनट में दिखा सकता हूँ।',
      welcome: 'नमस्ते! मैं Revo हूँ, Picreview का असिस्टेंट। मैं बता सकता हूँ कि हम आपको ज़्यादा Google रिव्यू और फ़ॉलोअर्स कैसे दिलाते हैं, लाइव डेमो दिखा सकता हूँ, या आपकी वेबसाइट का SEO जाँच सकता हूँ। आप क्या जानना चाहेंगे?',
      chips: ['यह कैसे काम करता है?', 'प्लान और कीमत', 'कौन-सी भाषाएँ?', 'मुफ़्त वेबसाइट SEO जाँच', 'डेमो बुक करें'], placeholder: 'किसी भी भाषा में लिखें…', send: 'भेजें', close: 'चैट बंद करें',
      a: { demo: '▶ डेमो आज़माएँ', seo: '✦ मेरी वेबसाइट जाँचें', lead: 'मुफ़्त डेमो बुक करें', whatsapp: 'WhatsApp पर बात करें', pricing: 'प्लान देखें', contact: 'संपर्क पेज' },
      leadTitle: '15 मिनट का मुफ़्त डेमो बुक करें', leadName: 'आपका नाम', leadPhone: 'फ़ोन / WhatsApp', leadBiz: 'व्यवसाय का नाम', leadCity: 'शहर', leadType: 'व्यवसाय का प्रकार', leadSend: 'कॉल का अनुरोध करें', leadErr: 'कृपया अपना नाम और 10 अंकों का फ़ोन नंबर डालें।',
      leadOk: 'धन्यवाद, {n}! हमारी टीम जल्द आपको कॉल करेगी। तब तक आप डेमो आज़मा सकते हैं।', leadWa: 'WhatsApp खुल रहा है ताकि आप यह हमारी टीम को भेज सकें…', types: ['रेस्टोरेंट / कैफ़े', 'सैलून / स्पा', 'क्लिनिक / डॉक्टर', 'रिटेल दुकान', 'जिम', 'होटल / होमस्टे', 'अन्य'],
      oops: 'माफ़ कीजिए, अभी जवाब नहीं दे पाया। आप WhatsApp पर हमारी टीम से बात कर सकते हैं।', foot: 'Revo एक AI असिस्टेंट है और गलती कर सकता है। पासवर्ड या कार्ड की जानकारी साझा न करें।' },
    or: { ask: 'Revo କୁ ପଚାରନ୍ତୁ', sub: 'Picreview ସହାୟକ · ଅନଲାଇନ୍', hello: 'ନମସ୍କାର! ମୁଁ Revo 👋', helloSub: 'ଅଧିକ Google ରିଭ୍ୟୁ ଚାହାଁନ୍ତି? 1 ମିନିଟରେ ଦେଖାଇପାରିବି।',
      welcome: 'ନମସ୍କାର! ମୁଁ Revo, Picreview ର ସହାୟକ। ଆମେ କିପରି ଅଧିକ Google ରିଭ୍ୟୁ ଓ ଫଲୋଅର୍ସ ଆଣିଦେଉ ବୁଝାଇପାରିବି, ଲାଇଭ୍ ଡେମୋ ଦେଖାଇପାରିବି, କିମ୍ବା ଆପଣଙ୍କ ୱେବସାଇଟ୍‌ର SEO ଯାଞ୍ଚ କରିପାରିବି। ଆପଣ କ’ଣ ଜାଣିବାକୁ ଚାହାଁନ୍ତି?',
      chips: ['ଏହା କିପରି କାମ କରେ?', 'ପ୍ଲାନ୍ ଓ ମୂଲ୍ୟ', 'କେଉଁ ଭାଷା?', 'ମାଗଣା ୱେବସାଇଟ୍ SEO ଯାଞ୍ଚ', 'ଡେମୋ ବୁକ୍ କରନ୍ତୁ'], placeholder: 'ଯେକୌଣସି ଭାଷାରେ ଲେଖନ୍ତୁ…', send: 'ପଠାନ୍ତୁ', close: 'ଚାଟ୍ ବନ୍ଦ କରନ୍ତୁ',
      a: { demo: '▶ ଡେମୋ ଚେଷ୍ଟା କରନ୍ତୁ', seo: '✦ ମୋ ୱେବସାଇଟ୍ ଯାଞ୍ଚ', lead: 'ମାଗଣା ଡେମୋ ବୁକ୍', whatsapp: 'WhatsApp ରେ କଥା ହୁଅନ୍ତୁ', pricing: 'ପ୍ଲାନ୍ ଦେଖନ୍ତୁ', contact: 'ଯୋଗାଯୋଗ ପେଜ୍' },
      leadTitle: '15 ମିନିଟର ମାଗଣା ଡେମୋ ବୁକ୍ କରନ୍ତୁ', leadName: 'ଆପଣଙ୍କ ନାମ', leadPhone: 'ଫୋନ୍ / WhatsApp', leadBiz: 'ବ୍ୟବସାୟର ନାମ', leadCity: 'ସହର', leadType: 'ବ୍ୟବସାୟର ପ୍ରକାର', leadSend: 'କଲ୍ ଅନୁରୋଧ କରନ୍ତୁ', leadErr: 'ଦୟାକରି ନାମ ଓ 10 ଅଙ୍କର ଫୋନ୍ ନମ୍ବର ଦିଅନ୍ତୁ।',
      leadOk: 'ଧନ୍ୟବାଦ, {n}! ଆମ ଟିମ୍ ଶୀଘ୍ର କଲ୍ କରିବେ। ସେପର୍ଯ୍ୟନ୍ତ ଡେମୋ ଚେଷ୍ଟା କରନ୍ତୁ।', leadWa: 'WhatsApp ଖୋଲୁଛି, ଯେପରି ଆପଣ ଏହା ଆମ ଟିମ୍‌କୁ ପଠାଇପାରିବେ…', types: ['ରେଷ୍ଟୁରାଣ୍ଟ / କାଫେ', 'ସେଲୁନ୍ / ସ୍ପା', 'କ୍ଲିନିକ୍ / ଡାକ୍ତର', 'ରିଟେଲ୍ ଦୋକାନ', 'ଜିମ୍', 'ହୋଟେଲ୍ / ହୋମଷ୍ଟେ', 'ଅନ୍ୟ'],
      oops: 'ଦୁଃଖିତ, ଏବେ ଉତ୍ତର ଦେଇପାରିଲି ନାହିଁ। WhatsApp ରେ ଆମ ଟିମ୍ ସହ କଥା ହୁଅନ୍ତୁ।', foot: 'Revo ଏକ AI ସହାୟକ, ଭୁଲ କରିପାରେ। ପାସୱାର୍ଡ କିମ୍ବା କାର୍ଡ ବିବରଣୀ ଦିଅନ୍ତୁ ନାହିଁ।' }
  };

  /* Built-in answers (used when the AI is not connected or unreachable). */
  var GUIDE = [
    { id: 'greet', k: ['hi', 'hello', 'hey', 'namaste', 'namaskar', 'नमस्ते', 'नमस्कार', 'ନମସ୍କାର', 'helo', 'good morning'],
      en: 'Namaste! 😊 I can explain how Picreview works, share plans, show the live demo, or check your website. What’s your business?',
      hi: 'नमस्ते! 😊 मैं बता सकता हूँ कि Picreview कैसे काम करता है, प्लान बता सकता हूँ, लाइव डेमो दिखा सकता हूँ या आपकी वेबसाइट जाँच सकता हूँ। आपका व्यवसाय क्या है?',
      or: 'ନମସ୍କାର! 😊 Picreview କିପରି କାମ କରେ, ପ୍ଲାନ୍, ଲାଇଭ୍ ଡେମୋ କିମ୍ବା ୱେବସାଇଟ୍ ଯାଞ୍ଚ, ମୁଁ ସାହାଯ୍ୟ କରିପାରିବି। ଆପଣଙ୍କ ବ୍ୟବସାୟ କ’ଣ?', acts: ['demo'] },
    { id: 'policy', k: ['fake', 'buy review', 'negative', 'remove review', 'delete review', 'bad review', 'filter', 'नकली', 'फ़र्ज़ी', 'खराब रिव्यू', 'ନକଲି', 'ଖରାପ ରିଭ୍ୟୁ'],
      en: 'Picreview only helps real customers post their own reviews. We never write, buy or fake reviews, and we don’t hide unhappy customers, because that breaks Google’s rules. For a bad review, Revo helps you write a calm, helpful reply in the customer’s language.',
      hi: 'Picreview सिर्फ़ असली ग्राहकों को उनका अपना रिव्यू लिखने में मदद करता है। हम कभी नकली या ख़रीदे हुए रिव्यू नहीं लिखते और नाराज़ ग्राहकों को छिपाते नहीं, क्योंकि यह Google के नियमों के ख़िलाफ़ है। खराब रिव्यू पर Revo ग्राहक की भाषा में शांत और मददगार जवाब लिखने में मदद करता है।',
      or: 'Picreview କେବଳ ପ୍ରକୃତ ଗ୍ରାହକଙ୍କୁ ନିଜ ରିଭ୍ୟୁ ଲେଖିବାରେ ସାହାଯ୍ୟ କରେ। ଆମେ କେବେ ନକଲି ରିଭ୍ୟୁ ଲେଖୁନାହୁଁ କି ଅସନ୍ତୁଷ୍ଟ ଗ୍ରାହକଙ୍କୁ ଲୁଚାଉନାହୁଁ, କାରଣ ଏହା Google ନିୟମ ବିରୁଦ୍ଧ। ଖରାପ ରିଭ୍ୟୁରେ Revo ଗ୍ରାହକଙ୍କ ଭାଷାରେ ଶାନ୍ତ ଉତ୍ତର ଲେଖିବାରେ ସାହାଯ୍ୟ କରେ।', acts: ['demo'] },
    { id: 'price', k: ['price', 'pricing', 'cost', 'plan', 'charge', 'fee', 'rate', 'kitna', 'kitne', 'paisa', 'daam', 'कीमत', 'दाम', 'प्लान', 'चार्ज', 'कितना', 'मूल्य', 'ମୂଲ୍ୟ', 'ଦାମ', 'ପ୍ଲାନ୍', 'କେତେ'],
      en: 'Plans depend on how many locations you run: Starter (1), Growth (2–5), Multi-location (6–25) and Enterprise (26+). Every plan starts free, with no card needed. Share a few details and our team will send the right price for you.',
      hi: 'प्लान आपकी लोकेशन की संख्या पर निर्भर करते हैं: Starter (1), Growth (2–5), Multi-location (6–25) और Enterprise (26+)। हर प्लान मुफ़्त शुरू होता है, कार्ड की ज़रूरत नहीं। थोड़ी जानकारी दें, हमारी टीम आपके लिए सही कीमत भेजेगी।',
      or: 'ପ୍ଲାନ୍ ଆପଣଙ୍କ ଲୋକେସନ୍ ସଂଖ୍ୟା ଉପରେ ନିର୍ଭର କରେ: Starter (1), Growth (2–5), Multi-location (6–25) ଓ Enterprise (26+)। ପ୍ରତ୍ୟେକ ପ୍ଲାନ୍ ମାଗଣାରେ ଆରମ୍ଭ, କାର୍ଡ ଦରକାର ନାହିଁ। କିଛି ବିବରଣୀ ଦିଅନ୍ତୁ, ଆମ ଟିମ୍ ଠିକ୍ ମୂଲ୍ୟ ପଠାଇବେ।', acts: ['lead', 'pricing'] },
    { id: 'seo', k: ['seo', 'website', 'site', 'keyword', 'ranking', 'rank', 'google search', 'वेबसाइट', 'कीवर्ड', 'ୱେବସାଇଟ୍', 'କୀୱାର୍ଡ'],
      en: 'Our AI Website Check looks at your site and shows an SEO score, the keywords people search near you, the main problems, and ready-to-use fixes for your title, description and headings. You can try it on our demo page.',
      hi: 'हमारी AI वेबसाइट जाँच आपकी साइट देखकर SEO स्कोर, आपके आसपास खोजे जाने वाले कीवर्ड, मुख्य समस्याएँ और टाइटल, डिस्क्रिप्शन व हेडिंग के लिए तैयार सुधार दिखाती है। आप इसे डेमो पेज पर आज़मा सकते हैं।',
      or: 'ଆମ AI ୱେବସାଇଟ୍ ଯାଞ୍ଚ ଆପଣଙ୍କ ସାଇଟ୍ ଦେଖି SEO ସ୍କୋର୍, ଆଖପାଖ ଲୋକେ ଖୋଜୁଥିବା କୀୱାର୍ଡ, ମୁଖ୍ୟ ସମସ୍ୟା ଓ ଟାଇଟଲ୍, ବିବରଣୀ ଓ ହେଡିଂ ପାଇଁ ପ୍ରସ୍ତୁତ ସୁଧାର ଦେଖାଏ। ଡେମୋ ପେଜରେ ଚେଷ୍ଟା କରନ୍ତୁ।', acts: ['seo'] },
    { id: 'lang', k: ['language', 'languages', 'bhasha', 'hindi', 'odia', 'oriya', 'tamil', 'telugu', 'bengali', 'bangla', 'marathi', 'gujarati', 'kannada', 'malayalam', 'punjabi', 'urdu', 'भाषा', 'ଭାଷା'],
      en: 'Customers can write reviews in all 22 official Indian languages plus English: Hindi, Odia, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Urdu and more. Revo also drafts your reply in the same language.',
      hi: 'ग्राहक सभी 22 भारतीय भाषाओं और English में रिव्यू लिख सकते हैं: हिंदी, ओड़िया, बांग्ला, तमिल, तेलुगु, मराठी, गुजराती, कन्नड़, मलयालम, पंजाबी, उर्दू और भी। Revo आपका जवाब भी उसी भाषा में लिखता है।',
      or: 'ଗ୍ରାହକ ସମସ୍ତ 22ଟି ଭାରତୀୟ ଭାଷା ଓ English ରେ ରିଭ୍ୟୁ ଲେଖିପାରିବେ: ଓଡ଼ିଆ, ହିନ୍ଦୀ, ବଙ୍ଗଳା, ତାମିଲ୍, ତେଲୁଗୁ, ମରାଠୀ, ଗୁଜରାଟୀ ଆଦି। Revo ଉତ୍ତର ମଧ୍ୟ ସେହି ଭାଷାରେ ଲେଖେ।', acts: ['demo'] },
    { id: 'demo', k: ['demo', 'try', 'trial', 'simulator', 'test', 'show me', 'डेमो', 'ट्रायल', 'ଡେମୋ'],
      en: 'You can try everything yourself on our demo page: be a customer and post a review, reply with Revo, see the owner dashboard, and run the AI website check. Or book a free 15-minute demo call with our team.',
      hi: 'आप डेमो पेज पर सब कुछ खुद आज़मा सकते हैं: ग्राहक बनकर रिव्यू दें, Revo से जवाब दें, मालिक का डैशबोर्ड देखें और AI वेबसाइट जाँच चलाएँ। या हमारी टीम के साथ 15 मिनट का मुफ़्त डेमो कॉल बुक करें।',
      or: 'ଡେମୋ ପେଜରେ ସବୁକିଛି ନିଜେ ଚେଷ୍ଟା କରନ୍ତୁ: ଗ୍ରାହକ ହୋଇ ରିଭ୍ୟୁ ଦିଅନ୍ତୁ, Revo ସହ ଉତ୍ତର ଦିଅନ୍ତୁ, ମାଲିକ ଡ୍ୟାସବୋର୍ଡ ଦେଖନ୍ତୁ ଓ AI ୱେବସାଇଟ୍ ଯାଞ୍ଚ କରନ୍ତୁ। କିମ୍ବା 15 ମିନିଟର ମାଗଣା ଡେମୋ କଲ୍ ବୁକ୍ କରନ୍ତୁ।', acts: ['demo', 'lead'] },
    { id: 'contact', k: ['call', 'whatsapp', 'contact', 'talk', 'phone', 'number', 'human', 'person', 'team', 'sales', 'email', 'संपर्क', 'सम्पर्क', 'फ़ोन', 'बात', 'ଯୋଗାଯୋଗ', 'ଫୋନ୍', 'କଥା'],
      en: 'Happy to connect you with our team. Leave your number for a call back, or chat with us on WhatsApp.',
      hi: 'हम आपको टीम से जोड़ देंगे। कॉल बैक के लिए अपना नंबर छोड़ें, या WhatsApp पर बात करें।',
      or: 'ଆମ ଟିମ୍ ସହ ଯୋଡ଼ିଦେବି। କଲ୍ ବ୍ୟାକ୍ ପାଇଁ ନମ୍ବର ଦିଅନ୍ତୁ, କିମ୍ବା WhatsApp ରେ କଥା ହୁଅନ୍ତୁ।', acts: ['lead', 'whatsapp'] },
    { id: 'follow', k: ['instagram', 'facebook', 'follow', 'follower', 'social', 'insta', 'फ़ॉलो', 'फॉलोअर', 'ଫଲୋ'],
      en: 'Right after a customer posts their review, Picreview suggests following your Instagram and Facebook pages, so they keep seeing your offers. Most businesses grow followers and reviews together this way.',
      hi: 'ग्राहक के रिव्यू पोस्ट करते ही Picreview आपके Instagram और Facebook पेज फ़ॉलो करने का सुझाव देता है, ताकि वे आपके ऑफ़र देखते रहें। इस तरह रिव्यू और फ़ॉलोअर्स दोनों साथ बढ़ते हैं।',
      or: 'ଗ୍ରାହକ ରିଭ୍ୟୁ ପୋଷ୍ଟ କରିବା ପରେ Picreview ଆପଣଙ୍କ Instagram ଓ Facebook ପେଜ୍ ଫଲୋ କରିବାକୁ କହେ, ଯେପରି ସେମାନେ ଅଫର୍ ଦେଖୁଥିବେ। ଏହିପରି ରିଭ୍ୟୁ ଓ ଫଲୋଅର୍ସ ଏକାଠି ବଢ଼େ।', acts: ['demo'] },
    { id: 'reply', k: ['reply', 'respond', 'response', 'answer review', 'जवाब', 'रिप्लाई', 'ଉତ୍ତର'],
      en: 'Revo drafts a polite reply to each Google review in the customer’s own language. You can pick the tone, edit it, and approve it before it’s published.',
      hi: 'Revo हर Google रिव्यू का विनम्र जवाब ग्राहक की अपनी भाषा में तैयार करता है। आप टोन चुन सकते हैं, बदल सकते हैं और पब्लिश से पहले मंज़ूर करते हैं।',
      or: 'Revo ପ୍ରତ୍ୟେକ Google ରିଭ୍ୟୁର ଭଦ୍ର ଉତ୍ତର ଗ୍ରାହକଙ୍କ ଭାଷାରେ ପ୍ରସ୍ତୁତ କରେ। ଆପଣ ଟୋନ୍ ବାଛି, ବଦଳାଇ, ପବ୍ଲିସ୍ ପୂର୍ବରୁ ଅନୁମୋଦନ କରନ୍ତି।', acts: ['demo'] },
    { id: 'setup', k: ['qr', 'nfc', 'stand', 'card', 'setup', 'set up', 'install', 'start', 'how long', 'स्टैंड', 'कार्ड', 'सेटअप', 'ଷ୍ଟାଣ୍ଡ', 'କାର୍ଡ'],
      en: 'Setup takes about 10 minutes. We link your Google Business Profile, then you place QR stands or NFC tap cards at your counter, tables or reception. You can also send the review link on WhatsApp.',
      hi: 'सेटअप में लगभग 10 मिनट लगते हैं। हम आपकी Google Business Profile जोड़ते हैं, फिर आप काउंटर, टेबल या रिसेप्शन पर QR स्टैंड या NFC कार्ड रखते हैं। रिव्यू लिंक WhatsApp पर भी भेज सकते हैं।',
      or: 'ସେଟଅପ୍ ପାଇଁ ପ୍ରାୟ 10 ମିନିଟ୍ ଲାଗେ। ଆମେ ଆପଣଙ୍କ Google Business Profile ଯୋଡ଼ୁ, ତାପରେ କାଉଣ୍ଟର, ଟେବୁଲ୍ କିମ୍ବା ରିସେପ୍ସନରେ QR ଷ୍ଟାଣ୍ଡ ବା NFC କାର୍ଡ ରଖନ୍ତୁ। WhatsApp ରେ ମଧ୍ୟ ଲିଙ୍କ ପଠାଇପାରିବେ।', acts: ['lead'] },
    { id: 'industry', k: ['restaurant', 'cafe', 'hotel', 'salon', 'spa', 'parlour', 'clinic', 'doctor', 'hospital', 'gym', 'shop', 'store', 'retail', 'sweet', 'रेस्टोरेंट', 'होटल', 'सैलून', 'क्लिनिक', 'दुकान', 'जिम', 'ରେଷ୍ଟୁରାଣ୍ଟ', 'ହୋଟେଲ୍', 'ଦୋକାନ', 'କ୍ଲିନିକ୍'],
      en: 'Yes, Picreview works great for that! Restaurants, salons, clinics, shops, gyms and hotels all use it. You can give each table, stylist or counter its own QR to see which brings the most reviews.',
      hi: 'हाँ, Picreview इसके लिए बढ़िया काम करता है! रेस्टोरेंट, सैलून, क्लिनिक, दुकानें, जिम और होटल सब इसका उपयोग करते हैं। हर टेबल, स्टाइलिस्ट या काउंटर का अलग QR रख सकते हैं।',
      or: 'ହଁ, Picreview ଏଥିପାଇଁ ବହୁତ ଭଲ! ରେଷ୍ଟୁରାଣ୍ଟ, ସେଲୁନ୍, କ୍ଲିନିକ୍, ଦୋକାନ, ଜିମ୍ ଓ ହୋଟେଲ୍ ସମସ୍ତେ ବ୍ୟବହାର କରନ୍ତି। ପ୍ରତ୍ୟେକ ଟେବୁଲ୍ ବା କାଉଣ୍ଟର ପାଇଁ ଅଲଗା QR ରଖିପାରିବେ।', acts: ['demo', 'lead'] },
    { id: 'how', k: ['how', 'work', 'works', 'what is', 'what does', 'kaise', 'kya hai', 'process', 'कैसे', 'क्या है', 'କିପରି', 'କ’ଣ'],
      en: 'It’s simple: 1) Your customer scans a QR stand or taps an NFC card. 2) They rate and write in their own language. 3) The review goes to your Google profile. 4) Revo suggests following your Instagram and Facebook. 5) You get a WhatsApp alert. 6) A dashboard shows your growth.',
      hi: 'बहुत आसान है: 1) ग्राहक QR स्टैंड स्कैन करता है या NFC कार्ड टैप करता है। 2) अपनी भाषा में रेटिंग और रिव्यू लिखता है। 3) रिव्यू आपकी Google प्रोफ़ाइल पर जाता है। 4) Revo Instagram और Facebook फ़ॉलो करने का सुझाव देता है। 5) आपको WhatsApp अलर्ट मिलता है। 6) डैशबोर्ड पर आपकी बढ़त दिखती है।',
      or: 'ବହୁତ ସହଜ: 1) ଗ୍ରାହକ QR ଷ୍ଟାଣ୍ଡ ସ୍କାନ୍ କରନ୍ତି ବା NFC କାର୍ଡ ଟ୍ୟାପ୍ କରନ୍ତି। 2) ନିଜ ଭାଷାରେ ରେଟିଂ ଓ ରିଭ୍ୟୁ ଲେଖନ୍ତି। 3) ରିଭ୍ୟୁ ଆପଣଙ୍କ Google ପ୍ରୋଫାଇଲକୁ ଯାଏ। 4) Revo Instagram ଓ Facebook ଫଲୋ କରିବାକୁ କହେ। 5) ଆପଣ WhatsApp ଆଲର୍ଟ ପାଆନ୍ତି। 6) ଡ୍ୟାସବୋର୍ଡରେ ଅଭିବୃଦ୍ଧି ଦେଖନ୍ତୁ।', acts: ['demo'] }
  ];
  var DEFAULT = {
    en: 'Good question! I can tell you how Picreview works, our plans, languages, or the AI website check. For anything else, our team can help on a quick call.',
    hi: 'अच्छा सवाल! मैं Picreview कैसे काम करता है, प्लान, भाषाएँ या AI वेबसाइट जाँच के बारे में बता सकता हूँ। बाकी किसी बात के लिए हमारी टीम एक छोटी कॉल पर मदद कर सकती है।',
    or: 'ଭଲ ପ୍ରଶ୍ନ! Picreview କିପରି କାମ କରେ, ପ୍ଲାନ୍, ଭାଷା କିମ୍ବା AI ୱେବସାଇଟ୍ ଯାଞ୍ଚ ବିଷୟରେ କହିପାରିବି। ଅନ୍ୟ କିଛି ପାଇଁ ଆମ ଟିମ୍ ଏକ ଛୋଟ କଲରେ ସାହାଯ୍ୟ କରିବେ।'
  };
  var CHIP_INTENT = ['how', 'price', 'lang', 'seo', 'lead'];

  function guess(text) {
    var s = text.toLowerCase();
    if (/\b(book|callback|call me|interested|i want|sign ?up|register|join)\b/.test(s) || /डेमो बुक|कॉल करें|ଡେମୋ ବୁକ୍/.test(text)) return { id: 'lead' };
    var best = null, score = 0;
    for (var i = 0; i < GUIDE.length; i++) {
      var g = GUIDE[i], n = 0;
      for (var j = 0; j < g.k.length; j++) if (s.indexOf(g.k[j]) >= 0) n += g.k[j].length > 3 ? 2 : 1;
      if (n > score) { score = n; best = g; }
    }
    return best;
  }
  function scriptLang(text) {
    if (/[\u0B00-\u0B7F]/.test(text)) return 'or';
    if (/[\u0900-\u097F]/.test(text)) return 'hi';
    return null;
  }

  var lang = (function () { var l = LS.get('pr-lang'); return T[l] ? l : 'en'; })();
  var history = [];
  var aiDown = false;
  var root, panel, logEl, input, sendBtn, chipsEl, bubble, launch;

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function scrollDown() { if (logEl) logEl.scrollTop = logEl.scrollHeight; }

  function linkify(text) {
    var frag = document.createDocumentFragment();
    var re = /(https?:\/\/[^\s)]+|\/(?:try-demo|contact|industries\/[a-z]+)(?:#[\w-]+)?)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = el('a', { href: m[0] }, [m[0]]);
      if (/^https?:/.test(m[0])) { a.target = '_blank'; a.rel = 'noopener'; }
      frag.appendChild(a); last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }
  function botSay(text, acts) {
    var m = el('div', { class: 'rv-msg rv-bot' }); m.appendChild(linkify(text));
    logEl.appendChild(m);
    if (acts && acts.length) logEl.appendChild(actions(acts));
    scrollDown();
  }
  function userSay(text) { logEl.appendChild(el('div', { class: 'rv-msg rv-user', text: text })); scrollDown(); }
  function waLink(text) { return WA ? 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text || 'Hi Picreview, I’d like a demo.') : '/contact'; }

  function actions(list) {
    var t = T[lang], box = el('div', { class: 'rv-acts' });
    list.forEach(function (a) {
      if (a === 'lead') box.appendChild(el('button', { type: 'button', class: 'rv-act rv-hot', onclick: function () { showLead(); } }, [t.a.lead]));
      else if (a === 'demo') box.appendChild(el('a', { class: 'rv-act', href: '/try-demo' }, [t.a.demo]));
      else if (a === 'seo') box.appendChild(el('a', { class: 'rv-act', href: '/try-demo#website-check' }, [t.a.seo]));
      else if (a === 'pricing') box.appendChild(el('a', { class: 'rv-act', href: '/#pricing', onclick: function () { if (location.pathname === '/') close(); } }, [t.a.pricing]));
      else if (a === 'whatsapp') box.appendChild(el('a', { class: 'rv-act', href: waLink(), target: WA ? '_blank' : '_self', rel: 'noopener' }, [t.a.whatsapp]));
      else if (a === 'contact') box.appendChild(el('a', { class: 'rv-act', href: '/contact' }, [t.a.contact]));
    });
    return box;
  }

  function typing() {
    var d = el('div', { class: 'rv-msg rv-bot', 'aria-label': 'Revo is typing' }, [el('span', { class: 'rv-typing' }, [el('i'), el('i'), el('i')])]);
    logEl.appendChild(d); scrollDown(); return d;
  }

  function parseActs(text) {
    var acts = [];
    var clean = text.replace(/\[\[(demo|seo|lead|whatsapp|pricing|contact)\]\]/g, function (_, a) { if (acts.indexOf(a) < 0) acts.push(a); return ''; }).trim();
    return { text: clean, acts: acts };
  }

  function localAnswer(text, forced) {
    var l = scriptLang(text) || lang;
    var g = forced ? GUIDE.filter(function (x) { return x.id === forced; })[0] : guess(text);
    if (g && g.id === 'lead') return { text: '', acts: [], lead: true };
    if (!g) return { text: DEFAULT[l], acts: ['demo', 'lead'] };
    return { text: g[l] || g.en, acts: g.acts };
  }

  function ask(text, forced) {
    text = text.trim(); if (!text) return;
    userSay(text);
    history.push({ role: 'user', content: text });
    input.value = ''; autosize();
    var dot = typing();
    sendBtn.disabled = true;
    var finish = function (ans) {
      dot.remove(); sendBtn.disabled = false;
      if (ans.lead) { showLead(); return; }
      history.push({ role: 'assistant', content: ans.text });
      botSay(ans.text, ans.acts);
    };
    if (aiDown || forced) { setTimeout(function () { finish(localAnswer(text, forced)); }, 550); return; }
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch('/api/revo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-12), lang: lang, page: location.pathname + location.hash }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        clearTimeout(timer);
        if (!d.reply) throw new Error('empty');
        var p = parseActs(d.reply);
        finish({ text: p.text || '…', acts: p.acts, lead: false });
        if (p.acts.indexOf('lead') >= 0 && p.acts.length === 1) { /* button already offered */ }
      })
      .catch(function () { clearTimeout(timer); aiDown = true; finish(localAnswer(text)); });
  }

  function showLead() {
    var t = T[lang];
    var err = el('div', { class: 'rv-err', role: 'alert' });
    var f = {
      name: el('input', { type: 'text', autocomplete: 'name', placeholder: t.leadName, 'aria-label': t.leadName }),
      phone: el('input', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', placeholder: t.leadPhone, 'aria-label': t.leadPhone }),
      business: el('input', { type: 'text', autocomplete: 'organization', placeholder: t.leadBiz, 'aria-label': t.leadBiz }),
      city: el('input', { type: 'text', autocomplete: 'address-level2', placeholder: t.leadCity, 'aria-label': t.leadCity }),
      website: el('input', { type: 'text', tabindex: '-1', autocomplete: 'off', class: 'rv-hp', 'aria-hidden': 'true' })
    };
    var type = el('select', { 'aria-label': t.leadType }, [el('option', { value: '', text: t.leadType })].concat(t.types.map(function (x) { return el('option', { value: x, text: x }); })));
    var btn = el('button', { type: 'submit', class: 'rv-act rv-hot', style: 'justify-content:center' }, [t.leadSend]);
    var form = el('form', { class: 'rv-lead', novalidate: '' }, [el('b', { text: t.leadTitle }), f.name, f.phone, el('div', { class: 'rv-row' }, [f.business, f.city]), type, f.website, err, btn]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = { name: f.name.value.trim(), phone: f.phone.value.trim(), business: f.business.value.trim(), city: f.city.value.trim(), type: type.value, website: f.website.value, lang: lang, source: 'revo-chat', message: history.filter(function (m) { return m.role === 'user'; }).map(function (m) { return m.content; }).slice(-4).join(' | ') };
      if (data.name.length < 2 || data.phone.replace(/\D/g, '').length < 10) { err.textContent = t.leadErr; return; }
      err.textContent = ''; btn.disabled = true;
      var waText = 'Hi Picreview, I’d like a demo.\nName: ' + data.name + '\nPhone: ' + data.phone + (data.business ? '\nBusiness: ' + data.business : '') + (data.city ? '\nCity: ' + data.city : '') + (data.type ? '\nType: ' + data.type : '');
      var waBtn = function () { var b = el('div', { class: 'rv-acts' }, [el('a', { class: 'rv-act rv-hot', href: waLink(waText), target: '_blank', rel: 'noopener' }, [t.a.whatsapp])]); logEl.appendChild(b); scrollDown(); };
      if (!CFG.leadApi) {
        // no lead inbox set up: hand the details straight to WhatsApp (inside the click, so it isn't blocked)
        form.remove();
        if (WA) { window.open(waLink(waText), '_blank', 'noopener'); botSay(t.leadWa); waBtn(); } else botSay(t.oops, ['contact']);
        return;
      }
      sendLead(data).then(function (ok) {
        form.remove();
        if (ok) botSay(t.leadOk.replace('{n}', data.name.split(' ')[0]), ['demo']);
        else if (WA) { botSay(t.oops); waBtn(); }
        else botSay(t.oops, ['contact']);
      });
    });
    logEl.appendChild(form); scrollDown(); f.name.focus();
  }

  function sendLead(data) {
    return fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  window.PRLead = sendLead;
  window.PRWhatsApp = waLink;

  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; }

  function renderChips() {
    chipsEl.innerHTML = '';
    T[lang].chips.forEach(function (c, i) {
      chipsEl.appendChild(el('button', { type: 'button', class: 'rv-chip', onclick: function () {
        if (CHIP_INTENT[i] === 'lead') { userSay(c); showLead(); } else ask(c, aiDown ? CHIP_INTENT[i] : null);
      } }, [c]));
    });
  }

  function setLang(l) {
    lang = l; LS.set('pr-lang', l);
    root.querySelectorAll('.rv-lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === l ? 'true' : 'false'); });
    input.placeholder = T[l].placeholder; renderChips();
    root.querySelector('.rv-title small').textContent = T[l].sub;
    root.querySelector('.rv-foot').textContent = T[l].foot;
  }

  function open() {
    if (bubble) { bubble.remove(); bubble = null; }
    SS.set('rv-seen', '1');
    if (!panel) buildPanel();
    panel.hidden = false; launch.hidden = true;
    var pageLang = LS.get('pr-lang'); if (T[pageLang] && pageLang !== lang) setLang(pageLang);
    if (!logEl.childNodes.length) botSay(T[lang].welcome, ['demo', 'lead']);
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() { if (panel) panel.hidden = true; launch.hidden = false; launch.focus(); }

  function buildPanel() {
    var t = T[lang];
    logEl = el('div', { class: 'rv-log', role: 'log', 'aria-live': 'polite' });
    input = el('textarea', { rows: '1', placeholder: t.placeholder, 'aria-label': t.placeholder, maxlength: '1000' });
    sendBtn = el('button', { type: 'submit', class: 'rv-send', 'aria-label': t.send });
    sendBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    chipsEl = el('div', { class: 'rv-chips' });
    var form = el('form', { class: 'rv-form' }, [input, sendBtn]);
    form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
    input.addEventListener('input', autosize);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value); } });
    var langs = el('div', { class: 'rv-lang', role: 'group', 'aria-label': 'Language' }, [['en', 'EN'], ['hi', 'हि'], ['or', 'ଓ']].map(function (p) {
      return el('button', { type: 'button', 'data-l': p[0], 'aria-pressed': p[0] === lang ? 'true' : 'false', 'aria-label': { en: 'English', hi: 'हिंदी', or: 'ଓଡ଼ିଆ' }[p[0]], onclick: function () { setLang(p[0]); } }, [p[1]]);
    }));
    var closeBtn = el('button', { type: 'button', class: 'rv-icon', 'aria-label': t.close, onclick: close }, ['✕']);
    panel = el('div', { class: 'rv-panel', role: 'dialog', 'aria-label': 'Revo chat' }, [
      el('div', { class: 'rv-head' }, [el('span', { class: 'rv-face', 'aria-hidden': 'true' }), el('div', { class: 'rv-title' }, [el('b', { text: 'Revo' }), el('small', { text: t.sub })]), langs, closeBtn]),
      logEl, chipsEl, form, el('div', { class: 'rv-foot', text: t.foot })
    ]);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    root.appendChild(panel);
    renderChips();
  }

  function init() {
    root = el('div', { class: 'rv-root' });
    launch = el('button', { type: 'button', class: 'rv-launch', 'aria-label': T[lang].ask, onclick: open }, [el('span', { class: 'rv-face', 'aria-hidden': 'true' }), el('span', { class: 'rv-ltext', text: T[lang].ask })]);
    root.appendChild(launch);
    document.body.appendChild(root);
    window.PRRevo = { open: open, lead: function () { open(); showLead(); } };
    // links like <a href="#revo"> open the chat
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#revo"]');
      if (a) { e.preventDefault(); open(); }
    });
    if (!SS.get('rv-seen')) setTimeout(function () {
      if (panel && !panel.hidden) return;
      var t = T[(T[LS.get('pr-lang')] ? LS.get('pr-lang') : lang)];
      bubble = el('div', { class: 'rv-bubble', role: 'status', onclick: open }, [el('b', { text: t.hello }), t.helloSub,
        el('button', { type: 'button', class: 'rv-bubble-x', 'aria-label': 'Dismiss', onclick: function (e) { e.stopPropagation(); bubble.remove(); bubble = null; SS.set('rv-seen', '1'); } }, ['✕'])]);
      root.appendChild(bubble);
    }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
