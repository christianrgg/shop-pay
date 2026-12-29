import Link from "next/link";
import styles from "./styles.module.scss";

export default function Header({ categories = [] }) {
  const findCatHref = (pattern) => {
    const match = categories.find((c) => pattern.test(c.name));
    return match ? `/browse?category=${match._id}` : "/browse";
  };

  return (
    <div className={styles.header}>
      <ul>
        <li>
          <Link href="/browse">Store</Link>
        </li>
        <li>
          <Link href={findCatHref(/electronics/i)}>Electronics</Link>
        </li>
        <li>
          <Link href={findCatHref(/watch|jewel/i)}>Watches</Link>
        </li>
      </ul>
    </div>
  );
}
