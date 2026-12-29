export const quickActions = [
  {
    id: "select_order",
    label: "Select Order",
    icon: "order",
    prompt: "I want to select an order for assistance.",
  },
  {
    id: "change_address",
    label: "Change Address",
    icon: "address",
    prompt: "How do I change my shipping address?",
    reply:
      "You can update or add a new shipping address anytime in your Profile → Addresses section. If an order has not been dispatched yet, let us know the order ID so we can update it.",
    cta: { label: "Manage Addresses", href: "/profile/address" },
  },
  {
    id: "cancel_order",
    label: "Cancel Order",
    icon: "cancel",
    prompt: "How can I cancel my order?",
    reply:
      "Orders with status “Not Processed” or “Processing” can be cancelled before dispatch. Select the order below or open a support ticket with your Order ID and we will process your cancellation right away.",
    cta: { label: "View My Orders", href: "/profile/orders?tab=1&q=all-orders__" },
  },
  {
    id: "coupons",
    label: "Coupons & Promos",
    icon: "coupon",
    prompt: "What coupon codes are available right now?",
    reply:
      "You can apply active ShopPay promo codes directly at Checkout: use VIP30 (30% off), WELCOME20 (20% off), SAVE15 (15% off), or SHOPPAY10 (10% off).",
    cta: { label: "Browse Store", href: "/browse" },
  },
  {
    id: "confirm_delivery",
    label: "Confirm Delivery",
    icon: "delivery",
    prompt: "How do I confirm I received my package?",
    reply:
      "Go to My Orders, open your delivered order details, and verify that all items arrived in good condition. If anything is missing or damaged, submit a support ticket within 30 days.",
    cta: { label: "Go to My Orders", href: "/profile/orders?tab=1&q=all-orders__" },
  },
  {
    id: "payment_help",
    label: "Payment Options",
    icon: "payment",
    prompt: "What payment methods does ShopPay accept?",
    reply:
      "ShopPay supports Credit/Debit Cards (via Stripe), PayPal, and Cash on Delivery. You can also set your default payment method inside your Profile.",
    cta: { label: "Payment Settings", href: "/profile/payment" },
  },
  {
    id: "invoice",
    label: "Order Receipt",
    icon: "invoice",
    prompt: "Where can I download my order receipt or invoice?",
    reply:
      "Open My Orders and click the view icon next to any order to inspect the complete itemized breakdown, shipping address, tax, and payment confirmation.",
    cta: { label: "Open My Orders", href: "/profile/orders?tab=1&q=all-orders__" },
  },
  {
    id: "returns",
    label: "Returns & Refunds",
    icon: "return",
    prompt: "How do returns and refunds work?",
    reply:
      "All ShopPay items include a 30-day return policy from delivery. Items must be unused and in original packaging. Refunds are issued back to your original payment method within 3–7 business days after inspection.",
    cta: { label: "Open Return Ticket", action: "open_ticket" },
  },
];

