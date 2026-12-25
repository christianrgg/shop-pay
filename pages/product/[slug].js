import styles from "../../styles/product.module.scss";
import db from "../../utils/db";
import Product from "../../models/Product";
import Category from "../../models/Category";
import SubCategory from "../../models/SubCategory";
import User from "../../models/User";
import Head from "next/head";
import Header from "../../components/header";
import Footer from "../../components/footer";
import MainSwiper from "../../components/productPage/mainSwiper";
import { useState } from "react";
import Infos from "../../components/productPage/infos";
import Reviews from "../../components/productPage/reviews";

export default function ProductPage({ product, related }) {
  const [activeImg, setActiveImg] = useState("");
  const country = {
    name: "Mexico",
    flag: "https://res.cloudinary.com/ddfzagwob/image/upload/v1677296699/shoppay/mexico_d5fjyu.png",
  };
  return (
    <>
      <Head>
        <title>{product.name}</title>
      </Head>
      <Header country={country} />
      <div className={styles.product}>
        <div className={styles.product__container}>
          <div className={styles.path}>
            Home / {product.category?.name}
            {product.subCategories?.map((sub, i) => (
              <span key={sub._id || i}>/{sub.name}</span>
            ))}
          </div>
          <div className={styles.product__main}>
            <MainSwiper images={product.images} activeImg={activeImg} />
            <Infos product={product} setActiveImg={setActiveImg} />
          </div>
          <Reviews product={product} />
        </div>
      </div>
      <Footer country={country} />
    </>
  );
}

export async function getServerSideProps(context) {
  const { query } = context;
  const slug = query.slug;
  const style = Number(query.style) || 0;
  const size = Number(query.size) || 0;

  await db.connectDb();

  let product = await Product.findOne({ slug })
    .populate({ path: "category", model: Category })
    .populate({ path: "subCategories", model: SubCategory })
    .populate({ path: "reviews.reviewBy", model: User })
    .lean();

  if (!product) {
    return { notFound: true };
  }

  let subProduct = product.subProducts?.[style] || product.subProducts?.[0];
  let selectedSize = subProduct?.sizes?.[size] || subProduct?.sizes?.[0];
  let prices = (subProduct?.sizes || [])
    .map((s) => s.price)
    .sort((a, b) => a - b);

  const reviewsList = product.reviews || [];
  function calculatePercentage(num) {
    if (!reviewsList.length) return "0.0";
    return (
      (reviewsList.reduce((a, review) => {
        return (
          a +
          (review.rating == Number(num) || review.rating == Number(num) + 0.5)
        );
      }, 0) *
        100) /
      reviewsList.length
    ).toFixed(1);
  }

  let newProduct = {
    ...product,
    style,
    images: subProduct?.images || [],
    sizes: subProduct?.sizes || [],
    discount: subProduct?.discount || 0,
    sku: subProduct?.sku || "",
    colors: (product.subProducts || []).map((p) => p.color),
    priceRange: subProduct?.discount
      ? `From ${(prices[0] - prices[0] / subProduct.discount).toFixed(2)} to ${(
          prices[prices.length - 1] -
          prices[prices.length - 1] / subProduct.discount
        ).toFixed(2)}$`
      : prices.length > 1
      ? `From ${prices[0]} to ${prices[prices.length - 1]}$`
      : `${prices[0] || 0}$`,
    price:
      subProduct?.discount > 0
        ? (
            selectedSize.price -
            selectedSize.price / subProduct.discount
          ).toFixed(2)
        : selectedSize?.price || 0,
    priceBefore: selectedSize?.price || 0,
    quantity: selectedSize?.qty || 0,
    ratings: [
      { percentage: calculatePercentage("5") },
      { percentage: calculatePercentage("4") },
      { percentage: calculatePercentage("3") },
      { percentage: calculatePercentage("2") },
      { percentage: calculatePercentage("1") },
    ],
    reviews: [...reviewsList].reverse(),
    allSizes: (product.subProducts || [])
      .map((p) => p.sizes || [])
      .flat()
      .sort((a, b) => a.size - b.size)
      .filter(
        (element, index, array) =>
          array.findIndex((el2) => el2.size === element.size) === index
      ),
  };

  const related = product.category?._id
    ? await Product.find({ category: product.category._id }).limit(12).lean()
    : [];

  return {
    props: {
      product: JSON.parse(JSON.stringify(newProduct)),
      related: JSON.parse(JSON.stringify(related)),
    },
  };
}
