import { BsArrowRightCircle } from "react-icons/bs";
import Link from "next/link";
import styles from "./styles.module.scss";
import { useMediaQuery } from "react-responsive";

export default function Category({ header, products, background, href = "/browse" }) {
  const isMedium = useMediaQuery({ query: "(max-width:1300px)" });
  const isMobile = useMediaQuery({ query: "(max-width:550px)" });
  return (
    <div className={styles.category} style={{ background: `${background}` }}>
      <Link href={href} className={styles.category__header}>
        <h1>{header}</h1>
        <BsArrowRightCircle />
      </Link>
      <div className={styles.category__products}>
        {products.slice(0, isMobile ? 6 : isMedium ? 4 : 6).map((product, i) => (
          <Link href={href} className={styles.product} key={i}>
            <img src={product.image} alt="" />
          </Link>
        ))}
      </div>
    </div>
  );
}
