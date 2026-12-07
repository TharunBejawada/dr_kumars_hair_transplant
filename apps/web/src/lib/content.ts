export const clinic = {
  name: "Dr. Kumar's Hair Transplant",
  phone: "+91 99639 32050",
  phoneHref: "tel:+919963932050",
  whatsappHref: "https://wa.me/919963932050",
  email: "info@drkumarshairtransplant.com",
  address:
    "Dr. Kumar’s Skin and Hair Transplantation Center, Above Ratnadeep Super Market, 301, K1 Promo Building, Kondapur, Hyderabad, Telangana 500084",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Dr.+Kumar%27s+Skin+%26+Hair+Transplant+Center+Kondapur+Hyderabad",
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3805.916854175124!2d78.3675292!3d17.4636879!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb9144c830076f%3A0x1123ad95a3ccd20!2sDr.%20Kumar%E2%80%99s%20Skin%20%26%20Hair%20Transplant%20Center!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  social: [
    { label: "X (Twitter)", href: "https://x.com", icon: "x" },
    { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
    { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
    { label: "YouTube", href: "https://youtube.com", icon: "youtube" },
  ],
} as const;

export const nav = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "/about" },
  { label: "Hair", href: "#treatments", tab: "Hair" },
  { label: "Skin & Cosmetic", href: "#treatments", tab: "Skin" },
  { label: "Dermatology", href: "#dermatology" },
  { label: "STD", href: "#treatments", tab: "Sti Care" },
  { label: "Blog", href: "/blogs" },
  { label: "Gallery", href: "#results" },
  { label: "Contact Us", href: "#contact" },
] as const;

export type TreatmentTab = "Skin" | "Hair" | "Body" | "Sti Care";

export const treatmentTabs: Record<
  TreatmentTab,
  { intro: string; cta: string }
> = {
  Skin: {
    intro:
      "From skin rejuvenation to cosmetic enhancements, our skin treatments focus on improving skin health, texture, and appearance through individualised care.",
    cta: "View All Skin Treatments",
  },
  Hair: {
    intro:
      "From FUE and DHI hair transplantation to PRP and GFC therapies, our hair treatments are planned around your hair loss pattern and goals.",
    cta: "View All Hair Treatments",
  },
  Body: {
    intro:
      "Body treatments for hair removal, pigmentation and skin blemishes, delivered with careful assessment and aftercare.",
    cta: "View All Body Treatments",
  },
  "Sti Care": {
    intro:
      "Confidential diagnosis and management of sexually transmitted infections in a respectful, private setting.",
    cta: "View All STI Care",
  },
};

export const conditions = [
  { title: "Hair Loss & Thinning", text: "Assessment of hair shedding, pattern hair loss, and scalp conditions." },
  { title: "Acne & Pimples", text: "Management of different types of acne and related skin concerns." },
  { title: "Pigmentation Disorders", text: "Evaluation of dark spots, uneven skin tone, and pigmentation changes." },
  { title: "Eczema", text: "Treatment for itchy, inflamed, and sensitive skin." },
  { title: "Psoriasis", text: "Management of chronic inflammatory skin symptoms." },
  { title: "Vitiligo", text: "Medical care for areas of skin depigmentation." },
] as const;

export const whyChoose = [
  { title: "Experienced Dermatologist:", text: "Consult with a dermatologist experienced in skin conditions, hair restoration, and aesthetic procedures." },
  { title: "Personalised Treatment Plans:", text: "Treatment recommendations based on your condition, medical history, and individual needs." },
  { title: "Surgical & Non-Surgical Options:", text: "Explore a range of dermatology, hair restoration, and aesthetic treatment approaches." },
  { title: "Patient Privacy & Comfort:", text: "Respectful consultations with attention to confidentiality and patient comfort." },
  { title: "Clear Treatment Guidance:", text: "Understand the expected benefits, limitations, possible risks, and recovery requirements." },
  { title: "Follow-Up Support:", text: "Receive appropriate aftercare instructions and follow-up recommendations." },
] as const;

export const results = [
  { title: "Hair Transplant Results", images: ["/images/ba1.webp", "/images/ba2.webp"] },
  { title: "Hair Restoration Results", images: ["/images/ba3.webp", "/images/ba4.webp"] },
  { title: "Skin Treatment Results", images: ["/images/ba5.webp", "/images/ba6.webp"] },
] as const;