export const faqCategories = [
  {
    id: "hot",
    label: "Hot Questions",
    questions: [
      {
        q: "Why is my shipping tracking information not updating?",
        a: "Carrier tracking updates can take 24–48 hours after a shipping label is created, especially during weekends or customs clearance. Once scanned at the next sorting hub, tracking updates automatically in My Orders.",
      },
      {
        q: "My package is marked delivered, but I did not receive it",
        a: "Please check with household members, neighbors, or building reception first, as carriers occasionally scan packages shortly before drop-off. If it still hasn't appeared after 24 hours, select your order and open a support ticket so we can investigate with the carrier.",
      },
      {
        q: "How do I track my package?",
        a: "Sign in to your account and visit Profile → My Orders. Click the external link icon next to your order to view its current status (Not Processed, Processing, Dispatched, or Completed).",
      },
      {
        q: "My package arrived incomplete. What should I do?",
        a: "Large orders are sometimes split into multiple parcels so in-stock items arrive faster. Check your order details first; if an item is genuinely missing, create a support ticket with your Order ID and we will ship a replacement or refund immediately.",
      },
      {
        q: "How do I apply a discount coupon at checkout?",
        a: "Add your items to the Cart, proceed to Checkout, and enter a valid promo code (such as VIP30, WELCOME20, or SHOPPAY10) in the Coupon box before placing your order.",
      },
      {
        q: "Can I modify items or sizes after placing an order?",
        a: "Once an order is placed, item/size edits are only possible while the status is still “Not Processed”. Open a support ticket right away with your Order ID and requested change.",
      },
    ],
  },
  {
    id: "shipping",
    label: "Shipping & Delivery",
    questions: [
      {
        q: "How long does standard delivery take?",
        a: "Standard orders typically ship within 1–2 business days and arrive within 3–7 business days depending on your destination.",
      },
      {
        q: "Which items qualify for Free Shipping?",
        a: "Most ShopPay catalog items include Free Shipping! You can filter exclusively for free-shipping products on the Browse page using the Free Shipping toggle.",
      },
      {
        q: "Can I change my delivery address after ordering?",
        a: "Yes, as long as your order has not been dispatched yet. Update your address under Profile → Addresses and submit a quick ticket with your Order ID so our team updates the shipment.",
      },
      {
        q: "Do you ship across Mexico and internationally?",
        a: "Yes, you can choose your destination country and postal code inside Checkout or Profile → Addresses.",
      },
    ],
  },
  {
    id: "returns",
    label: "Returns & Refunds",
    questions: [
      {
        q: "What is ShopPay's return window?",
        a: "You have 30 days from the delivery date to request a return or exchange on eligible unused items in their original condition.",
      },
      {
        q: "How long does a refund take to appear?",
        a: "Once your return is approved, Stripe/card refunds take 3–7 business days depending on your bank, and PayPal refunds usually clear within 24–48 hours.",
      },
      {
        q: "What if I received a damaged or wrong product?",
        a: "We will cover 100% of return shipping and send a replacement or full refund. Open a support ticket under Service Records with your Order ID.",
      },
      {
        q: "Can I return sale or coupon-discounted items?",
        a: "Yes! Discounted items are eligible for return under the same 30-day policy; the refunded amount reflects the final price paid.",
      },
    ],
  },
  {
    id: "processing",
    label: "Processing",
    questions: [
      {
        q: "What does “Processing” order status mean?",
        a: "It means your payment was received and our warehouse team is picking, quality-checking, and packing your items for carrier handoff.",
      },
      {
        q: "How long does order processing take?",
        a: "Most orders are processed within 24–48 hours (excluding public holidays).",
      },
      {
        q: "Why is my order split into multiple shipments?",
        a: "Items stored in different fulfillment warehouses may ship separately at no extra shipping cost to get them to you faster.",
      },
      {
        q: "Can I combine two separate orders?",
        a: "Orders are processed individually once confirmed, so they cannot be merged automatically. If both are still unprocessed, contact support to cancel and reorder together.",
      },
    ],
  },
  {
    id: "presale",
    label: "Pre-sale",
    questions: [
      {
        q: "How do I choose the right size?",
        a: "Check the Size & Fit accordion and customer review fit indicators (“True to size”, “Small”, “Large”) on each product page before adding to your cart.",
      },
      {
        q: "How can I save products to buy later?",
        a: "Click the WISHLIST button on any product page or the heart icon in recommendations to save items to your Wishlist and organize them into custom Boards.",
      },
      {
        q: "Will out-of-stock products be restocked?",
        a: "Keep out-of-stock items in your Wishlist—you can filter by “In Stock” anytime to see immediately when they become available again, or click “Similar” to find alternatives.",
      },
      {
        q: "Are product photos accurate to the color variant?",
        a: "Yes, hover or click the circular variant thumbnails on any product card or product page to preview each color option and exact stock count.",
      },
    ],
  },
  {
    id: "payment",
    label: "Payment & Account",
    questions: [
      {
        q: "How do I reset a forgotten password?",
        a: "Go to Sign in → Forgot password?, enter your registered email address, and follow the reset link sent to your inbox.",
      },
      {
        q: "Can I sign in with Google, GitHub, or Auth0?",
        a: "Yes! On the Sign in page you can log in with email/password or directly using your GitHub, Google, or Auth0 account.",
      },
      {
        q: "Why was my card payment declined?",
        a: "Verify your card number, expiration date, CVC, and available funds, or try PayPal / another card from your Order payment page.",
      },
      {
        q: "How do I update my account password?",
        a: "Once signed in, open Profile → Account Security to change your password securely.",
      },
    ],
  },
];

export function getAutoReply(message) {
  const m = message.toLowerCase();
  if (/track|rastreo|rastrear|env[ií]o|shipping|paquete|entrega/.test(m)) {
    return {
      text: "You can track your shipment anytime in Profile → My Orders. Tracking updates typically appear within 24–48 hours after dispatch. Need us to investigate a specific package? You can register a support ticket below.",
      cta: { label: "View My Orders", href: "/profile/orders?tab=1&q=all-orders__" },
      suggestTicket: true,
    };
  }
  if (/cancel|cancelar/.test(m)) {
    return {
      text: "Orders that haven't been dispatched yet (“Not Processed” or “Processing”) can be cancelled right away. Click below to submit a cancellation ticket with your Order ID.",
      cta: { label: "My Orders", href: "/profile/orders?tab=1&q=all-orders__" },
      suggestTicket: true,
    };
  }
  if (/return|refund|devoluci|reembolso|dañad|broken|defect/.test(m)) {
    return {
      text: "All ShopPay orders are covered by our 30-day return & refund guarantee. Submit a ticket with your Order ID and reason so our team can generate your return immediately.",
      suggestTicket: true,
    };
  }
  if (/address|direcci[oó]n|domicilio/.test(m)) {
    return {
      text: "You can add, edit, or change your active delivery address in Profile → Addresses.",
      cta: { label: "Manage Addresses", href: "/profile/address" },
    };
  }
  if (/coupon|cup[oó]n|descuento|promo|code|c[oó]digo/.test(m)) {
    return {
      text: "Try our active promo codes at Checkout: VIP30 (30% off), WELCOME20 (20% off), SAVE15 (15% off), or SHOPPAY10 (10% off)!",
      cta: { label: "Go to Store", href: "/browse" },
    };
  }
  if (/password|contrase[nñ]a|cuenta|account|login/.test(m)) {
    return {
      text: "You can change your password anytime under Profile → Account Security, or reset a forgotten password from /auth/forgot.",
      cta: { label: "Account Security", href: "/profile/security" },
    };
  }
  if (/pay|pago|stripe|paypal|tarjeta|card/.test(m)) {
    return {
      text: "ShopPay accepts Credit/Debit Cards via Stripe, PayPal, and Cash on Delivery. You can manage your default payment option in Profile → My Payment Options.",
      cta: { label: "Payment Options", href: "/profile/payment" },
    };
  }
  return {
    text: "Thanks for reaching out to ShopPay Customer Service! I didn't find an exact automatic answer for that, so you can save this message as an official Support Ticket and our team will follow up in Service Records.",
    suggestTicket: true,
  };
}
