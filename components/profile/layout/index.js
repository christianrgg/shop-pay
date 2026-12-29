import styles from "./styles.module.scss";
import Head from "next/head";
import Header from "../../header";
import Footer from "../../footer";
import Sidebar from "../sidebar";

const defaultCountry = {
  name: "Mexico",
  flag: "https://res.cloudinary.com/ddfzagwob/image/upload/v1677296699/shoppay/mexico_d5fjyu.png",
};

export default function Layout({ session, tab, children }) {
  return (
    <div className={styles.layout}>
      <Head>
        <title>{session?.user?.name || "ShopPay Profile"}</title>
      </Head>
      <Header country={defaultCountry} />
      <div className={styles.layout__container}>
        <Sidebar
          data={{
            ...session,
            tab,
          }}
        />
        <div className={styles.layout__content}>{children}</div>
      </div>
      <Footer country={defaultCountry} />
    </div>
  );
}
