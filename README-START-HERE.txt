ARMS WEBSITE REVAMP — QUICK START
=================================

WHAT'S INCLUDED
- index.html       Homepage
- about.html       About ARMS (created because an about page was linked but not supplied)
- demo.html        Dashboard previews using the supplied screenshots
- pricing.html     License plans (values preserved from the supplied pricing page)
- download.html    Android app information and APK download link
- contact.html     Contact information and enquiry form
- login.html       Link to the existing ARMS web application
- style.css        Complete design system and responsive styling
- main.js          Navigation, scroll reveal, screenshot lightbox and contact form behavior
- assets/          Supplied ARMS logos and dashboard screenshots

INSTALL
1. Make a backup of your current website folder.
2. Copy the contents of this folder into the folder that serves your public website.
3. Keep the assets folder alongside the HTML files. Do not move the images unless you update their paths.
4. Put your Android package in the same root folder as the HTML files and name it exactly ARMS.apk. The APK itself was not included in the supplied files.
5. Upload/deploy the folder and test all links on both desktop and mobile.

IMPORTANT NOTES
- The public login button continues to https://arms-webapp.vercel.app.
- The enquiry form submits JSON to https://arms-webapp.onrender.com/api/inquiries when the visitor clicks "Prepare email enquiry".
- The enquiry API is hosted at https://arms-webapp.onrender.com/api/inquiries; no local backend is required for the static site.
- The supplied files included an admin mobile screenshot (phone.jpg), a faculty dashboard and a student dashboard. No separate admin desktop screenshot was supplied, so the demo page clearly labels the admin capture as a mobile view.
- The original pricing page lists ₹12,000/year, ₹10,200/year and ₹9,000/year. Those displayed rates and savings claims are retained. Confirm tax/payment terms before publishing a commercial quote.
- The APK link remains ARMS.apk. It will 404 until you add that file.

CUSTOMISE
- Brand colours and spacing: edit :root variables at the top of style.css.
- Navigation and footer: repeated in each HTML page.
- Contact destination: search for arms-support@gmail.com in contact.html and main.js.
- Main app destination: search for https://arms-webapp.vercel.app in login.html.

This is a static website. No build step or npm install is required. Google Fonts are loaded online; local system fonts are used as fallbacks.
