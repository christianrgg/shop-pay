import Link from "next/link";
import styles from "./styles.module.scss";

export default function Links() {
  return (
    <div className={styles.footer__links}>
      {links.map((link, i) => (
        <ul>
          {i === 0 ? (
            <img src="../../../logo.png" alt="" />
          ) : (
            <b>{link.heading}</b>
          )}
          {link.links.map((link) => (
            <li>
              <Link href={link.link}>{link.name}</Link>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
const links = [
  {
    heading: "SHOPPAY",
    links: [
      {
        name: "About us",
        link: "/customer-service?tab=faq",
      },
      {
        name: "Contact us",
        link: "/customer-service",
      },
      {
        name: "Social Responsibility",
        link: "/customer-service?tab=faq",
      },
      {
        name: "",
        link: "",
      },
    ],
  },
  {
    heading: "HELP & SUPPORT",
    links: [
      {
        name: "Shipping Info",
        link: "/customer-service?tab=faq",
      },
      {
        name: "Returns",
        link: "/customer-service?tab=faq",
      },
      {
        name: "How To Order",
        link: "/customer-service?tab=faq",
      },
      {
        name: "How To Track",
        link: "/customer-service?tab=faq",
      },
      {
        name: "Size Guide",
        link: "/customer-service?tab=faq",
      },
    ],
  },
  {
    heading: "Customer service",
    links: [
      {
        name: "Customer service",
        link: "/customer-service",
      },
      {
        name: "Terms and Conditions",
        link: "/customer-service?tab=faq",
      },
      {
        name: "Consumers (Transactions)",
        link: "/customer-service?tab=records",
      },
      {
        name: "Take our feedback survey",
        link: "/customer-service",
      },
    ],
  },
];
