export interface NavItem {
  href: string;
  label: string;
  hi: string;
}

export const mainNav: NavItem[] = [
  { href: "/home", label: "Home", hi: "मुख्य पृष्ठ" },
  { href: "/about", label: "About", hi: "परिचय" },
  { href: "/rooms", label: "Rooms", hi: "कमरे" },
  { href: "/mandir", label: "Mandir", hi: "मंदिर" },
  { href: "/facilities", label: "Facilities", hi: "सुविधाएँ" },
  { href: "/shah-stores", label: "Shah Stores", hi: "शाह स्टोअर्स" },
  { href: "/gallery", label: "Gallery", hi: "चित्र दीर्घा" },
  { href: "/location", label: "Location", hi: "स्थान" },
  { href: "/contact", label: "Contact", hi: "संपर्क" },
];

/** Extra links shown in the mobile menu and footer (desktop header stays uncluttered). */
export const extraNav: NavItem[] = [{ href: "/religious-events", label: "Religious Events", hi: "धार्मिक आयोजन" }];
