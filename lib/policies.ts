import { BUSINESS, LP } from "@/lib/site";

const DISCLAIMER = `${LP.LP_PRODUCT_NAME} is an Ayurvedic proprietary medicine manufactured by ${BUSINESS.NAME}. This product is not intended to diagnose, treat, cure, or prevent any disease. Results may vary from person to person. The statements made on this website have not been evaluated by any regulatory authority.

This product is meant for adult males above 18 years of age only. Consult a qualified Ayurvedic or medical practitioner before use if you have any underlying health condition, are on prescription medication, or have known allergies to any of the listed ingredients.

Do not exceed the recommended dosage. Keep out of reach of children. Store in a cool, dry place away from direct sunlight.`;

const TERMS = `1. AGE RESTRICTION: This product is strictly for adults aged 18 years and above. By placing an order, you confirm that you are 18 years or older.

2. CASH ON DELIVERY (COD): We offer COD facility across India. The order amount is to be paid in full to the delivery executive at the time of delivery. Please keep exact change ready.

3. DELIVERY TIME: Orders are typically dispatched within 24–48 hours of confirmation. Estimated delivery time is 4–7 business days depending on your location. Remote areas may take longer.

4. ORDER CANCELLATION: Orders can be cancelled before dispatch by calling our helpline. Once dispatched, cancellation is not possible.

5. RETURN & REFUND: Returns are accepted only if the product is received in damaged or incorrect condition. Report must be raised within 24 hours of delivery with photographic evidence. Refunds will be processed within 7–10 business days after verification.

6. PRODUCT AUTHENTICITY: All products sold on this website are 100% genuine and sourced directly from ${BUSINESS.NAME}.

7. PRIVACY: Your personal information (name, phone, address) is collected solely for order fulfillment purposes and is not shared with any third party for marketing purposes.

8. GOVERNING LAW: These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Haryana, India.`;

const PRIVACY = `${BUSINESS.NAME} ("we", "us", or "our") is committed to protecting your personal data and privacy.

INFORMATION WE COLLECT:
We collect your name, mobile number, delivery address, and pincode for the sole purpose of processing and delivering your order.

HOW WE USE YOUR DATA:
- To process and confirm your order
- To communicate order status and delivery updates via phone/WhatsApp
- To maintain internal sales records (Google Sheets CRM)
Your data is never sold, rented, or shared with external marketing parties.

DISCREET PACKAGING:
All orders are shipped in plain, neutral outer packaging. There is no brand name, product name, or any indication of the product's nature on the outer box or label. Your privacy is fully protected throughout delivery.

DATA RETENTION:
Order data is retained for a period of 2 years for business and legal compliance purposes.

YOUR RIGHTS:
You may request deletion or correction of your personal data by contacting us at the number listed below.

CONTACT:
For any privacy-related concerns, call or WhatsApp us at ${BUSINESS.PHONE_DISPLAY}.`;

const DATA_DELETION = `${BUSINESS.NAME} apne graahakon aur upyogkartaon ke data ko unke kehne par hata deti hai.

APNA DATA HATWANE KE LIYE:
Neeche diye kisi bhi tarike se sampark karein aur "Data Deletion Request" likhein:

  Email    : ${BUSINESS.EMAIL}
  WhatsApp : ${BUSINESS.PHONE_DISPLAY}
  Phone    : ${BUSINESS.PHONE_DISPLAY}

Sampark karte samay apna registered mobile number ya order number zaroor batayein, taaki hum aapka record theek se dhoondh sakein.

KITNE SAMAY ME:
Anurodh milne ke 30 din ke andar aapka personal data hamare system se hata diya jayega. Kaam poora hone par aapko usi mobile number ya email par soochit kiya jayega.

KAUN SA DATA HATAYA JAYEGA:
  - Naam, mobile number, email
  - Delivery ka pata aur pincode
  - Order aur enquiry ka itihaas
  - WhatsApp baatcheet ka record
  - Facebook Login se mila account data (naam aur user ID)

KYA NAHI HATAYA JA SAKTA:
Bharat ke kanoon (jaise GST aur accounting niyam) ke tahat kuch billing/invoice record ek nishchit samay tak rakhna anivarya hota hai. Aise record kanooni avadhi poori hone tak surakshit rakhe jaate hain aur uske baad hata diye jaate hain. In record ka upyog kisi marketing ya sampark ke liye nahi hota.

FACEBOOK LOGIN SE JUDA DATA:
Agar aapne is app me Facebook Login ka istemal kiya hai, to aap Facebook par jaakar bhi app hata sakte hain:
Facebook -> Settings & Privacy -> Settings -> Apps and Websites -> app chunein -> Remove.
Iske baad bhi hamare paas jo data bacha ho use hatwane ke liye upar diye pate par sampark karein.`;

export const POLICIES: Record<string, { title: string; content: string }> = {
  disclaimer: { title: "Disclaimer", content: DISCLAIMER },
  terms: { title: "Terms & Conditions", content: TERMS },
  privacy: { title: "Privacy Policy", content: PRIVACY },
  // The original site's /refund page shows the Terms text under this title.
  refund: { title: "Refund & Return Policy", content: TERMS },
  "data-deletion": { title: "Data Deletion Instructions", content: DATA_DELETION },
};
