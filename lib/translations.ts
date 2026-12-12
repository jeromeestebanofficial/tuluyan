import type { Language } from "./language";

const copy: Record<string, [fil: string, en: string]> = {
  Call: ["Tawag", "Call"],
  "Search alerts": ["Mga search alert", "Search alerts"],
  "Wala pang automatic alerts para sa saved searches.": [
    "Wala pang automatic alerts para sa saved searches.",
    "Automatic alerts for saved searches aren’t available yet.",
  ],
  "Booking privacy": ["Privacy sa booking", "Booking privacy"],
  "Booking privacy details": [
    "Makikita ng owner ng listing ang pangalan, contact number, dates at mensahe sa request mo. Makikita ng Tuluyan admin ang booking para sa support at disputes. Makikita mo lang ang private contact at direksyon ng owner habang approved ang booking. Ang browser location ay ginagamit sa device mo para mag-sort ng listings. Kapag binuksan mo ang mapa, ang map provider ang nagse-serve ng tiles.",
    "The listing owner sees your name, contact number, dates and request message. Tuluyan admins can access bookings for support and disputes. You can see the owner’s private contact and directions while your booking is approved. Browser location is used on your device to sort listings. When you open a map, the map provider serves its tiles.",
  ],
  "Booking terms": ["Pag-reserve ng bed o room", "Bed and room reservations"],
  "Booking terms details": [
    "May 48 oras ang owner para i-review ang pending request. Kapag approved, naka-hold ang bed para sa napiling dates. Diretso sa owner ang anumang bayad o deposit. Gamitin ang bookings page para sa status, messages o pag-cancel.",
    "Owners have 48 hours to review a pending request. Approval holds the bed for the selected dates. Arrange any payment or deposit directly with the owner. Use the bookings page to check status, message the owner, or cancel.",
  ],
  "· Fictional demo": ["· Fictional na demo", "· Fictional demo"],
  "/ buwan": ["/ buwan", "/ month"],
  "/ buwan bawat bed": ["/ buwan bawat bed", "/ month per bed"],
  "/buwan · Due day": ["/buwan · Due day", "/ month · Due day"],
  "← Balik sa dashboard": ["← Balik sa dashboard", "← Back to dashboard"],
  "₱399 / buwan. Itala ang huling GCash o cash na natanggap sa labas ng Tuluyan.":
    [
      "₱399 / buwan. Itala ang huling GCash o cash na natanggap sa labas ng Tuluyan.",
      "₱399 per month. Record the last GCash or cash payment received outside Tuluyan.",
    ],
  "A Verified badge means a Tuluyan admin visited the property in person. Check the space, the owner or caretaker’s authority, and the rental agreement yourself. Huwag magpadala ng reservation fee sa hindi mo pa nakikilala. Renters and owners arrange rental agreements and pay each other directly.":
    [
      "Ang Verified badge ay ibig sabihin na binisita ng Tuluyan admin ang property. Tingnan ang lugar, i-check kung awtorisado ang owner o caretaker, at basahin ang rental agreement. Huwag magpadala ng reservation fee sa hindi mo pa nakikilala. Diretso ang usapan at bayad sa pagitan ng renter at owner.",
      "The Verified badge means a Tuluyan admin visited the property in person. Check the space, the owner or caretaker’s authority, and the rental agreement yourself. Avoid sending a reservation fee to someone you haven’t met. Renters and owners arrange rental agreements and pay each other directly.",
    ],
  "Accounts and owner records": [
    "Accounts at records ng owner",
    "Accounts and owner records",
  ],
  Active: ["Aktibo", "Active"],
  "Admin access": ["Access ng admin", "Admin access"],
  "Admin dashboard": ["Dashboard ng admin", "Admin dashboard"],
  "Admin visited in person": ["Binisita ng admin", "Admin visited in person"],
  "All-time counts. Puwedeng kasama ang paulit-ulit na taps.": [
    "All-time counts. Puwedeng kasama ang paulit-ulit na taps.",
    "All-time counts may include repeated taps.",
  ],
  "Amenities (isa bawat linya)": [
    "Amenities (isa bawat linya)",
    "Amenities (one per line)",
  ],
  Amenities: ["Mga gamit at serbisyo", "Amenities"],
  Available: ["Bakante", "Available"],
  "Available ang bed": ["Available ang bed", "Bed is available"],
  "Backend not configured.": [
    "Hindi pa naka-set up ang backend.",
    "Backend not configured.",
  ],
  "Bagong owner? Gumawa ng account": [
    "Bago sa Tuluyan? Gumawa ng account",
    "New to Tuluyan? Create an account",
  ],
  "Balik sa owner dashboard": [
    "Balik sa owner dashboard",
    "Back to owner dashboard",
  ],
  "Balik sa search": ["Balik sa search", "Back to search"],
  "Balik sa listing": ["Balik sa listing", "Back to listing"],
  "Bisitahin muna ang lugar at kilalanin ang owner o caretaker bago magbayad. Huwag magpadala ng reservation fee sa taong hindi mo pa nakikilala.":
    [
      "Bisitahin muna ang lugar at kilalanin ang owner o caretaker bago magbayad. Huwag magpadala ng reservation fee sa taong hindi mo pa nakikilala.",
      "Visit the property and meet the owner or caretaker before paying. Avoid sending a reservation fee to someone you haven’t met.",
    ],
  "Bisitahin muna ang property at kilalanin ang owner o caretaker bago magpadala ng pera.":
    [
      "Bisitahin muna ang property at kilalanin ang owner o caretaker bago magpadala ng pera.",
      "Visit the property and meet the owner or caretaker before sending money.",
    ],
  "Buksan ang fictional admin workspace sa browser na ito.": [
    "Buksan ang fictional admin workspace sa browser na ito.",
    "Open the fictional admin workspace in this browser.",
  ],
  "Buksan ang vacancy": ["Buksan ang vacancy", "Open availability"],
  "Burahin ang bed": ["Burahin ang bed", "Delete bed"],
  "Burahin ang bed na ito?": ["Burahin ang bed na ito?", "Delete this bed?"],
  "Burahin ang house": ["Burahin ang house", "Delete house"],
  "Burahin ang house kasama ang rooms, beds, photos, at inquiry records?": [
    "Burahin ang house kasama ang rooms, beds, photos, at inquiry records?",
    "Delete this house and its rooms, beds, photos, and inquiry records?",
  ],
  "Burahin ang photo": ["Burahin ang photo", "Delete photo"],
  "Burahin ang photo na ito?": [
    "Burahin ang photo na ito?",
    "Delete this photo?",
  ],
  "Burahin ang room": ["Burahin ang room", "Delete room"],
  "Burahin ang room at lahat ng beds nito?": [
    "Burahin ang room at lahat ng beds nito?",
    "Delete this room and all its beds?",
  ],
  "Burahin ang tenant": ["Burahin ang tenant", "Delete tenant"],
  "Burahin ang tenant record?": [
    "Burahin ang tenant record?",
    "Delete this tenant record?",
  ],
  City: ["Lungsod", "City"],
  "City / municipality": ["Lungsod / munisipalidad", "City / municipality"],
  Province: ["Probinsya", "Province"],
  "Closed · Vacancy hidden": [
    "Sarado · Naka-hide ang vacancy",
    "Closed · Vacancy hidden",
  ],
  Collected: ["Natanggap na rent", "Collected"],
  "Collected ayon sa petsa ng bayad. Expected ang buong monthly rent ng tenants na sakop ng buwan.":
    [
      "Collected ayon sa petsa ng bayad. Expected ang buong monthly rent ng tenants na sakop ng buwan.",
      "Collected rent uses the payment date. Expected rent includes the full monthly rent for tenancies that overlap the month.",
    ],
  "Concierge edit": ["I-edit ang listing bilang admin", "Concierge edit"],
  "Contact owner": ["Makipag-ugnayan sa owner", "Contact owner"],
  "Copy draft": ["Kopyahin ang draft", "Copy draft"],
  "Copy draft at buksan ang Messenger": [
    "Copy draft at buksan ang Messenger",
    "Copy draft and open Messenger",
  ],
  "Corrections and deletion": [
    "Pag-edit at pag-delete",
    "Corrections and deletion",
  ],
  "Dapat mas mataas o katumbas ng minimum ang maximum rent.": [
    "Dapat mas mataas o katumbas ng minimum ang maximum rent.",
    "Maximum rent must be at least the minimum rent.",
  ],
  "Demo admin access": ["Access ng demo admin", "Demo admin access"],
  "Demo counts sa browser na ito.": [
    "Demo counts sa browser na ito.",
    "Demo counts in this browser.",
  ],
  "Demo lang · Fictional ang listing na ito.": [
    "Demo lang · Fictional ang listing na ito.",
    "Demo only · This is a fictional listing.",
  ],
  "Demo lang · Fictional ang listings.": [
    "Demo lang · Fictional ang listings.",
    "Demo only · These listings are fictional.",
  ],
  "Demo lang · Fictional ang mga listing na ito.": [
    "Demo lang · Fictional ang mga listing na ito.",
    "Demo only · These listings are fictional.",
  ],
  "Demo lang · Fictional ang owner, visits, at payment records.": [
    "Demo lang · Fictional ang owner, visits, at payment records.",
    "Demo only · Owners, visits, and payment records are fictional.",
  ],
  "Demo lang. Gumamit ng fictional @example.test email at sample password. Dito lang sa browser ang account at shared demo records.":
    [
      "Demo lang. Gumamit ng fictional @example.test email at sample password. Dito lang sa browser ang account at shared demo records.",
      "Demo only. Use a fictional @example.test email and a sample password. Demo accounts and shared records stay in this browser.",
    ],
  "Demo mode · Fictional ang records. Dito lang sa browser nase-save ang edits. Gumamit ng sample data lang.":
    [
      "Demo mode · Fictional ang records. Dito lang sa browser nase-save ang edits. Gumamit ng sample data lang.",
      "Demo mode · Records are fictional. Changes stay in this browser. Use sample data only.",
    ],
  "Demo owner login": ["Login ng demo owner", "Demo owner login"],
  "Demo owner signup": ["Gumawa ng demo owner account", "Demo owner signup"],
  "Demo verified": ["Demo lang ang verification", "Demo verified"],
  "Deposit at advance notes": [
    "Deposit at advance notes",
    "Deposit and advance notes",
  ],
  Dashboard: ["Buod", "Dashboard"],
  Description: ["Detalye", "Description"],
  "Display name": ["Pangalan sa profile", "Display name"],
  "Due at overdue": ["Due at overdue", "Due and overdue"],
  "Due day bawat buwan": ["Due day bawat buwan", "Monthly due day"],
  "Edit room": ["I-edit ang room", "Edit room"],
  "Edit tenant": ["I-edit ang tenant", "Edit tenant"],
  Expected: ["Inaasahang rent", "Expected"],
  Explore: ["Maghanap", "Explore"],
  "Fictional demo visit": ["Fictional na demo visit", "Fictional demo visit"],
  "Floor o room label (optional)": [
    "Floor o room label (optional)",
    "Floor or room label (optional)",
  ],
  "For account or privacy requests, email": [
    "Para sa account o privacy requests, mag-email sa",
    "For account or privacy requests, email",
  ],
  "For account or privacy requests, use the operator contact provided during onboarding.":
    [
      "Para sa account o privacy requests, gamitin ang contact na ibinigay sa onboarding.",
      "For account or privacy requests, use the operator contact provided during onboarding.",
    ],
  Free: ["Libre", "Free"],
  "Gamitin ang Tuluyan para maghanap o mag-manage ng bedspaces. Listings, rent amounts, and vacancy can change, so confirm details directly with the owner.":
    [
      "Gamitin ang Tuluyan para maghanap o mag-manage ng bedspaces. Puwedeng magbago ang listing, rent, at vacancy. I-confirm ang mga detalye sa owner.",
      "Use Tuluyan to find or manage bedspaces. Listings, rent, and vacancy can change. Confirm the details with the owner.",
    ],
  "Gumamit ng @example.test email at demo password na 8 character o higit pa.":
    [
      "Gumamit ng @example.test email at demo password na 8 character o higit pa.",
      "Use an @example.test email and a demo password with at least 8 characters.",
    ],
  "Gumamit ng hindi bababa sa 8 character sa password.": [
    "Gumamit ng hindi bababa sa 8 character sa password.",
    "Use a password with at least 8 characters.",
  ],
  "Gumawa ng account": ["Gumawa ng account", "Create an account"],
  "Gumawa ng house": ["Gumawa ng house", "Create house"],
  "Gumawa ng owner account": [
    "Gumawa ng owner account",
    "Create an owner account",
  ],
  "halimbawa-bahay": ["halimbawa-bahay", "example-house"],
  "Hidden by admin": ["Naka-hide ng admin", "Hidden by admin"],
  "Hindi kilala ang action.": ["Hindi kilala ang action.", "Unknown action."],
  "Hindi ma-access ang demo account sa browser. Gumamit ng localhost o HTTPS.":
    [
      "Hindi ma-access ang demo account sa browser. Gumamit ng localhost o HTTPS.",
      "Could not access the demo account in this browser. Use localhost or HTTPS.",
    ],
  "Hindi ma-access ang owner account.": [
    "Hindi ma-access ang owner account.",
    "Could not access the owner account.",
  ],
  "Hindi ma-access ang record. Pakisuri kung naka-log in ka.": [
    "Hindi ma-access ang record. Pakisuri kung naka-log in ka.",
    "Could not access this record. Check that you’re signed in.",
  ],
  "Hindi ma-access ang tenant.": [
    "Hindi ma-access ang tenant.",
    "Could not access the tenant.",
  ],
  "Hindi ma-check ang photo files. Subukan ulit.": [
    "Hindi ma-check ang photo files. Subukan ulit.",
    "Could not check the photo files. Try again.",
  ],
  "Hindi ma-compress ang photo. Subukan ang mas maliit na JPEG, PNG, o WebP.": [
    "Hindi ma-compress ang photo. Subukan ang mas maliit na JPEG, PNG, o WebP.",
    "Could not compress this photo. Try a smaller JPEG, PNG, or WebP.",
  ],
  "Hindi ma-load ang page": [
    "Hindi ma-load ang page",
    "Could not load the page",
  ],
  "Hindi ma-save ang draft.": [
    "Hindi ma-save ang draft.",
    "Could not save the draft.",
  ],
  "Hindi ma-save sa browser ang demo records. Bawasan ang photos o i-check ang browser storage.":
    [
      "Hindi ma-save sa browser ang demo records. Bawasan ang photos o i-check ang browser storage.",
      "Could not save demo records in this browser. Use fewer photos or check browser storage.",
    ],
  "Hindi ma-send ang booking request.": [
    "Hindi ma-send ang booking request.",
    "Could not send the booking request.",
  ],
  "Hindi ma-send ang booking request. Pakisuri ang listing at mga petsa.": [
    "Hindi ma-send ang booking request. Pakisuri ang listing at mga petsa.",
    "Could not send the booking request. Check the listing and dates.",
  ],
  "Hindi ma-update ang demo session.": [
    "Hindi ma-update ang demo session.",
    "Could not update the demo session.",
  ],
  "Hindi mahanap ang site URL para sa email confirmation.": [
    "Hindi mahanap ang site URL para sa email confirmation.",
    "Could not find the site URL for email confirmation.",
  ],
  "Hindi makapag-log in. Pakisuri ang email, password, at email confirmation.":
    [
      "Hindi makapag-log in. Pakisuri ang email, password, at email confirmation.",
      "Could not sign in. Check the email, password, and email confirmation.",
    ],
  "Hindi makita ang demo house.": [
    "Hindi makita ang demo house.",
    "Could not find the demo house.",
  ],
  "Hindi makita ang demo record.": [
    "Hindi makita ang demo record.",
    "Could not find the demo record.",
  ],
  "Hindi makita ang demo room.": [
    "Hindi makita ang demo room.",
    "Could not find the demo room.",
  ],
  "Hindi makita ang demo tenant.": [
    "Hindi makita ang demo tenant.",
    "Could not find the demo tenant.",
  ],
  "Hindi makita ang page": ["Hindi makita ang page", "Page not found"],
  "Hindi na-confirm ang vacancy.": [
    "Hindi na-confirm ang vacancy.",
    "Could not confirm vacancy.",
  ],
  "Hindi na-post ang listing.": [
    "Hindi na-post ang listing.",
    "Could not publish the listing.",
  ],
  "Hindi na-post ang listing. Naka-draft ang nasimulan. Subukang mag-post ulit.":
    [
      "Hindi na-post ang listing. Naka-draft ang nasimulan. Subukang mag-post ulit.",
      "Could not publish the listing. If a draft was started, it remains private. Try posting again.",
    ],
  "Hindi na-record ang tenant. Baka may tenant na o susunod na reservation sa bed.":
    [
      "Hindi na-record ang tenant. Baka may tenant na o susunod na reservation sa bed.",
      "Could not record the tenant. The bed may already be occupied or reserved for a later date.",
    ],
  "Hindi na-save ang bed.": [
    "Hindi na-save ang bed.",
    "Could not save the bed.",
  ],
  "Hindi na-save ang house.": [
    "Hindi na-save ang house.",
    "Could not save the house.",
  ],
  "Hindi na-save ang house details.": [
    "Hindi na-save ang house details.",
    "Could not save the house details.",
  ],
  "Hindi na-save ang pagbabago. I-refresh at subukan ulit.": [
    "Hindi na-save ang pagbabago. I-refresh at subukan ulit.",
    "Could not save changes. Refresh and try again.",
  ],
  "Hindi na-save ang photo record. I-refresh ang page bago subukang muli.": [
    "Hindi na-save ang photo record. I-refresh ang page bago subukang muli.",
    "Could not save the photo record. Refresh before trying again.",
  ],
  "Hindi na-save ang plan.": [
    "Hindi na-save ang plan.",
    "Could not save the plan.",
  ],
  "Hindi na-save ang private contact details.": [
    "Hindi na-save ang private contact details.",
    "Could not save the private contact details.",
  ],
  "Hindi na-save ang room.": [
    "Hindi na-save ang room.",
    "Could not save the room.",
  ],
  "Hindi na-send ang report.": [
    "Hindi na-send ang report.",
    "Could not send the report.",
  ],
  "Hindi na-update ang booking.": [
    "Hindi na-update ang booking.",
    "Could not update the booking.",
  ],
  "Hindi na-update ang listing. Subukan ulit.": [
    "Hindi na-update ang listing. Subukan ulit.",
    "Could not update the listing. Try again.",
  ],
  "Hindi na-update ang notifications.": [
    "Hindi na-update ang notifications.",
    "Could not update notifications.",
  ],
  "Hindi na-upload ang photo. Pakisuri ang house-photos bucket at Storage policies, o mag-log in ulit.":
    [
      "Hindi na-upload ang photo. Pakisuri ang house-photos bucket at Storage policies, o mag-log in ulit.",
      "Could not upload the photo. Check the house-photos bucket and Storage policies, or sign in again.",
    ],
  "Hindi nabura ang record.": [
    "Hindi nabura ang record.",
    "Could not delete the record.",
  ],
  "Hindi nagawa ang account. Pakisuri ang email at password o subukan ulit mamaya.":
    [
      "Hindi nagawa ang account. Pakisuri ang email at password o subukan ulit mamaya.",
      "Could not create your account. Check your email and password or try again later.",
    ],
  "Hindi nagawa ang owner profile. Subukan ulit.": [
    "Hindi nagawa ang owner profile. Subukan ulit.",
    "Could not create your owner profile. Try again.",
  ],
  "Hindi nakumpirma ang email. Buksan ang pinakabagong link sa browser na ginamit sa pag-sign up.":
    [
      "Hindi nakumpirma ang email. Buksan ang pinakabagong link sa browser na ginamit sa pag-sign up.",
      "Could not confirm the email. Open the latest link in the browser you used to sign up.",
    ],
  "Hindi nakumpleto ang upload. I-refresh ang page bago subukang muli.": [
    "Hindi nakumpleto ang upload. I-refresh ang page bago subukang muli.",
    "The upload could not finish. Refresh before trying again.",
  ],
  "House / room / bed": ["Bahay / room / bed", "House / room / bed"],
  "House details": ["Detalye ng house", "House details"],
  "House photo": ["Photo ng house", "House photo"],
  "House rules (isa bawat linya)": [
    "House rules (isa bawat linya)",
    "House rules (one per line)",
  ],
  "I-clear ang filters": ["I-clear ang filters", "Clear filters"],
  "I-confirm ulit": ["I-confirm ulit", "Confirm again"],
  "I-hide ang listing": ["I-hide ang listing", "Hide listing"],
  "I-manage": ["I-manage", "Manage"],
  "I-publish ang house": ["I-publish ang house", "Publish house"],
  "I-publish ang listing": ["I-publish ang listing", "Publish listing"],
  "I-record ang bayad": ["I-record ang bayad", "Record payment"],
  "I-record ang in-person visit": [
    "I-record ang in-person visit",
    "Record in-person visit",
  ],
  "I-record ang move-out": ["I-record ang move-out", "Record move-out"],
  "I-record ang move-out at gawing available ang bed?": [
    "I-record ang move-out at gawing available ang bed?",
    "Record the move-out and make the bed available?",
  ],
  "I-reserve ang room": ["I-reserve ang room", "Reserve room"],
  "I-save": ["I-save", "Save"],
  "I-save ang bed": ["I-save ang bed", "Save bed"],
  "I-save ang house": ["I-save ang house", "Save house"],
  "I-save ang plan": ["I-save ang plan", "Save plan"],
  "I-save ang profile": ["I-save ang profile", "Save profile"],
  "I-save ang room": ["I-save ang room", "Save room"],
  "I-save ang tenant": ["I-save ang tenant", "Save tenant"],
  "I-set up ang owner profile": [
    "I-set up ang owner profile",
    "Set up your owner profile",
  ],
  "I-upload": ["I-upload", "Upload"],
  "Ilagay ang email at password.": [
    "Ilagay ang email at password.",
    "Enter your email and password.",
  ],
  "Ilagay ang public phone sa international format, kasama ang + at country code.":
    [
      "Ilagay ang public phone sa international format, kasama ang + at country code.",
      "Enter the public phone in international format with + and the country code.",
    ],
  "Inclusions (isa bawat linya)": [
    "Inclusions (isa bawat linya)",
    "Inclusions (one per line)",
  ],
  "Ingat sa scam": ["Ingat sa scam", "Watch out for scams"],
  "Inquiry overview": ["Mga inquiry at views", "Inquiry overview"],
  "Ipakita ang phone number sa public listing para sa Call at SMS": [
    "Ipakita ang phone number sa public listing para sa Call at SMS",
    "Show this number on the public listing for calls and texts",
  ],
  "Ipakita sa public listing": [
    "Ipakita sa public listing",
    "Show on the public listing",
  ],
  "Isara ang vacancy": ["Isara ang vacancy", "Close availability"],
  "Kasama sa rent": ["Kasama sa rent", "Included in rent"],
  "Kailangan ng 2:1 equirectangular photo para sa 360°.": [
    "Kailangan ng 2:1 equirectangular photo para sa 360°.",
    "360° photos must be in 2:1 equirectangular format.",
  ],
  "Kailangan ng admin role para buksan ang dashboard.": [
    "Kailangan ng admin role para buksan ang dashboard.",
    "An admin account is required to open the dashboard.",
  ],
  "Kailangan ng admin role.": [
    "Kailangan ng admin role.",
    "An admin account is required.",
  ],
  "Kailangan ng admin role. Naka-log in ka bilang demo owner.": [
    "Kailangan ng admin role. Naka-log in ka bilang demo owner.",
    "This requires an admin account. You are signed in as a demo owner.",
  ],
  "Kailangan ng demo admin role.": [
    "Kailangan ng demo admin role.",
    "This requires a demo admin account.",
  ],
  "Kumpletuhin ang listing. Gumamit ng letters, numbers, at gitling para sa listing URL.":
    [
      "Kumpletuhin ang listing. Gumamit ng letters, numbers, at gitling para sa listing URL.",
      "Complete the listing. Use letters, numbers, and hyphens for the listing URL.",
    ],
  "Lahat ng listings": ["Lahat ng listings", "All listings"],
  "Lahat ng school at area": [
    "Lahat ng school at area",
    "All schools and areas",
  ],
  "Last confirmed": ["Huling kinumpirma", "Last confirmed"],
  "Last payment received": [
    "Huling bayad na natanggap",
    "Last payment received",
  ],
  Legal: ["Privacy at terms", "Legal"],
  "Listing URL slug": ["Dulo ng listing URL", "Listing URL slug"],
  "Maaaring draft, naka-hide, o nabura ang demo listing.": [
    "Maaaring draft, naka-hide, o nabura ang demo listing.",
    "The demo listing may be a draft, hidden, or deleted.",
  ],
  "Maaaring nagbago ang link o hindi na available ang listing.": [
    "Maaaring nagbago ang link o hindi na available ang listing.",
    "The link may have changed or the listing may be unavailable.",
  ],
  "Main navigation": ["Pangunahing navigation", "Main navigation"],
  "Mag-log in": ["Mag-log in", "Sign in"],
  "Mag-log in muna.": ["Mag-log in muna.", "Sign in first."],
  "Mag-log in gamit ang admin account.": [
    "Mag-log in gamit ang admin account.",
    "Sign in with an admin account.",
  ],
  "Mag-log out": ["Mag-log out", "Sign out"],
  "Mag-log out sa demo": ["Mag-log out sa demo", "Sign out of demo"],
  "Mag-log out sa demo admin": [
    "Mag-log out sa demo admin",
    "Sign out of demo admin",
  ],
  "Mag-log out sa owner demo": [
    "Mag-log out sa owner demo",
    "Sign out of the owner demo",
  ],
  "Mag-reserve": ["Mag-reserve", "Reserve"],
  "Magdagdag ng bed": ["Magdagdag ng bed", "Add bed"],
  "Magdagdag ng house": ["Magdagdag ng house", "Add house"],
  "Magdagdag ng private contact sa tenant record para buksan ang SMS o Messenger.":
    [
      "Magdagdag ng private contact sa tenant record para buksan ang SMS o Messenger.",
      "Add a private contact to the tenant record to open SMS or Messenger.",
    ],
  "Magdagdag ng room": ["Magdagdag ng room", "Add room"],
  "Magdagdag ng tenant": ["Magdagdag ng tenant", "Add tenant"],
  "Maghanap ng boarding house o bedspace malapit sa school.": [
    "Maghanap ng boarding house o bedspace malapit sa school.",
    "Find a boarding house or bedspace near your school.",
  ],
  "Maglagay ng bed name at valid na monthly rent.": [
    "Maglagay ng bed name at valid na monthly rent.",
    "Enter a bed name and valid monthly rent.",
  ],
  "Maglagay ng display name (hanggang 100 character).": [
    "Maglagay ng display name (hanggang 100 character).",
    "Enter a display name (up to 100 characters).",
  ],
  "Maglagay ng room name (hanggang 100 character).": [
    "Maglagay ng room name (hanggang 100 character).",
    "Enter a room name (up to 100 characters).",
  ],
  "Maglagay ng title.": ["Maglagay ng title.", "Enter a title."],
  "Maikling description ng photo": [
    "Maikling description ng photo",
    "Short photo description",
  ],
  "Makikita lang ng applicant ang contact at direksyon pagkatapos ma-approve ang booking.":
    [
      "Makikita lang ng applicant ang contact at direksyon pagkatapos ma-approve ang booking.",
      "Applicants see contact details and directions after approval.",
    ],
  "Makikita ng visitors ang published descriptions, photos, approximate location, prices, and vacancy. Contact details appear if the owner publishes a Messenger username or chooses to share a phone number. Keep exact addresses, IDs, and private contact details out of public text and photos.":
    [
      "Makikita ng lahat ang published na detalye, photos, approximate na lokasyon, presyo, at vacancy. Lalabas ang Messenger username o phone kung piniling i-share ng owner. Huwag isama ang eksaktong address, ID, o private contact details sa public na text at photos.",
      "Visitors can see published descriptions, photos, approximate locations, prices, and vacancies. A Messenger username or phone appears if the owner chooses to share it. Keep exact addresses, IDs, and private contact details out of public text and photos.",
    ],
  "Makikita sa Hanap ang mga naka-save at kamakailang tiningnang listing.": [
    "Makikita sa Hanap ang mga naka-save at kamakailang tiningnang listing.",
    "Find your saved and recently viewed listings in Search.",
  ],
  "Malapit na school": ["Malapit na school", "Nearby school"],
  "Mark paid": ["I-record ang bayad", "Mark paid"],
  "Markahang nabasa lahat": ["Markahang nabasa lahat", "Mark all as read"],
  "May account na? Mag-log in": [
    "May account na? Mag-log in",
    "Already have an account? Sign in",
  ],
  "May demo account na para sa email na ito.": [
    "May demo account na para sa email na ito.",
    "A demo account already exists for this email.",
  ],
  "May kaparehong listing URL na.": [
    "May kaparehong listing URL na.",
    "This listing URL is already in use.",
  ],
  "May kaparehong pangalan ng bed.": [
    "May kaparehong pangalan ng bed.",
    "This bed name is already in use.",
  ],
  "May kaparehong pangalan ng room.": [
    "May kaparehong pangalan ng room.",
    "This room name is already in use.",
  ],
  "May kaparehong pangalan o listing URL na. Gumamit ng ibang value.": [
    "May kaparehong pangalan o listing URL na. Gumamit ng ibang value.",
    "This name or listing URL is already in use. Choose a different one.",
  ],
  "May naka-assign na tenant sa bed na ito.": [
    "May naka-assign na tenant sa bed na ito.",
    "A tenant is already assigned to this bed.",
  ],
  "May naka-assign nang tenant sa bed na ito.": [
    "May naka-assign nang tenant sa bed na ito.",
    "A tenant is already assigned to this bed.",
  ],
  "May naka-reserve o occupied na bed sa petsang ito.": [
    "May naka-reserve o occupied na bed sa petsang ito.",
    "A bed is reserved or occupied during these dates.",
  ],
  "May nakakabit pang record, gaya ng tenant, kaya hindi ito puwedeng burahin.":
    [
      "May nakakabit pang record, gaya ng tenant, kaya hindi ito puwedeng burahin.",
      "A linked record such as a tenancy or reservation prevents deletion.",
    ],
  "May nakakabit pang tenant record kaya hindi ito puwedeng burahin.": [
    "May nakakabit pang tenant record kaya hindi ito puwedeng burahin.",
    "A linked tenant record prevents deletion.",
  ],
  "May payment records pa ang tenant. Gamitin ang move-out para ma-release ang bed.":
    [
      "May payment records pa ang tenant. Gamitin ang move-out para ma-release ang bed.",
      "This tenant has payment records. Record a move-out to release the bed.",
    ],
  "May photo na hindi mabuksan o ma-compress.": [
    "May photo na hindi mabuksan o ma-compress.",
    "A photo could not be opened or compressed.",
  ],
  "Messenger username (optional)": [
    "Messenger username (opsyonal)",
    "Messenger username (optional)",
  ],
  "Messenger username lang ang ilagay, halimbawa Town.House.": [
    "Messenger username lang ang ilagay, halimbawa Town.House.",
    "Enter only the Messenger username, for example Town.House.",
  ],
  "Mga area": ["Mga area", "Areas"],
  "Mga bedspace": ["Mga bedspace", "Bedspaces"],
  "Mga booking ko": ["Mga booking ko", "My bookings"],
  "Mga booking request": ["Mga booking request", "Booking requests"],
  "Mga house ko": ["Mga house ko", "My houses"],
  "Mga school": ["Mga school", "Schools"],
  "Monthly · ₱399": ["Buwan-buwan · ₱399", "Monthly · ₱399"],
  "Move-in date": ["Petsa ng move-in", "Move-in date"],
  "Move-out date": ["Petsa ng move-out", "Move-out date"],
  "Na-confirm ang vacancy.": ["Na-confirm ang vacancy.", "Vacancy confirmed."],
  "Na-record ang rent status.": [
    "Na-record ang rent status.",
    "Rent status recorded.",
  ],
  "Na-record ang tenant sa rent tracker.": [
    "Na-record ang tenant sa rent tracker.",
    "Tenant recorded in the rent tracker.",
  ],
  "Na-save na.": ["Na-save na.", "Saved."],
  "Na-save sa demo browser.": [
    "Na-save sa demo browser.",
    "Saved in this demo browser.",
  ],
  "Na-send ang booking request.": [
    "Na-send ang booking request.",
    "Booking request sent.",
  ],
  "Na-send ang report.": ["Na-send ang report.", "Report submitted."],
  "Na-update ang booking.": ["Na-update ang booking.", "Booking updated."],
  "Na-upload na ang photo.": ["Na-upload na ang photo.", "Photo uploaded."],
  "Na-visit mo na ba ang property in person? I-confirm para ipakita ang Verified badge.":
    [
      "Na-visit mo na ba ang property in person? I-confirm para ipakita ang Verified badge.",
      "Did you visit the property in person? Confirm to display the Verified badge.",
    ],
  "Nabura ang house. May photo file na hindi nabura sa Storage.": [
    "Nabura ang house. May photo file na hindi nabura sa Storage.",
    "House deleted. A photo file could not be deleted from Storage.",
  ],
  "Nabura ang listing record. Hindi nabura ang file sa Storage.": [
    "Nabura ang listing record. Hindi nabura ang file sa Storage.",
    "Listing record deleted. The file could not be deleted from Storage.",
  ],
  "Nabura na.": ["Nabura na.", "Deleted."],
  "Nag-a-upload…": ["Nag-a-upload…", "Uploading…"],
  "Nag-expire na ang booking request.": [
    "Nag-expire na ang booking request.",
    "The booking request has expired.",
  ],
  "Naka-hide ng admin": ["Naka-hide ng admin", "Hidden by admin"],
  "Naka-hide ng admin ang listing.": [
    "Naka-hide ng admin ang listing.",
    "An admin hid this listing.",
  ],
  "Naka-log in sa demo.": ["Naka-log in sa demo.", "Signed in to the demo."],
  "Nearby landmark": ["Malapit na landmark", "Nearby landmark"],
  Occupied: ["May tenant", "Occupied"],
  "Open SMS draft": ["Buksan ang SMS draft", "Open SMS draft"],
  "Owner dashboard": ["Dashboard ng owner", "Owner dashboard"],
  "Owner login": ["Login ng owner", "Owner login"],
  "Owner navigation": ["Navigation ng owner", "Owner navigation"],
  "Owner responsibilities": [
    "Responsibilidad ng owner",
    "Owner responsibilities",
  ],
  "Owner stats": ["Stats ng owner", "Owner stats"],
  "Owners at plans": ["Owners at plans", "Owners and plans"],
  "Owners can update their dashboard records. Contact the listing owner about tenant records they added. Deleted data can remain in backups until those copies expire.":
    [
      "Puwedeng i-update ng owner ang records sa dashboard. Kontakin ang listing owner tungkol sa tenant records na inilagay nila. Puwedeng manatili ang binurang data sa backup hanggang mag-expire ito.",
      "Owners can update their dashboard records. Contact the listing owner about tenant records they added. Deleted data can remain in backups until those copies expire.",
    ],
  "Paid until": ["Bayad hanggang", "Paid until"],
  "Pakisubukan ulit mamaya.": ["Pakisubukan ulit mamaya.", "Try again later."],
  "Pakisuri ang booking details at contact number.": [
    "Pakisuri ang booking details at contact number.",
    "Check the booking details and contact number.",
  ],
  "Pakisuri ang demo email at password.": [
    "Pakisuri ang demo email at password.",
    "Check the demo email and password.",
  ],
  "Pakisuri ang lokasyon at approximate pin.": [
    "Pakisuri ang lokasyon at approximate pin.",
    "Check the location and approximate pin.",
  ],
  "Pakisuri ang mensahe.": ["Pakisuri ang mensahe.", "Check your message."],
  "Pakisuri ang plan, mga petsa at payment method.": [
    "Pakisuri ang plan, mga petsa at payment method.",
    "Check the plan, dates, and payment method.",
  ],
  "Pakisuri ang private contact details.": [
    "Pakisuri ang private contact details.",
    "Check the private contact details.",
  ],
  "Pakisuri ang rent month, payment date at paraan ng bayad.": [
    "Pakisuri ang rent month, payment date at paraan ng bayad.",
    "Check the rent month, payment date, and payment method.",
  ],
  "Pakisuri ang tenant details, petsa at bed assignment.": [
    "Pakisuri ang tenant details, petsa at bed assignment.",
    "Check the tenant details, dates, and bed assignment.",
  ],
  "Pangalan ng bed": ["Pangalan ng bed", "Bed name"],
  "Pangalan ng house": ["Pangalan ng house", "House name"],
  "Pangalan ng room": ["Pangalan ng room", "Room name"],
  "Pangalan ng tenant": ["Pangalan ng tenant", "Tenant name"],
  "Paraan hindi nakalagay": ["Paraan hindi nakalagay", "Method not recorded"],
  "Paraan ng bayad": ["Paraan ng bayad", "Payment method"],
  "Payment history (": ["History ng bayad (", "Payment history ("],
  "Payment method": ["Paraan ng bayad", "Payment method"],
  "Petsa ng bayad": ["Petsa ng bayad", "Payment date"],
  "Phone (international format)": [
    "Phone (international format)",
    "Phone (international format)",
  ],
  "Photo placeholder": ["Walang photo", "Photo placeholder"],
  "Privacy policy": ["Patakaran sa privacy", "Privacy policy"],
  "Private Messenger username": [
    "Pribadong Messenger username",
    "Private Messenger username",
  ],
  "Private phone (+63…)": ["Pribadong phone (+63…)", "Private phone (+63…)"],
  "Private booking contacts": [
    "Pribadong contact para sa booking",
    "Private booking contacts",
  ],
  "Public contact options": [
    "Public contact details",
    "Public contact options",
  ],
  "Public kapag published ang house": [
    "Public kapag published ang house",
    "Public when the house is published",
  ],
  "Public listings": ["Mga public listing", "Public listings"],
  "Publish accurate details and photos you have permission to share. Confirm or update vacancy when it changes. Keep private tenant information in the owner workspace and record only what you need. Tuluyan can hide misleading or unsafe listings.":
    [
      "I-publish ang tamang details at photos na may permiso kang i-share. I-update ang vacancy kapag may pagbabago. Itago ang private tenant details sa owner dashboard at ilagay lang ang kailangan. Puwedeng i-hide ng Tuluyan ang mapanlinlang o unsafe na listing.",
      "Publish accurate details and photos you have permission to share. Confirm or update vacancy when it changes. Keep private tenant information in the owner workspace and record only what you need. Tuluyan can hide misleading or unsafe listings.",
    ],
  Published: ["Naka-publish", "Published"],
  "Pumasok bilang demo admin": [
    "Pumasok bilang demo admin",
    "Enter as demo admin",
  ],
  "Pumili ng bed": ["Pumili ng bed", "Choose a bed"],
  "Pumili ng buong lokasyon sa listahan.": [
    "Pumili ng buong lokasyon sa listahan.",
    "Choose the complete location from the list.",
  ],
  "Pumili ng dahilan.": ["Pumili ng dahilan.", "Choose a reason."],
  "Pumili ng JPEG, PNG, o WebP hanggang 20 MB at ilarawan ang photo.": [
    "Pumili ng JPEG, PNG, o WebP hanggang 20 MB at ilarawan ang photo.",
    "Choose a JPEG, PNG, or WebP up to 20 MB and describe the photo.",
  ],
  "Pumili ng listing action.": [
    "Pumili ng listing action.",
    "Choose a listing action.",
  ],
  "Pumili ng petsa mula move-in hanggang ngayong araw.": [
    "Pumili ng petsa mula move-in hanggang ngayong araw.",
    "Choose a date between move-in and today.",
  ],
  "Pumili ng rent month na sakop ng tenancy at petsa ng bayad hanggang ngayon.":
    [
      "Pumili ng rent month na sakop ng tenancy at petsa ng bayad hanggang ngayon.",
      "Choose a rent month covered by the tenancy and a payment date up to today.",
    ],
  "Pumili ng vacancy action.": [
    "Pumili ng vacancy action.",
    "Choose a vacancy action.",
  ],
  "Puwedeng i-record ang tenant mula sa move-in date hanggang matapos ang booking.":
    [
      "Puwedeng i-record ang tenant mula sa move-in date hanggang matapos ang booking.",
      "The tenant can be recorded between move-in and the end of the booking.",
    ],
  "Record a fictional in-person visit?": [
    "Mag-record ng fictional na in-person visit?",
    "Record a fictional in-person visit?",
  ],
  "Record move-out": ["I-record ang move-out", "Record move-out"],
  "Reference note": ["Note sa reference", "Reference note"],
  "Rent entries and reminders are for recordkeeping. The ₱399 monthly owner plan is tracked manually when a payment is received separately by GCash or cash. Tuluyan does not collect or process money through the app.":
    [
      "Pang-record lang ang rent entries at reminders. Manual na nire-record ang ₱399 monthly owner plan kapag may natanggap na bayad sa GCash o cash sa labas ng app. Walang kinokolekta o pinoprosesong pera ang Tuluyan.",
      "Rent entries and reminders are for recordkeeping. The ₱399 monthly owner plan is tracked manually when a payment is received separately by GCash or cash. Tuluyan does not collect or process money through the app.",
    ],
  "Rent month": ["Buwan ng rent", "Rent month"],
  "Rent ngayong buwan ·": ["Rent ngayong buwan ·", "This month’s rent ·"],
  "Rent reminder": ["Paalala sa rent", "Rent reminder"],
  "Rent tracking and owner plans": [
    "Rent tracking at owner plans",
    "Rent tracking and owner plans",
  ],
  "Rooms at beds": ["Rooms at beds", "Rooms and beds"],
  "Sandali, nilo-load ang page…": [
    "Sandali, nilo-load ang page…",
    "Loading the page…",
  ],
  "Sandali…": ["Sandali…", "One moment…"],
  "School o area": ["School o area", "School or area"],
  "Search filters": ["Mga filter sa search", "Search filters"],
  "Skip to content": ["Dumiretso sa content", "Skip to content"],
  "Stale · Lagpas 45 araw": ["Stale · Lagpas 45 araw", "Stale · Over 45 days"],
  "Subukan ang ibang area, budget, o amenities.": [
    "Subukan ang ibang area, budget, o amenities.",
    "Try another area, budget, or amenity.",
  ],
  "Subukan ulit": ["Subukan ulit", "Try again"],
  "Supabase handles owner authentication and stores listing and owner records. Owners can keep tenant names, contact details, assignments, and rent notes in their private workspace. Tuluyan admins manage public listings and manual owner-plan records. Put only the information needed for managing the tenancy in the tracker.":
    [
      "Supabase ang humahawak ng login at nag-iimbak ng listing at owner records. Puwedeng i-save ng owner ang pangalan, contact, assignment, at rent notes ng tenant sa private dashboard. Tuluyan admins ang nagma-manage ng public listings at manual owner-plan records. Ilagay lang sa tracker ang kailangan sa pag-manage ng tenancy.",
      "Supabase handles owner authentication and stores listing and owner records. Owners can keep tenant names, contact details, assignments, and rent notes in their private workspace. Tuluyan admins manage public listings and manual owner-plan records. Put only the information needed for managing the tenancy in the tracker.",
    ],
  "Taglish draft": ["Taglish na draft", "Message draft"],
  "Tenants at payment history": [
    "Tenants at payment history",
    "Tenants and payment history",
  ],
  "Tenants at rent": ["Tenants at rent", "Tenants and rent"],
  "Terms of use": ["Mga tuntunin sa paggamit", "Terms of use"],
  "Tingnan ang demo listing": ["Tingnan ang demo listing", "View demo listing"],
  "Tingnan ang inbox para sa confirmation link, tapos mag-log in.": [
    "Tingnan ang inbox para sa confirmation link, tapos mag-log in.",
    "Check your inbox for the confirmation link, then sign in.",
  ],
  "Tingnan ang listing": ["Tingnan ang listing", "View listing"],
  "Tingnan ang public listing": [
    "Tingnan ang public listing",
    "View public listing",
  ],
  "total beds": ["beds lahat", "total beds"],
  "Tuluyan counts listing views and clicks on Messenger, Call, and SMS. A count records the listing, action, and time. Messenger and your phone or SMS app handle messages and calls under their own privacy practices. We use session cookies for login. Demo edits and sample account data stay in browser storage, which you can clear in your browser settings.":
    [
      "Binibilang ng Tuluyan ang views at taps sa Messenger, Call, at SMS. Nire-record ang listing, action, at oras. Ang Messenger at phone o SMS app mo ang humahawak sa tawag at messages ayon sa sarili nilang privacy practices. Gumagamit kami ng session cookies para sa login. Nananatili sa browser ang demo edits at sample account data. Puwede mong i-clear ang mga ito sa browser settings.",
      "Tuluyan counts listing views and clicks on Messenger, Call, and SMS. A count records the listing, action, and time. Messenger and your phone or SMS app handle messages and calls under their own privacy practices. We use session cookies for login. Demo edits and sample account data stay in browser storage, which you can clear in your browser settings.",
    ],
  "Tuluyan is a nationwide boarding-house directory and owner record tracker.":
    [
      "Directory ng boarding house sa buong Pilipinas ang Tuluyan, na may tools para sa owner records.",
      "Tuluyan is a nationwide boarding-house directory and owner record tracker.",
    ],
  Unavailable: ["Hindi available", "Unavailable"],
  "Viewings, verification, and payments": [
    "Pagbisita, verification, at bayad",
    "Viewings, verification, and payments",
  ],
  "Visits, contact taps, and browser storage": [
    "Views, contact taps, at browser storage",
    "Visits, contact taps, and browser storage",
  ],
  "Wala ka pang house.": ["Wala ka pang house.", "You don’t have a house yet."],
  "Wala ka pang house. Gumawa ng listing para makapagsimula.": [
    "Wala ka pang house. Gumawa ng listing para makapagsimula.",
    "You don’t have a house yet. Post a listing to get started.",
  ],
  "Wala pang contact details.": [
    "Wala pang contact details.",
    "No contact details yet.",
  ],
  "Wala pang kumpirmasyon": [
    "Wala pang kumpirmasyon",
    "Vacancy hasn’t been confirmed yet",
  ],
  "Wala pang listings": ["Wala pang listings", "No listings yet"],
  "Wala pang listings na mare-review.": [
    "Wala pang listings na mare-review.",
    "No listings to review yet.",
  ],
  "Wala pang na-record na bayad.": [
    "Wala pang na-record na bayad.",
    "No payments recorded yet.",
  ],
  "Wala pang notifications.": [
    "Wala pang notifications.",
    "No notifications yet.",
  ],
  "Wala pang owner profiles.": [
    "Wala pang owner profiles.",
    "No owner profiles yet.",
  ],
  "Wala pang photos.": ["Wala pang photos.", "No photos yet."],
  "Wala pang tenant records.": [
    "Wala pang tenant records.",
    "No tenant records yet.",
  ],
  "Walang bed na puwedeng baguhin.": [
    "Walang bed na puwedeng baguhin.",
    "No eligible bed can be updated.",
  ],
  "Walang bed na puwedeng i-assign. Magdagdag ng bed o i-record ang move-out ng tenant.":
    [
      "Walang bed na puwedeng i-assign. Magdagdag ng bed o i-record ang move-out ng tenant.",
      "No bed is available for assignment. Add a bed or record a tenant’s move-out.",
    ],
  "Walang listing na makita": ["Walang listing na makita", "Listing not found"],
  "Walang maximum": ["Walang maximum", "No maximum"],
  "Walang minimum": ["Walang minimum", "No minimum"],
  "Walang nakalistang amenities.": [
    "Walang nakalistang amenities.",
    "No amenities listed.",
  ],
  "Walang nakalistang house rules.": [
    "Walang nakalistang house rules.",
    "No house rules listed.",
  ],
  "Walang outstanding rent ngayong buwan.": [
    "Walang outstanding rent ngayong buwan.",
    "No outstanding rent this month.",
  ],
  "Walang record": ["Walang record", "No record"],
  "Walang rent na nakalagay": ["Walang rent na nakalagay", "Rent not listed"],
  "Walang tugma sa filters": [
    "Walang tugma sa filters",
    "No listings match these filters",
  ],
  "Women only": ["Babae lang", "Women only"],
  "Men only": ["Lalaki lang", "Men only"],
  "Any gender": ["Kahit anong gender", "Any gender"],
  Availability: ["Vacancy", "Availability"],
  "Full · Walang bakanteng bed": [
    "Full · Walang bakanteng bed",
    "Full · No beds available",
  ],
  Tubig: ["Tubig", "Water"],
  Kuryente: ["Kuryente", "Electricity"],
  Kitchen: ["Kusina", "Kitchen"],
  "Shared kitchen": ["Shared na kusina", "Shared kitchen"],
  "Private CR": ["Sariling CR", "Private CR"],
  "Laundry area": ["Labahan", "Laundry area"],
  "Electric fan": ["Bentilador", "Electric fan"],
  "Study desk": ["Desk pang-aral", "Study desk"],
  "Common dining area": ["Shared dining area", "Common dining area"],
  "Water refill station": ["Refill station ng tubig", "Water refill station"],
  "Individual locker": ["Sariling locker", "Individual locker"],
  "Shared wash area": ["Shared na hugasan", "Shared wash area"],
  "No pets": ["Bawal ang pets", "No pets"],
  "No visitors": ["Bawal ang bisita", "No visitors"],
  "No smoking": ["Bawal manigarilyo", "No smoking"],
  Closed: ["Sarado", "Closed"],
  "Due today": ["Due ngayon", "Due today"],
  Paid: ["Bayad na", "Paid"],
  Overdue: ["Late na", "Overdue"],
  Upcoming: ["Paparating", "Upcoming"],
  "No rent due": ["Walang due na rent", "No rent due"],
  "Listing views": ["Views ng listing", "Listing views"],
  "Messenger taps": ["Mga tap sa Messenger", "Messenger taps"],
  "Call taps": ["Mga tap sa Call", "Call taps"],
  "SMS taps": ["Mga tap sa SMS", "SMS taps"],
  Notifications: ["Mga notification", "Notifications"],
  Bago: ["Bago", "New"],
  "Pending na booking": ["Pending na booking", "Pending booking"],
  "May bagong booking request": [
    "May bagong booking request",
    "New booking request",
  ],
  "Aprubado ang booking": ["Aprubado ang booking", "Booking approved"],
  "Tinanggihan ang booking": ["Tinanggihan ang booking", "Booking declined"],
  "Kinansela ang booking": ["Kinansela ang booking", "Booking cancelled"],
  "Tapos na ang booking": ["Tapos na ang booking", "Booking completed"],
  "Nag-expire ang booking request": [
    "Nag-expire ang booking request",
    "Booking request expired",
  ],
  "May bagong mensahe sa booking": [
    "May bagong mensahe sa booking",
    "New booking message",
  ],
  "Magtanong sa owner": ["Magtanong sa owner", "Inquire with owner"],
  Hanap: ["Hanap", "Search"],
  Account: ["Account ko", "Account"],
  "360° panorama (2:1)": ["360° panorama (2:1)", "360° panorama (2:1)"],
  Gender: ["Para kanino", "Gender"],
  Email: ["Email", "Email"],
  Password: ["Password", "Password"],
  "Min rent (₱)": ["Mababang rent (₱)", "Min rent (₱)"],
  "Max rent (₱)": ["Mataas na rent (₱)", "Max rent (₱)"],
  Photos: ["Mga photo", "Photos"],
  "House rules": ["Rules sa house", "House rules"],
  "Markahang full": ["Markahang full", "Mark full"],
  "May bakante": ["May bakante", "Set available"],
  Vacancy: ["Mga bakante", "Vacancy"],
  Analytics: ["Mga stats", "Analytics"],
  "Demo views in this browser": [
    "Demo views sa browser na ito",
    "Demo views in this browser",
  ],
  "Lahat ng na-record na views": [
    "Lahat ng na-record na views",
    "All recorded views",
  ],
  "Contact taps": ["Mga contact tap", "Contact taps"],
  "Demo taps in this browser": [
    "Demo taps sa browser na ito",
    "Demo taps in this browser",
  ],
  "Messenger, call at SMS": [
    "Messenger, call at SMS",
    "Messenger, call and SMS",
  ],
  "Occupancy rate": ["Occupancy", "Occupancy rate"],
  "Collected this month": ["Natanggap ngayong buwan", "Collected this month"],
  Other: ["Iba pa", "Other"],
  "Listing unavailable": ["Hindi available ang listing", "Listing unavailable"],
  "Mag-post ng bedspace": ["Mag-post ng bedspace", "Post a bedspace"],
  "Future search alerts": ["Future search alerts", "Future search alerts"],
  "Bedspaces across the Philippines": [
    "Mga bedspace sa buong Pilipinas",
    "Bedspaces across the Philippines",
  ],
};

export function translate(language: Language, text: string) {
  const key = text.replace(/\s+/g, " ").trim();
  const translated = Object.hasOwn(copy, key)
    ? copy[key][language === "fil" ? 0 : 1]
    : undefined;
  return translated ?? text;
}
