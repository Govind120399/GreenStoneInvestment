# GreenStone Investment

Run locally with Python 3 from this directory using `python3 serve.py` (Windows `py serve.py`). Open http://localhost:3000. Keep the terminal running. The static preview uses extensionless URLs and disables email delivery.

## Deployment

Deploy this folder as a Vercel project using the Other preset and no build step. The serverless function api/sendEmail.js uses Nodemailer. Set EMAIL_USER and EMAIL_PASS (Gmail account and app password) in Vercel, and optionally EMAIL_TO to direct inquiries elsewhere. The default recipient is EMAIL_USER. Never put credentials in front-end files. Run npm ci and npx vercel dev to test the function locally with environment variables set. Test a submission on staging and configure rate limits before public launch.

## Contents and sources

The nine public pages and original assets were recovered from www.greenstone-investment.com and compared with the earlier archive inspection. A fresh read of the supplied ZIP failed on the read-only cloud machine. The serverless email handler is a replacement. The consultation form retains the original field names. Google Ads conversion tracking runs only after successful submission. The original video loads from Google Drive on request. It needs sharing permissions and internet access.

js/site.js contains the shared calculators, interactive growth graph and cursor effects. css/brand.css and css/layout.css style the interface. The calculators use constant nonnegative return assumptions and exclude fees and taxes. Contributions compound monthly from the beginning of each month. Single deposits compound annually. Withdrawals follow monthly growth and stop at depletion. Check historical performance data, marketing claims, testimonials, video access and ad tracking before publishing.

Landscape image https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05
Font Awesome Free 6.0.0 https://fontawesome.com/license/free
