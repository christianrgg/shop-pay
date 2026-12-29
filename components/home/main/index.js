import styles from "./styles.module.scss";
import MainSwiper from "./swiper";
import Offers from "./offers";
import Menu from "./Menu";
import User from "./User";
import Header from "./Header";

export default function Main({ categories = [] }) {
  return (
    <div className={styles.main}>
      <Header categories={categories} />
      <Menu categories={categories} />
      <MainSwiper />
      <Offers />
      <User />
    </div>
  );
}
