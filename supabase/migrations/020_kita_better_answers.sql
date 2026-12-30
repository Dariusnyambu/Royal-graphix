-- Run after importing the 10,000 questions
begin;
alter table public.kita_knowledge disable trigger kita_log;

update public.kita_knowledge k
set answer = v.new_answer, updated_at = now()
from (values
  ('Hello and welcome to Royal Graphix! It’s lovely to hear from you. What can we help you with today?',
   'Hello and welcome to Royal Graphix! We help with websites, mobile apps and graphic design. What can we help you with today?'),

  ('Good to hear from you! We’re here to help with creative and digital enquiries. What brings you our way today?',
   'Hello! Great to hear from you. You can ask about websites, apps, logos, branding or print design. What brings you our way?'),

  ('Hi, thanks for stopping by Royal Graphix. Feel free to tell us what you have in mind. What would you like help with?',
   'Good morning, and welcome to Royal Graphix! Tell us what you''re working on, big or small. What would you like help with?'),

  ('Welcome! You can ask about a project, a service or the next steps. What are you looking to get done?',
   'Good afternoon! You can ask about our services, a project you have in mind or how to get started. What are you looking to do?'),

  ('You’re very welcome; we’re glad the information helped. Is there anything else you’d like to ask?',
   'You''re very welcome! Is there anything else you''d like to ask?'),

  ('It’s our pleasure, and thank you for considering Royal Graphix. Would you like help with anything else?',
   'It''s our pleasure. Thank you for considering Royal Graphix. Can we help with anything else?'),

  ('Happy to help! If another question comes up, we’re right here. Is there anything more you’d like to know?',
   'Happy to help! If anything is still unclear, just ask. Is there more you''d like to know?'),

  ('Thanks for reaching out to us; we appreciate it. Would you like to take the next step or ask one more question?',
   'Glad that helped. When you''re ready, you can request a quotation through our contact page. Would you like to ask anything first?'),

  ('No problem at all; take the time you need and feel free to return when you’re ready. Would you like us to leave you with any key information?',
   'No problem, take your time. You can reach us on +254 708 039 015 or info@royalgraphix.co.ke. Is there anything to note before you go?'),

  ('That’s completely fine; we’ll be happy to continue when it suits you. Is there anything you’d like clarified before you go?',
   'That''s completely fine. A short note of your goal, budget and deadline will make the next conversation easier. Anything you''d like clarified?'),

  ('Thank you for considering Royal Graphix. We hope to hear from you when the timing is right. Would a short summary of the next steps be useful?',
   'Thank you for chatting with us. When you''re ready, call +254 708 039 015 or email info@royalgraphix.co.ke. Have a lovely day!'),

  ('A clear website brief starts with the purpose of the site, the people it should reach, and the action visitors should take. What would you most like visitors to do on the website?',
   'We design and build business websites that explain what you do, show your services and make it easy to contact you. It helps to know your pages, any features you need and examples you like. What should visitors do on your site?'),

  ('A redesign can improve the site''s appearance, navigation, mobile experience, content and enquiry journey; the current site is a useful starting point. Could you share the current website link and the main change you want?',
   'We can review your current website and improve its look, mobile experience, content and enquiry journey. You can also try the SEO checker on our Free Tools page first. What is the website link, and what bothers you most about it?'),

  ('An online shop can organise products, display prices and guide customers through enquiries or checkout, depending on the agreed requirements. What products would you like to sell online?',
   'An online shop can include product listings, a cart, payment options such as M-Pesa and order management, depending on what we agree. What would you like to sell?'),

  ('A booking site can present services and collect appointment requests, with availability and confirmation rules planned around your workflow. What do customers need to book?',
   'A booking website can show your services, collect appointment requests and send confirmations based on your availability and rules. What do your customers need to book?'),

  ('A portfolio should make your best work easy to browse and explain what you offer, who you help and how people can contact you. Which projects would you most like to showcase?',
   'A portfolio website shows your best work, explains your services and gives people a clear way to hire you. Which work would you like to showcase?'),

  ('A focused landing page gives one offer or campaign a clear message and a straightforward next step for visitors. What product, service or campaign is the page promoting?',
   'A landing page focuses on one offer, with a clear message, supporting details and a single call to action such as calling or ordering. What are you promoting?'),

  ('Good website content explains your offer in plain language and answers the questions customers are likely to have. Do you already have draft text, or would you need help preparing it?',
   'We can help shape your website wording: your introduction, services, common questions and contact details, written in plain language. Do you have any draft text?'),

  ('A domain is the address people use to find your website; an existing domain may be usable once its ownership and settings are checked. Have you already registered a domain name?',
   'Your domain is your web address, such as yourbusiness.co.ke. You can check names with the domain checker on our Free Tools page, then confirm with a registrar. Do you have a name in mind?'),

  ('Hosting is where the website files and services run; the suitable arrangement depends on the site''s technology, traffic and maintenance needs. Do you currently have a hosting provider?',
   'Hosting keeps your website online. The right option depends on your site''s size, technology and expected visitors, and ongoing costs should be agreed separately. Do you already have a hosting provider?'),

  ('A domain-based business email can present a more consistent identity, and the setup depends on the domain and email provider. Do you already own the domain you want to use?',
   'A business email such as info@yourbusiness.co.ke looks more professional than a free address. It needs a domain and an email provider. Do you already own a domain?'),

  ('An app project begins by defining its users, core tasks and the platforms it needs to support before deciding the technical approach. What is the main thing people should be able to do in the app?',
   'We build mobile apps starting from who will use them, the main tasks and whether you need Android, iOS or both. What should people be able to do in your app?'),

  ('An early idea is enough to start; we can help separate the essential first-release features from ideas that can wait. Who would use the app, and what problem should it solve?',
   'A rough idea is enough to start. We can help you pick the essential features for a first version and leave the rest for later. What problem will your app solve, and for whom?'),

  ('A useful logo should suit the business, remain legible at different sizes and work across digital and print materials. What is the business name and what feeling should the logo communicate?',
   'We design logos that stay clear on signs, print, social media and small screens. It helps to know your business, audience and colours you like. What is your business name?'),

  ('A logo refresh can retain recognisable elements while improving clarity, balance and suitability for current uses. Would you like to keep any part of the current logo?',
   'We can refresh your logo while keeping what customers already recognise, making it cleaner and easier to use. What would you like to keep or change?'),

  ('A brand identity can bring together the logo, colours, typography and visual rules so the business looks consistent. Is this a new brand or an update to an existing one?',
   'A brand identity brings together your logo, colours, fonts and usage rules so everything looks consistent. You can explore ideas with our free palette and font tools. Is this a new or existing brand?'),

  ('A business card needs clear contact details, readable hierarchy and artwork prepared to the printer''s specifications. Do you have the wording and contact details ready?',
   'We design business cards with a clear layout and print-ready files. Have ready your name, role, phone, email, website and logo. Do you have these details?'),

  ('A strong poster makes the key message, event or offer easy to notice and includes the details people need to act. What is the poster promoting, and where will it be displayed?',
   'A good poster makes the offer or event clear at a glance, with date, place, price and contacts where relevant. What is it promoting, and where will it appear?'),

  ('A flyer works best when the main offer is clear, the important details are easy to scan and the call to action is visible. Is the flyer for print, digital sharing or both?',
   'A flyer should lead with your main offer and end with a clear action, such as a phone number or QR code. Will it be printed, shared online or both?'),

  ('Banner artwork should be planned around its final dimensions, viewing distance and placement so the message remains readable. What size and location is the banner intended for?',
   'Banner designs depend on the final size and viewing distance, so text must stay large and simple. What size do you need, and where will it hang?'),

  ('Social graphics should match the brand and be sized for the platforms where they will appear. Which social platforms are you preparing content for?',
   'We create social media graphics that match your brand and fit each platform''s sizes, from single posts to campaign sets. Which platforms do you use?'),

  ('Packaging design needs to balance brand presentation, product information, practical dimensions and printer requirements. What product and packaging format are you working with?',
   'Packaging design covers your branding, product information and the exact dimensions your printer needs. What is the product, and what kind of package is it?'),

  ('A label should make the product identity and required information clear while fitting the container and print area. What are the label dimensions and product details?',
   'A product label must fit the container and show the required details clearly. Check any rules that apply to your product category. What are the label size and product?'),

  ('The right editing approach depends on the image and the intended result, such as cleanup, resizing, retouching or background changes. What would you like changed in the image?',
   'We can help with cleanup, retouching, resizing and background changes. A clear, high-resolution original gives the best result. What would you like changed?'),

  ('Background removal can isolate the main subject for a cleaner product image or design asset; the source image quality affects the result. Is the image a product, portrait or another type of subject?',
   'You can try the free Background Remover on our Free Tools page, which works best on photos of people. For products or fine detail, ask our team. What is in your image?'),

  ('Image compression can reduce file size for easier sharing or faster web loading; the best settings depend on the format and quality needed. Where will you use the compressed images?',
   'Our free Image Compressor shrinks JPG, PNG and WebP files in your browser, without uploading them. Where will you use the images?'),

  ('Print-ready artwork should match the printer''s dimensions, bleed, colour and file requirements before production. Has your printer supplied artwork specifications?',
   'Print-ready artwork needs the correct size, bleed, colour mode and file type. Ask your printer for specifications before we finalise. Do you have them?'),

  ('Print suitability depends on pixel dimensions and the physical print size, not just the DPI value shown in an image file. What print size are you aiming for?',
   'Sharpness depends on pixel size and print size. Our free Print Size and DPI Calculator shows whether your image is good enough. What size are you printing?'),

  ('A useful quotation is based on the agreed deliverables, complexity, materials and timing, so the scope needs to be understood first. Which service would you like quoted?',
   'We quote based on your deliverables, features, timeline and materials. For websites, try the cost calculator on our Free Tools page for an estimate and request a quotation. Which service do you need?'),

  ('An invoice records the agreed charges and payment information; the exact details should match the approved project or order. Is this invoice for a completed job or an upcoming project?',
   'For your own business, use the free Invoice Generator on our Free Tools page. For an invoice from Royal Graphix, contact our team on +254 708 039 015. Which do you need?'),

  ('A receipt confirms a payment that has actually been received and should show the relevant transaction details accurately. Would you like a receipt for a particular payment?',
   'For your own customers, use our free Receipt Generator. A receipt for a payment to Royal Graphix is issued after our team confirms it. Which do you need?'),

  ('The budget helps determine priorities and a realistic scope; we can discuss essential features first and optional extras separately. Do you have a budget range you are comfortable sharing?',
   'Sharing a budget range helps us suggest what''s essential now and what can come later. There is no single price for every project. What range are you comfortable with?'),

  ('A reliable timeline depends on the scope, required materials, feedback and any third-party approvals. Do you have a target date or event the work needs to be ready for?',
   'Timelines depend on the scope, how soon materials arrive, feedback and any third-party approvals. We confirm dates after reviewing your needs. When do you need it?'),

  ('Feedback is easiest to action when it identifies the specific item and the change needed; revision arrangements should be confirmed in the project scope. Which part would you like adjusted?',
   'Tell us the exact item and the change you want, ideally with a screenshot. The number of included revisions is set in your quotation. What would you like adjusted?'),

  ('The team can check progress using the project reference or the details already shared in your conversation. Do you have a project reference or the name used for the booking?',
   'I can''t check live project status in this chat. Please call +254 708 039 015 or email info@royalgraphix.co.ke with your name and project reference. Is there anything else I can help with?')
) as v(old_answer, new_answer)
where k.answer = v.old_answer;

alter table public.kita_knowledge enable trigger kita_log;
commit;
