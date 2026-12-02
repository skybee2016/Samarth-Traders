SAMARTH TRADERS — WEBSITE CONCEPT
Open index.html in a modern browser, or upload the contents of this directory to a web host. No build step, external font, API key, or server is required.

Business details come from supplied signage and bill. The original Google Maps link is preserved. Confirm WhatsApp registration, product range and availability with the owner. Images are photorealistic generated illustrations, not actual premises or stock photographs. The enquiry form and basket open WhatsApp, with no payment or backend. Search filters on input and jumps to results on submit. Internet is needed for Google Maps, WhatsApp and the optional Google font.

WORDPRESS MIGRATION PLAN
1. Create a custom theme with style.css theme header, functions.php to enqueue stylesheet and JS, header.php/footer.php, front-page.php, and assets directory.
2. Transfer HTML sections into template parts with the same class names and CSS. Keep local assets and replace their URLs using get_template_directory_uri().
3. Move product array to a custom post type with category, Marathi label, image and enquiry fields (or WooCommerce catalogue mode). Pass product data to JS with wp_localize_script and replace hardcoded assets with theme URLs.
4. Store contact and WhatsApp configuration in WordPress theme options. Retain search/filter/basket and mobile CSS. Test against the static version at matching viewport sizes. WordPress theme is not included in this concept ZIP; later conversion is possible with this architecture.
