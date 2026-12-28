export const metadata = { title: 'आपका डेटा कहाँ है', description: 'Smart Kirana आपका हिसाब सिर्फ़ आपके फ़ोन में रखता है।' };
export default function Page() { return <main className="public words"><h1 className="h">आपका डेटा कहाँ है</h1>
  <p>पूरा हिसाब सिर्फ़ आपके फ़ोन में रहता है। न लॉगिन है, न हमारा कोई सर्वर। हमें आपकी दुकान का एक भी आँकड़ा नहीं दिखता।</p>
  <p>इसलिए फ़ोन खोने या ब्राउज़र का डेटा मिटाने पर हिसाब भी चला जाता है। हर हफ़्ते "हिसाब की कॉपी" बनाकर खुद को WhatsApp कर लीजिए।</p>
  <p>"बोलो" दबाने पर आवाज़ को शब्दों में बदलने का काम आपका ब्राउज़र करता है। Chrome इसके लिए आवाज़ Google को भेजता है।</p>
  <p>WhatsApp पर भेजे गए लिंक में दुकान का नाम, UPI ID, रकम और ग्राहक का नाम लिंक के अंदर ही होते हैं। जिसके पास लिंक है, वह इन्हें देख सकता है।</p>
  <p>यह ऐप पैसे का लेन-देन नहीं करता। QR सिर्फ़ रकम भरता है, पैसा आपके बैंक में सीधे आता है।</p>
  <div lang="en"><h2 className="h">Where your data lives</h2><p>The whole book stays on your phone. There is no login and no server of ours, so nobody else sees your numbers. If the phone is lost or the browser data is cleared, the book goes too, so send yourself a copy every week.</p><p>When you tap Speak, your browser turns the voice into words. Chrome sends the voice to Google for that. A payment link carries the shop's name, UPI ID, amount and the customer's name inside it, and anyone who has the link can see them. The app never touches money: the QR only fills in the amount.</p></div>
  <p><a href={process.env.NEXT_PUBLIC_BASE + '/'}>दुकान पर वापस</a></p></main>; }
