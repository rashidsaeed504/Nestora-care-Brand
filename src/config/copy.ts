/**
 * Centralized Copy & Microcopy for Nestora
 *
 * Keep all customer-facing text, button labels, badges, alerts, and microcopy here.
 * This structure makes it straightforward to introduce Roman Urdu or Nastaliq Urdu later.
 */

export const copy = {
  common: {
    sameDayLahore: 'Same-day in Lahore',
    sameDayBadge: 'Same-Day Delivery in Lahore',
    cashOnDelivery: 'Cash on Delivery',
    codBadge: 'Cash on Delivery (Lahore Only)',
    cityFixed: 'Delivery currently available in Lahore only',
    currencyPrefix: 'Rs.',
    loading: 'Loading...',
    addToCart: 'Add to Cart',
    addedToCart: 'Added to cart',
    outOfStock: 'Out of Stock',
    inStock: 'In Stock',
    viewDetails: 'View Details',
    shopNow: 'Shop Now',
    orderNow: 'Order Now',
    continueShopping: 'Continue Shopping',
    backToHome: 'Back to Home',
    learnMore: 'Learn More',
    close: 'Close',
    contactWhatsApp: 'Chat on WhatsApp',
  },
  nav: {
    home: 'Home',
    shop: 'Shop All',
    categories: 'Categories',
    about: 'About Us',
    contact: 'Contact',
    cart: 'Cart',
    trackOrder: 'Track Order',
    admin: 'Admin',
  },
  home: {
    heroPromise: 'Gentle essentials for mother & baby, delivered to your doorstep today.',
    heroSubtext:
      'Directly handled and hand-delivered by our Lahore team with the care your family deserves.',
    heroCta: 'Shop Essentials',
    categoriesHeading: 'Shop by Category',
    categoriesSubheading:
      'Carefully chosen essentials for tender stages of motherhood and infancy.',
    featuredHeading: 'Featured Essentials',
    featuredSubheading: 'Everyday trusted care products loved by Lahore mothers.',
    sameDayBandHeading: 'Need it today? We deliver today.',
    sameDayBandText:
      'Orders placed before the evening cut-off are hand-delivered the very same day across Lahore.',
    whyUsHeading: 'Why Lahore families choose Nestora',
    whyUsPoints: [
      {
        title: 'Hand-Delivered by Our Team',
        description:
          'No third-party couriers tossing delicate packages. Our own team brings your baby care directly to you.',
      },
      {
        title: 'Curated Gentle Essentials',
        description:
          'Only trusted, authentic mother and baby products. No medicines, no guesswork — just clean, safe daily care.',
      },
      {
        title: 'Cash on Delivery',
        description:
          'Inspect your package when it arrives at your door and pay with simple, stress-free cash.',
      },
    ],
    whatsAppStripHeading: 'Have a question or special request?',
    whatsAppStripText: 'Our Lahore care team is just a WhatsApp message away.',
    whatsAppButton: 'Chat with Us',
  },
  cart: {
    title: 'Your Care Basket',
    emptyTitle: 'Your basket is empty',
    emptySubtext: 'Explore our gentle mother and baby essentials to begin.',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee',
    freeDelivery: 'Free Delivery',
    total: 'Total',
    checkoutButton: 'Proceed to Checkout',
    remove: 'Remove',
    quantity: 'Quantity',
  },
  checkout: {
    title: 'Checkout',
    subheading: 'Same-day delivery anywhere in Lahore. Pay cash upon arrival.',
    customerInfo: 'Your Details',
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g. Fatima Ali',
    phoneLabel: 'Mobile Phone Number',
    phonePlaceholder: '03001234567',
    phoneHint: '11 digits starting with 03 (e.g. 03001234567)',
    areaLabel: 'Area / Neighborhood',
    areaPlaceholder: 'e.g. DHA Phase 5, Gulberg III, Model Town',
    addressLabel: 'Complete Delivery Address',
    addressPlaceholder: 'House/Flat number, Street name, Landmark',
    cityLabel: 'City',
    cityValue: 'Lahore (Same-Day Delivery)',
    notesLabel: 'Special Delivery Instructions (Optional)',
    notesPlaceholder: 'e.g. Please ring bell twice or call on arrival',
    paymentMethodHeading: 'Payment Method',
    codNotice: 'You will pay in cash upon receiving your items from our delivery team.',
    sameDayNotice:
      'Orders placed before cut-off are delivered today. Later orders arrive first thing tomorrow.',
    placeOrderButton: 'Confirm Order (Cash on Delivery)',
    placingOrder: 'Placing your order...',
    honeypotLabel: 'Leave this field empty',
  },
  orderSuccess: {
    title: 'Order Confirmed!',
    subtitle: 'Thank you for choosing Nestora. We are carefully packing your items for delivery.',
    orderNumberPrefix: 'Order #',
    whatsAppConfirmCta: 'Confirm via WhatsApp',
    whatsAppPrefill: 'Hi Nestora, I just placed order #',
    trackPrompt: 'You can track this order anytime using your phone number.',
  },
  trackOrder: {
    title: 'Track Your Order',
    description: 'Enter your 11-digit phone number and order number to check delivery progress.',
    orderNumberLabel: 'Order Number',
    orderNumberPlaceholder: 'e.g. ORD-20261122-001',
    phoneLabel: 'Phone Number',
    phonePlaceholder: '03001234567',
    trackButton: 'Check Status',
    statusFlow: {
      new: 'Order Placed',
      confirmed: 'Confirmed',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
  },
  footer: {
    aboutText:
      'Nestora is dedicated to providing Lahore mothers and infants with gentle, authentic care essentials delivered reliably the very same day.',
    quickLinks: 'Quick Links',
    customerCare: 'Customer Care',
    lahoreNotice: 'Serving Lahore Families with Same-Day Delivery',
    copyright: 'All rights reserved.',
  },
  errors: {
    generic: 'Something went wrong. Please try again.',
    network: 'Unable to connect to the server. Please check your internet connection.',
    invalidPhone: 'Please enter a valid 11-digit Pakistani mobile number (e.g. 03001234567).',
    nameRequired: 'Please provide your full name.',
    areaRequired: 'Please enter your area or neighborhood in Lahore.',
    addressRequired: 'Please enter your complete delivery address.',
    outOfStockItem: 'One or more items in your cart is currently out of stock.',
    orderFinal: 'This order has already been finalized and cannot be modified.',
  },
};
