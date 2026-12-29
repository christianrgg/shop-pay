import styles from "./styles.module.scss";
import Link from "next/link";
import {
  GiLargeDress,
  GiClothes,
  GiWatch,
  GiBallerinaShoes,
  GiHeadphones,
  GiHealthCapsule,
  GiSportMedal,
  GiBigDiamondRing,
} from "react-icons/gi";
import { MdOutlineSportsEsports } from "react-icons/md";
import { BiCategory, BiGridAlt } from "react-icons/bi";
import { HiOutlineHome } from "react-icons/hi";

function getCategoryIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("women")) return <GiLargeDress />;
  if (n.includes("men")) return <GiClothes />;
  if (n.includes("electronic") || n.includes("phone")) return <GiHeadphones />;
  if (n.includes("watch") || n.includes("jewel")) return <GiWatch />;
  if (n.includes("home") || n.includes("living")) return <HiOutlineHome />;
  if (n.includes("beauty") || n.includes("fragrance")) return <GiHealthCapsule />;
  if (n.includes("shoe") || n.includes("sneaker")) return <GiBallerinaShoes />;
  if (n.includes("bag") || n.includes("accessor")) return <GiBigDiamondRing />;
  if (n.includes("sport") || n.includes("outdoor")) return <GiSportMedal />;
  if (n.includes("gam")) return <MdOutlineSportsEsports />;
  return <BiCategory />;
}

export default function Menu({ categories = [] }) {
  return (
    <div className={styles.menu}>
      <ul>
        <li>
          <Link href="/browse" legacyBehavior>
            <a className={styles.menu__header}>
              <BiCategory />
              <b>Categories</b>
            </a>
          </Link>
        </li>
        <div className={styles.menu__list}>
          <li>
            <Link href="/browse" legacyBehavior>
              <a>
                <BiGridAlt />
                <span>All Products</span>
              </a>
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat._id}>
              <Link href={`/browse?category=${cat._id}`} legacyBehavior>
                <a>
                  {getCategoryIcon(cat.name)}
                  <span>{cat.name}</span>
                </a>
              </Link>
            </li>
          ))}
        </div>
      </ul>
    </div>
  );
}
