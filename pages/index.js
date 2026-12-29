import styles from "../styles/Home.module.scss";
import Header from "../components/header";
import Footer from "../components/footer";
import { useSession } from "next-auth/react";
import Main from "../components/home/main";
import FlashDeals from "../components/home/flashDeals";
import CategoryCard from "../components/home/category";
import db from "../utils/db";
import {
  women_accessories,
  women_dresses,
  women_shoes,
  women_swiper,
} from "../data/home";
import { useMediaQuery } from "react-responsive";
import ProductsSwiper from "../components/productsSwiper";
import Product from "../models/Product";
import CategoryModel from "../models/Category";
import ProductCard from "../components/productCard";

export default function Home({ country, products, categories }) {
  const { data: session } = useSession();
  const isMedium = useMediaQuery({ query: "(max-width:850px)" });
  const isMobile = useMediaQuery({ query: "(max-width:550px)" });

  const findCatHref = (pattern) => {
    const match = categories?.find((c) => pattern.test(c.name));
    return match ? `/browse?category=${match._id}` : "/browse";
  };

  return (
    <>
      <Header country={country} />
      <div className={styles.home}>
        <div className={styles.container}>
          <Main categories={categories} />
          <FlashDeals />
          <div className={styles.home__category}>
            <CategoryCard
              header="Dresses"
              products={women_dresses}
              background="#5a31f4"
              href={findCatHref(/women/i)}
            />
            {!isMedium && (
              <CategoryCard
                header="Shoes"
                products={women_shoes}
                background="#3c811f"
                href={findCatHref(/shoe/i)}
              />
            )}
            {isMobile && (
              <CategoryCard
                header="Shoes"
                products={women_shoes}
                background="#3c811f"
                href={findCatHref(/shoe/i)}
              />
            )}
            <CategoryCard
              header="Accessories"
              products={women_accessories}
              background="#000"
              href={findCatHref(/bag|accessor/i)}
            />
          </div>
          <ProductsSwiper products={women_swiper} />
          <div className={styles.products}>
            {products.map((product) => (
              <ProductCard product={product} key={product._id} />
            ))}
          </div>
        </div>
      </div>
      <Footer country={country} />
    </>
  );
}

export async function getServerSideProps() {
  await db.connectDb();
  const [products, allCategories, activeCatIds] = await Promise.all([
    Product.find().sort({ createdAt: -1 }).lean(),
    CategoryModel.find().sort({ name: 1 }).lean(),
    Product.distinct("category"),
  ]);

  const activeSet = new Set(activeCatIds.map((id) => id.toString()));
  const categories = allCategories.filter((c) =>
    activeSet.has(c._id.toString())
  );

  return {
    props: {
      products: JSON.parse(JSON.stringify(products)),
      categories: JSON.parse(JSON.stringify(categories)),
      country: {
        name: "Mexico",
        flag: "https://res.cloudinary.com/ddfzagwob/image/upload/v1677296699/shoppay/mexico_d5fjyu.png",
      },
    },
  };
}
